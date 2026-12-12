import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { isAllowedImageUrl } from '../common/image-url';
import { PUBLIC_CAMPAIGN_STATUSES } from '../common/campaign-status';
import { AuthUser, LoginDto, RegisterDto, UpdateProfileDto, authValidation } from './dto/auth.dto';
import { hashPassword, hashSessionToken, verifyPassword } from './password';

const DEFAULT_SESSION_TTL_DAYS = 7;

function sessionTtlMs() {
  const days = Number(process.env.SESSION_TTL_DAYS);
  return (Number.isFinite(days) && days > 0 ? days : DEFAULT_SESSION_TTL_DAYS) * 24 * 60 * 60 * 1000;
}

// Hash used to keep login timing similar for unknown usernames.
let dummyHashPromise: Promise<string> | null = null;
function dummyPasswordHash() {
  dummyHashPromise ??= hashPassword(randomBytes(16).toString('hex'));
  return dummyHashPromise;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private sanitizeUser(user: {
    id: string;
    username: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    profileImageUrl: string | null;
    category: string | null;
    bio: string | null;
    achievements: string | null;
  }): AuthUser {
    return {
      id: user.id,
      username: user.username,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      category: user.category,
      bio: user.bio,
      achievements: user.achievements,
    };
  }

  /** Public profile: never exposes the login (username) or the role. */
  private toPublicProfile(user: Parameters<AuthService['sanitizeUser']>[0]) {
    const { username: _username, role: _role, ...rest } = this.sanitizeUser(user);
    return rest;
  }

  /** Strict YYYY-MM-DD parser: rejects overflowing dates (2030-13-45), future dates and years < 1900. */
  toUtcDateOnly(value: string) {
    const invalid = () => new BadRequestException('Datum narození není platné.');
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) throw invalid();
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const date = new Date(Date.UTC(year, month - 1, day));
    if (Number.isNaN(date.getTime()) || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw invalid();
    }
    if (year < authValidation.minBirthYear) throw invalid();
    if (date.getTime() > Date.now()) throw new BadRequestException('Datum narození nesmí být v budoucnosti.');
    return date;
  }

  private normalizeName(value: string, label: string) {
    const trimmed = value.trim();
    if (!trimmed) throw new BadRequestException(`${label} nesmí být prázdné.`);
    if (trimmed.length > authValidation.name.max) throw new BadRequestException(`${label} může mít maximálně ${authValidation.name.max} znaků.`);
    return trimmed;
  }

  private normalizeUsername(value: string) {
    const username = value.trim();
    const { min, max, pattern } = authValidation.username;
    if (username.length < min || username.length > max || !pattern.test(username)) {
      throw new BadRequestException(`Login musí mít ${min} až ${max} znaků a obsahovat jen písmena bez diakritiky, číslice, tečku, pomlčku nebo podtržítko.`);
    }
    return username;
  }

  /** Passwords are never trimmed (whitespace is significant), but must meet the length policy. */
  private validateNewPassword(password: string) {
    if (password.length < authValidation.password.min) {
      throw new BadRequestException(`Heslo musí mít alespoň ${authValidation.password.min} znaků.`);
    }
    if (Buffer.byteLength(password, 'utf8') > authValidation.password.maxBytes) {
      throw new BadRequestException(`Heslo je příliš dlouhé (max ${authValidation.password.maxBytes} bajtů).`);
    }
    return password;
  }

  private optionalText(value: string | null | undefined, label: string, max: number) {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim();
    if (trimmed.length > max) throw new BadRequestException(`${label} může mít maximálně ${max} znaků.`);
    return trimmed || null;
  }

  private isUniqueViolation(error: unknown) {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
  }

  async register(payload: RegisterDto) {
    if (!payload.firstName?.trim() || !payload.lastName?.trim() || !payload.username?.trim() || !payload.password || !payload.birthDate) {
      throw new BadRequestException('Všechna pole jsou povinná.');
    }
    const firstName = this.normalizeName(payload.firstName, 'Jméno');
    const lastName = this.normalizeName(payload.lastName, 'Příjmení');
    const username = this.normalizeUsername(payload.username);
    const password = this.validateNewPassword(payload.password);
    const birthDate = this.toUtcDateOnly(payload.birthDate);

    const existingUsername = await this.prisma.user.findUnique({ where: { username } });
    if (existingUsername) throw new BadRequestException('Uživatelské jméno už existuje.');

    const existingIdentity = await this.prisma.user.findFirst({ where: { firstName, lastName, birthDate } });
    if (existingIdentity) throw new BadRequestException('Uživatel se stejným jménem a datem narození už existuje.');

    try {
      const user = await this.prisma.user.create({
        data: { firstName, lastName, birthDate, username, password: await hashPassword(password), role: UserRole.USER },
      });
      return this.createSession(user.id);
    } catch (error) {
      // A concurrent registration hit a unique constraint.
      if (this.isUniqueViolation(error)) throw new BadRequestException('Uživatel s těmito údaji už existuje.');
      throw error;
    }
  }

  async login(payload: LoginDto) {
    const username = payload.username?.trim();
    if (!username || !payload.password) throw new BadRequestException('Vyplňte jméno a heslo.');

    const user = await this.prisma.user.findUnique({ where: { username } });
    const { ok, needsRehash } = await verifyPassword(payload.password, user?.password ?? (await dummyPasswordHash()));
    if (!user || !ok) throw new UnauthorizedException('Neplatné přihlášení.');

    if (needsRehash) {
      // Legacy plaintext password -> transparently replace it with a bcrypt hash.
      await this.prisma.user.update({ where: { id: user.id }, data: { password: await hashPassword(payload.password) } });
    }

    return this.createSession(user.id);
  }

  async logout(authHeader?: string | null) {
    const token = this.extractToken(authHeader);
    if (token) await this.prisma.userSession.deleteMany({ where: { token: hashSessionToken(token) } });
    return { ok: true };
  }

  /**
   * @param currentSessionToken when users change their own password, this session stays valid and all
   *        their other sessions are revoked. When an admin changes it, all sessions of the user are revoked.
   */
  async updateProfile(userId: string, payload: UpdateProfileDto, allowRoleUpdate = false, currentSessionToken?: string | null) {
    const existing = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!existing) throw new UnauthorizedException('Neplatný uživatel.');

    const data: Prisma.UserUpdateInput = {};
    if (payload.firstName !== undefined) data.firstName = this.normalizeName(payload.firstName, 'Jméno');
    if (payload.lastName !== undefined) data.lastName = this.normalizeName(payload.lastName, 'Příjmení');
    if (payload.birthDate !== undefined) data.birthDate = this.toUtcDateOnly(payload.birthDate);
    if (payload.username !== undefined) {
      const username = this.normalizeUsername(payload.username);
      const existingUsername = await this.prisma.user.findUnique({ where: { username } });
      if (existingUsername && existingUsername.id !== userId) throw new BadRequestException('Uživatelské jméno už existuje.');
      data.username = username;
    }
    let passwordChanged = false;
    if (payload.password !== undefined && payload.password !== '') {
      data.password = await hashPassword(this.validateNewPassword(payload.password));
      passwordChanged = true;
    }
    if (payload.profileImageUrl !== undefined) {
      const url = payload.profileImageUrl?.trim() || null;
      // Unchanged legacy values (e.g. old data: URLs) are tolerated so the profile form keeps working.
      if (url && url !== existing.profileImageUrl && !isAllowedImageUrl(url)) {
        throw new BadRequestException('Profilový obrázek musí být nahraný přes upload (/uploads/...).');
      }
      data.profileImageUrl = url;
    }
    if (payload.category !== undefined) data.category = this.optionalText(payload.category, 'Kategorie', authValidation.category.max);
    if (payload.bio !== undefined) data.bio = this.optionalText(payload.bio, 'Bio', authValidation.bio.max);
    if (payload.achievements !== undefined) data.achievements = this.optionalText(payload.achievements, 'Úspěchy', authValidation.achievements.max);
    if (allowRoleUpdate && payload.role !== undefined && payload.role !== existing.role) {
      if (existing.role === UserRole.ADMIN) {
        const adminCount = await this.prisma.user.count({ where: { role: UserRole.ADMIN } });
        if (adminCount <= 1) throw new ForbiddenException('Nelze odebrat roli poslednímu adminovi.');
      }
      data.role = payload.role;
    }

    if (!Object.keys(data).length) throw new BadRequestException('Žádná data k uložení.');

    const nextFirstName = typeof data.firstName === 'string' ? data.firstName : existing.firstName;
    const nextLastName = typeof data.lastName === 'string' ? data.lastName : existing.lastName;
    const nextBirthDate = data.birthDate instanceof Date ? data.birthDate : existing.birthDate;

    const duplicate = await this.prisma.user.findFirst({
      where: { firstName: nextFirstName, lastName: nextLastName, birthDate: nextBirthDate, id: { not: userId } },
    });
    if (duplicate) throw new BadRequestException('Uživatel se stejným jménem a datem narození už existuje.');

    let updated;
    try {
      updated = await this.prisma.user.update({ where: { id: userId }, data });
    } catch (error) {
      if (this.isUniqueViolation(error)) throw new BadRequestException('Uživatel s těmito údaji už existuje.');
      throw error;
    }

    if (passwordChanged) {
      const keep = currentSessionToken ? hashSessionToken(currentSessionToken) : undefined;
      await this.prisma.userSession.deleteMany({ where: { userId, ...(keep ? { token: { not: keep } } : {}) } });
    }

    return this.sanitizeUser(updated);
  }

  async listUsersForAdmin() {
    const users = await this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map((user) => this.sanitizeUser(user));
  }

  updateUserForAdmin(userId: string, payload: UpdateProfileDto) {
    return this.updateProfile(userId, payload, true);
  }

  /** Only users with at least one publicly visible (approved/completed) campaign have a public profile. */
  async getPublicProfiles() {
    const users = await this.prisma.user.findMany({
      where: { role: UserRole.USER, campaigns: { some: { status: { in: PUBLIC_CAMPAIGN_STATUSES } } } },
      include: {
        campaigns: { where: { status: { in: PUBLIC_CAMPAIGN_STATUSES } }, orderBy: { createdAt: 'desc' }, omit: { ownerKey: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => ({ ...this.toPublicProfile(user), campaigns: user.campaigns }));
  }

  async getPublicProfileById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        campaigns: {
          where: { status: { in: PUBLIC_CAMPAIGN_STATUSES } },
          orderBy: { createdAt: 'desc' },
          omit: { ownerKey: true },
          include: { images: { orderBy: { sortOrder: 'asc' } }, rewards: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });

    if (!user || user.role !== UserRole.USER || !user.campaigns.length) return null;
    return { ...this.toPublicProfile(user), campaigns: user.campaigns };
  }

  private async createSession(userId: string) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + sessionTtlMs());
    await this.prisma.userSession.create({ data: { userId, token: hashSessionToken(token), expiresAt } });
    // Opportunistic cleanup of this user's expired sessions.
    await this.prisma.userSession.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return { token, expiresAt: expiresAt.toISOString(), user: this.sanitizeUser(user) };
  }

  extractToken(authHeader?: string | null) {
    if (!authHeader?.startsWith('Bearer ')) return null;
    const token = authHeader.slice('Bearer '.length).trim();
    return token || null;
  }

  async getUserFromAuthHeader(authHeader?: string | null) {
    const token = this.extractToken(authHeader);
    if (!token) return null;
    const session = await this.prisma.userSession.findUnique({ where: { token: hashSessionToken(token) }, include: { user: true } });
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.userSession.deleteMany({ where: { id: session.id } });
      return null;
    }
    return this.sanitizeUser(session.user);
  }
}
