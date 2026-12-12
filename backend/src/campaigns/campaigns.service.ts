import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { CampaignStatus, Category, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../auth/dto/auth.dto';
import { PUBLIC_CAMPAIGN_STATUSES } from '../common/campaign-status';
import { isAllowedImageUrl } from '../common/image-url';
import { CampaignQueryDto, CreateCampaignDto, UpdateCampaignDto, campaignValidation } from './dto/campaign.dto';

const validCategories = new Set<string>(Object.values(Category));

/**
 * Campaign workflow (non-admin owner):
 *  - submit (POST /:id/submit) is allowed only from DRAFT, CHANGES_REQUESTED or REJECTED -> PENDING_REVIEW.
 *  - editing content of an APPROVED campaign sends it back to PENDING_REVIEW (re-review by an admin).
 *  - COMPLETED and DELETED campaigns cannot be edited by the owner.
 * Admins may edit anything and set any status.
 */
export const SUBMITTABLE_STATUSES: CampaignStatus[] = [CampaignStatus.DRAFT, CampaignStatus.CHANGES_REQUESTED, CampaignStatus.REJECTED];
export const OWNER_LOCKED_STATUSES: CampaignStatus[] = [CampaignStatus.COMPLETED, CampaignStatus.DELETED];

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere(query: CampaignQueryDto, includeGoalRange = true): Prisma.CampaignWhereInput {
    const toNumber = (value: unknown) => {
      if (value === undefined || value === null || value === '') return undefined;
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) throw new BadRequestException('Neplatný rozsah cílové částky.');
      return parsed;
    };
    const minGoal = toNumber(query.minGoal);
    const maxGoal = toNumber(query.maxGoal);
    if (query.category && !validCategories.has(query.category)) throw new BadRequestException('Neplatná kategorie.');
    if (query.status && !Object.values(CampaignStatus).includes(query.status)) throw new BadRequestException('Neplatný stav.');

    return {
      ...(query.category ? { category: query.category } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.ownerId ? { ownerId: query.ownerId } : {}),
      ...(includeGoalRange && (minGoal !== undefined || maxGoal !== undefined)
        ? {
            goalAmount: {
              ...(minGoal !== undefined ? { gte: minGoal } : {}),
              ...(maxGoal !== undefined ? { lte: maxGoal } : {}),
            },
          }
        : {}),
      ...(query.q
        ? {
            OR: [{ title: { contains: query.q } }, { shortDesc: { contains: query.q } }, { story: { contains: query.q } }],
          }
        : {}),
    };
  }

  /** Anonymous users see only public campaigns; logged-in users additionally see their own; admins see all. */
  private applyVisibility(where: Prisma.CampaignWhereInput, requester: AuthUser | null): Prisma.CampaignWhereInput {
    if (requester?.role === UserRole.ADMIN) return where;

    const isPublic: Prisma.CampaignWhereInput = { status: { in: PUBLIC_CAMPAIGN_STATUSES } };
    const visibility: Prisma.CampaignWhereInput = requester ? { OR: [isPublic, { ownerId: requester.id }] } : isPublic;
    return { AND: [where, visibility] };
  }

  private withRelations() {
    return {
      images: { orderBy: { sortOrder: 'asc' } },
      rewards: { orderBy: { sortOrder: 'asc' } },
      owner: { select: { id: true, firstName: true, lastName: true } },
    } satisfies Prisma.CampaignInclude;
  }

  /** The legacy ownerKey column contains the owner's login and must not be exposed. */
  private readonly omitPrivate = { ownerKey: true } satisfies Prisma.CampaignOmit;

  private normalizeString(value: unknown, field: string, min: number, max: number) {
    if (typeof value !== 'string') throw new BadRequestException(`${field} musí být text.`);
    const trimmed = value.trim();
    if (!trimmed) throw new BadRequestException(`${field} je povinné pole.`);
    if (trimmed.length < min || trimmed.length > max) throw new BadRequestException(`${field} musí mít ${min} až ${max} znaků.`);
    return trimmed;
  }

  private normalizeGoal(value: unknown) {
    if (typeof value !== 'number' || !Number.isInteger(value)) throw new BadRequestException('Cílová částka musí být celé číslo.');
    if (value < campaignValidation.goalAmount.min || value > campaignValidation.goalAmount.max) {
      throw new BadRequestException(`Cílová částka musí být mezi ${campaignValidation.goalAmount.min} a ${campaignValidation.goalAmount.max}.`);
    }
    return value;
  }

  private normalizeImageUrls(value: unknown) {
    if (value === undefined) return undefined;
    if (!Array.isArray(value)) throw new BadRequestException('Obrázky musí být pole URL adres.');
    if (value.length > campaignValidation.image.maxCount) throw new BadRequestException(`Můžete uložit maximálně ${campaignValidation.image.maxCount} obrázků.`);

    return value.map((item, index) => {
      if (typeof item !== 'string' || !item.trim()) throw new BadRequestException(`Obrázek na pozici ${index + 1} není platná URL.`);
      const url = item.trim();
      if (!isAllowedImageUrl(url)) throw new BadRequestException(`Obrázek na pozici ${index + 1} musí být nahraný přes upload (JPG, PNG, WEBP nebo GIF).`);
      return url;
    });
  }

  private normalizeRewards(value: unknown) {
    if (value === undefined) return undefined;
    if (!Array.isArray(value)) throw new BadRequestException('Odměny musí být pole.');
    if (value.length > campaignValidation.reward.maxCount) throw new BadRequestException(`Můžete uložit maximálně ${campaignValidation.reward.maxCount} odměn.`);

    return value.map((item, index) => {
      if (!item || typeof item !== 'object') throw new BadRequestException(`Odměna na pozici ${index + 1} není platná.`);
      const reward = item as { title?: unknown; description?: unknown; amount?: unknown; imageUrl?: unknown };
      const title = this.normalizeString(reward.title, `Název odměny #${index + 1}`, campaignValidation.reward.titleMin, campaignValidation.reward.titleMax);
      const description = this.normalizeString(reward.description, `Popis odměny #${index + 1}`, campaignValidation.reward.descriptionMin, campaignValidation.reward.descriptionMax);
      if (reward.imageUrl !== undefined && reward.imageUrl !== null && typeof reward.imageUrl !== 'string') {
        throw new BadRequestException(`Obrázek odměny #${index + 1} musí být URL adresa.`);
      }
      const imageUrl = typeof reward.imageUrl === 'string' ? reward.imageUrl.trim() : '';
      if (imageUrl && !isAllowedImageUrl(imageUrl)) {
        throw new BadRequestException(`Obrázek odměny #${index + 1} musí být nahraný přes upload (JPG, PNG, WEBP nebo GIF).`);
      }
      if (typeof reward.amount !== 'number' || !Number.isInteger(reward.amount)) {
        throw new BadRequestException(`Částka odměny #${index + 1} musí být celé číslo.`);
      }
      if (reward.amount < campaignValidation.reward.amountMin || reward.amount > campaignValidation.reward.amountMax) {
        throw new BadRequestException(`Částka odměny #${index + 1} musí být mezi ${campaignValidation.reward.amountMin} a ${campaignValidation.reward.amountMax} Kč.`);
      }
      return { title, description, amount: reward.amount, imageUrl: imageUrl || null };
    });
  }

  private validateCreate(data: CreateCampaignDto) {
    const title = this.normalizeString(data.title, 'Název projektu', campaignValidation.title.min, campaignValidation.title.max);
    const shortDesc = this.normalizeString(data.shortDesc, 'Krátký popis', campaignValidation.shortDesc.min, campaignValidation.shortDesc.max);
    const story = this.normalizeString(data.story, 'Podrobný popis', campaignValidation.story.min, campaignValidation.story.max);
    const goalAmount = this.normalizeGoal(data.goalAmount);
    if (!validCategories.has(data.category)) throw new BadRequestException('Kategorie projektu není platná.');
    const imageUrls = this.normalizeImageUrls(data.imageUrls ?? (data.coverImageUrl ? [data.coverImageUrl] : [])) ?? [];
    const rewards = this.normalizeRewards(data.rewards) ?? [];

    return { title, shortDesc, story, goalAmount, category: data.category, imageUrls, rewards, coverImageUrl: imageUrls[0] ?? null };
  }

  private validateUpdate(data: UpdateCampaignDto) {
    // Only whitelisted fields are copied – currentAmount, ownerId, ownerKey … are never taken from the client.
    const validated: UpdateCampaignDto = {};
    if (data.title !== undefined) validated.title = this.normalizeString(data.title, 'Název projektu', campaignValidation.title.min, campaignValidation.title.max);
    if (data.shortDesc !== undefined) validated.shortDesc = this.normalizeString(data.shortDesc, 'Krátký popis', campaignValidation.shortDesc.min, campaignValidation.shortDesc.max);
    if (data.story !== undefined) validated.story = this.normalizeString(data.story, 'Podrobný popis', campaignValidation.story.min, campaignValidation.story.max);
    if (data.goalAmount !== undefined) validated.goalAmount = this.normalizeGoal(data.goalAmount);
    if (data.category !== undefined) {
      if (!validCategories.has(data.category)) throw new BadRequestException('Kategorie projektu není platná.');
      validated.category = data.category;
    }
    if (data.status !== undefined) {
      if (!Object.values(CampaignStatus).includes(data.status)) throw new BadRequestException('Neplatný stav projektu.');
      validated.status = data.status;
    }

    if (data.imageUrls !== undefined || data.coverImageUrl !== undefined) {
      const urls = this.normalizeImageUrls(data.imageUrls ?? (data.coverImageUrl ? [data.coverImageUrl] : []));
      validated.imageUrls = urls;
      validated.coverImageUrl = urls?.[0] ?? null;
    }

    if (data.rewards !== undefined) {
      validated.rewards = this.normalizeRewards(data.rewards);
    }

    return validated;
  }

  async findAll(query: CampaignQueryDto, requester: AuthUser | null) {
    const where = this.applyVisibility(this.buildWhere(query), requester);
    let orderBy: Prisma.CampaignOrderByWithRelationInput = { currentAmount: 'desc' };
    if (query.sort === 'Nejnovější') orderBy = { createdAt: 'desc' };
    if (query.sort === 'Cíl vzestupně') orderBy = { goalAmount: 'asc' };
    if (query.sort === 'Cíl sestupně') orderBy = { goalAmount: 'desc' };

    return this.prisma.campaign.findMany({ where, orderBy, include: this.withRelations(), omit: this.omitPrivate });
  }

  async getGoalBounds(query: CampaignQueryDto, requester: AuthUser | null) {
    const where = this.applyVisibility(this.buildWhere(query, false), requester);
    const result = await this.prisma.campaign.aggregate({ where, _min: { goalAmount: true }, _max: { goalAmount: true } });
    return { minGoal: result._min.goalAmount ?? 0, maxGoal: result._max.goalAmount ?? 0 };
  }

  async findOne(id: string, requester: AuthUser | null) {
    const where = this.applyVisibility({ id }, requester);
    return this.prisma.campaign.findFirst({ where, include: this.withRelations(), omit: this.omitPrivate });
  }

  async create(data: CreateCampaignDto, requester: AuthUser) {
    const validated = this.validateCreate(data);
    return this.prisma.campaign.create({
      data: {
        title: validated.title,
        shortDesc: validated.shortDesc,
        story: validated.story,
        category: validated.category,
        goalAmount: validated.goalAmount,
        // The raised amount is never client-controlled; it starts at 0.
        currentAmount: 0,
        status: CampaignStatus.DRAFT,
        ownerKey: requester.username,
        ownerId: requester.id,
        coverImageUrl: validated.coverImageUrl,
        images: { create: validated.imageUrls.map((url, index) => ({ url, sortOrder: index })) },
        rewards: { create: validated.rewards.map((reward, index) => ({ ...reward, sortOrder: index })) },
      },
      include: this.withRelations(),
      omit: this.omitPrivate,
    });
  }

  /** Returns null when the campaign does not exist or the requester may not edit it (-> 404, no existence leak). */
  async update(id: string, data: UpdateCampaignDto, requester: AuthUser) {
    const existing = await this.prisma.campaign.findUnique({ where: { id } });
    if (!existing) return null;
    const isAdmin = requester.role === UserRole.ADMIN;
    if (!isAdmin && existing.ownerId !== requester.id) return null;
    if (!isAdmin && data.status !== undefined) throw new ForbiddenException('Status může měnit pouze admin.');

    const validated = this.validateUpdate(data);

    let nextStatus = validated.status;
    if (!isAdmin) {
      if (OWNER_LOCKED_STATUSES.includes(existing.status)) {
        throw new ForbiddenException('Ukončený nebo smazaný projekt nelze upravovat.');
      }
      // Content changes of an approved campaign must be reviewed again.
      if (existing.status === CampaignStatus.APPROVED) nextStatus = CampaignStatus.PENDING_REVIEW;
    }

    return this.prisma.campaign.update({
      where: { id },
      data: {
        ...(validated.title !== undefined ? { title: validated.title } : {}),
        ...(validated.shortDesc !== undefined ? { shortDesc: validated.shortDesc } : {}),
        ...(validated.story !== undefined ? { story: validated.story } : {}),
        ...(validated.category !== undefined ? { category: validated.category } : {}),
        ...(validated.goalAmount !== undefined ? { goalAmount: validated.goalAmount } : {}),
        ...(nextStatus !== undefined ? { status: nextStatus } : {}),
        ...(validated.coverImageUrl !== undefined ? { coverImageUrl: validated.coverImageUrl } : {}),
        ...(validated.imageUrls !== undefined ? { images: { deleteMany: {}, create: validated.imageUrls.map((url, index) => ({ url, sortOrder: index })) } } : {}),
        ...(validated.rewards !== undefined ? { rewards: { deleteMany: {}, create: validated.rewards.map((reward, index) => ({ ...reward, sortOrder: index })) } } : {}),
      },
      include: this.withRelations(),
      omit: this.omitPrivate,
    });
  }

  /** Owner (or admin) sends a campaign to moderation. Allowed only from DRAFT, CHANGES_REQUESTED or REJECTED. */
  async submit(id: string, requester: AuthUser) {
    const existing = await this.prisma.campaign.findUnique({ where: { id } });
    if (!existing) return null;
    if (requester.role !== UserRole.ADMIN && existing.ownerId !== requester.id) return null;
    if (!SUBMITTABLE_STATUSES.includes(existing.status)) {
      throw new BadRequestException('Ke schválení lze odeslat jen koncept, projekt vrácený k úpravám nebo zamítnutý projekt.');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.PENDING_REVIEW },
      include: this.withRelations(),
      omit: this.omitPrivate,
    });
  }
}
