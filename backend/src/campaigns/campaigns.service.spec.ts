import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { CampaignStatus, Category, UserRole } from '@prisma/client';
import { CampaignsService } from './campaigns.service';
import { AuthUser } from '../auth/dto/auth.dto';

const makeUser = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: 'u1',
  username: 'owner',
  role: UserRole.USER,
  firstName: 'Owner',
  lastName: 'Test',
  profileImageUrl: null,
  category: null,
  bio: null,
  achievements: null,
  ...overrides,
});

const validCreate = {
  title: 'Anna na turnaj',
  shortDesc: 'Podpora cestovních nákladů na turnaj.',
  story: 'Anna je talentovaná tenistka, která se probojovala na mezinárodní turnaj a potřebuje pomoc.',
  category: Category.SPORT,
  goalAmount: 10000,
  imageUrls: ['/uploads/0b8a4c1e-1111-4a4a-9c9c-123456789abc.png'],
};

describe('CampaignsService', () => {
  const mockPrisma = {
    campaign: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      aggregate: jest.fn(),
    },
  };

  const service = new CampaignsService(mockPrisma as never);
  const owner = makeUser();
  const stranger = makeUser({ id: 'u2', username: 'stranger' });
  const admin = makeUser({ id: 'a1', username: 'admin', role: UserRole.ADMIN });

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.campaign.update.mockImplementation(async (args: { data: unknown }) => ({ id: 'c1', ...(args.data as object) }));
    mockPrisma.campaign.create.mockImplementation(async (args: { data: unknown }) => ({ id: 'c1', ...(args.data as object) }));
  });

  it('returns campaign list with filters', async () => {
    const campaigns = [{ id: 'c1', title: 'Anna', category: Category.SPORT }];
    mockPrisma.campaign.findMany.mockResolvedValue(campaigns);

    const result = await service.findAll({ category: Category.SPORT, status: CampaignStatus.DRAFT, q: 'anna' }, null);

    expect(result).toEqual(campaigns);
    expect(mockPrisma.campaign.findMany).toHaveBeenCalled();
  });

  it('returns campaign detail by id (with images, rewards and owner name, without ownerKey)', async () => {
    const campaign = { id: 'c1', title: 'Anna detail' };
    mockPrisma.campaign.findFirst.mockResolvedValue(campaign);

    const result = await service.findOne('c1', null);

    expect(result).toEqual(campaign);
    expect(mockPrisma.campaign.findFirst).toHaveBeenCalledWith({
      where: expect.any(Object),
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        rewards: { orderBy: { sortOrder: 'asc' } },
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
      omit: { ownerKey: true },
    });
  });

  describe('visibility', () => {
    const publicOnly = { status: { in: [CampaignStatus.APPROVED, CampaignStatus.COMPLETED] } };

    it('anonymous users only see APPROVED/COMPLETED campaigns', async () => {
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      await service.findAll({}, null);
      expect(mockPrisma.campaign.findMany.mock.calls[0][0].where).toEqual({ AND: [{}, publicOnly] });
    });

    it('anonymous detail of a draft is filtered out', async () => {
      mockPrisma.campaign.findFirst.mockResolvedValue(null);
      await service.findOne('draft-id', null);
      expect(mockPrisma.campaign.findFirst.mock.calls[0][0].where).toEqual({ AND: [{ id: 'draft-id' }, publicOnly] });
    });

    it('anonymous goal bounds only aggregate public campaigns', async () => {
      mockPrisma.campaign.aggregate.mockResolvedValue({ _min: { goalAmount: 1 }, _max: { goalAmount: 2 } });
      await service.getGoalBounds({}, null);
      expect(mockPrisma.campaign.aggregate.mock.calls[0][0].where).toEqual({ AND: [{}, publicOnly] });
    });

    it('logged-in users see public campaigns plus their own', async () => {
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      await service.findAll({}, owner);
      expect(mockPrisma.campaign.findMany.mock.calls[0][0].where).toEqual({ AND: [{}, { OR: [publicOnly, { ownerId: owner.id }] }] });
    });

    it('admins see everything', async () => {
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      await service.findAll({}, admin);
      expect(mockPrisma.campaign.findMany.mock.calls[0][0].where).toEqual({});
    });

    it('rejects invalid query values with 400 instead of 500', async () => {
      await expect(service.findAll({ status: 'FOO' as CampaignStatus }, null)).rejects.toThrow(BadRequestException);
      await expect(service.findAll({ minGoal: 'abc' as unknown as number }, null)).rejects.toThrow(BadRequestException);
    });
  });

  describe('create', () => {
    it('ignores client supplied currentAmount / ownerKey / ownerId', async () => {
      await service.create({ ...validCreate, currentAmount: 999999, ownerKey: 'x', ownerId: 'u2' } as never, owner);
      const data = mockPrisma.campaign.create.mock.calls[0][0].data;
      expect(data.currentAmount).toBe(0);
      expect(data.ownerId).toBe(owner.id);
      expect(data.status).toBe(CampaignStatus.DRAFT);
    });

    it('rejects image URLs that are not own uploads', async () => {
      for (const url of ['javascript:alert(1)', 'https://tracker.example/x.png', '/uploads/../secret.png', '/uploads/x.svg']) {
        await expect(service.create({ ...validCreate, imageUrls: [url] }, owner)).rejects.toThrow(BadRequestException);
      }
    });

    it('accepts uploads and bundled placeholders', async () => {
      await expect(service.create({ ...validCreate, imageUrls: ['/uploads/1773432606292-520334529.png', '/placeholders/project-1.svg'] }, owner)).resolves.toBeDefined();
    });

    it('enforces the story minimum length', async () => {
      await expect(service.create({ ...validCreate, story: 'krátké' }, owner)).rejects.toThrow(BadRequestException);
    });
  });

  describe('update (ownership and state transitions)', () => {
    const existing = (status: CampaignStatus, ownerId = owner.id) => ({ id: 'c1', status, ownerId });

    it("returns null (404) for someone else's campaign", async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.DRAFT));
      await expect(service.update('c1', { title: 'Nový název projektu' }, stranger)).resolves.toBeNull();
      expect(mockPrisma.campaign.update).not.toHaveBeenCalled();
    });

    it('ignores currentAmount in updates', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.DRAFT));
      await service.update('c1', { title: 'Nový název projektu', currentAmount: 5000000 } as never, owner);
      expect(mockPrisma.campaign.update.mock.calls[0][0].data).not.toHaveProperty('currentAmount');
    });

    it('owner edit of an APPROVED campaign sends it back to PENDING_REVIEW', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.APPROVED));
      await service.update('c1', { goalAmount: 100000000 }, owner);
      expect(mockPrisma.campaign.update.mock.calls[0][0].data.status).toBe(CampaignStatus.PENDING_REVIEW);
    });

    it('owner edit of a DRAFT keeps the status', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.DRAFT));
      await service.update('c1', { title: 'Nový název projektu' }, owner);
      expect(mockPrisma.campaign.update.mock.calls[0][0].data).not.toHaveProperty('status');
    });

    it('owner cannot edit COMPLETED or DELETED campaigns', async () => {
      for (const status of [CampaignStatus.COMPLETED, CampaignStatus.DELETED]) {
        mockPrisma.campaign.findUnique.mockResolvedValue(existing(status));
        await expect(service.update('c1', { title: 'Nový název projektu' }, owner)).rejects.toThrow(ForbiddenException);
      }
    });

    it('owner cannot change the status', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.DRAFT));
      await expect(service.update('c1', { status: CampaignStatus.APPROVED }, owner)).rejects.toThrow(ForbiddenException);
    });

    it('admin can edit an APPROVED campaign without changing its status and can set a status', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(existing(CampaignStatus.APPROVED, 'someone'));
      await service.update('c1', { title: 'Nový název projektu' }, admin);
      expect(mockPrisma.campaign.update.mock.calls[0][0].data).not.toHaveProperty('status');
      await service.update('c1', { status: CampaignStatus.REJECTED }, admin);
      expect(mockPrisma.campaign.update.mock.calls[1][0].data.status).toBe(CampaignStatus.REJECTED);
    });
  });

  describe('submit', () => {
    it.each([CampaignStatus.DRAFT, CampaignStatus.CHANGES_REQUESTED, CampaignStatus.REJECTED])('is allowed from %s', async (status) => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', status, ownerId: owner.id });
      await service.submit('c1', owner);
      expect(mockPrisma.campaign.update.mock.calls[0][0].data).toEqual({ status: CampaignStatus.PENDING_REVIEW });
    });

    it.each([CampaignStatus.APPROVED, CampaignStatus.PENDING_REVIEW, CampaignStatus.COMPLETED, CampaignStatus.DELETED])('is rejected from %s', async (status) => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', status, ownerId: owner.id });
      await expect(service.submit('c1', owner)).rejects.toThrow(BadRequestException);
      expect(mockPrisma.campaign.update).not.toHaveBeenCalled();
    });

    it("returns null (404) for someone else's campaign", async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', status: CampaignStatus.DRAFT, ownerId: owner.id });
      await expect(service.submit('c1', stranger)).resolves.toBeNull();
    });
  });
});
