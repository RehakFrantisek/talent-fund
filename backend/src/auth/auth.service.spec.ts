import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthService } from './auth.service';
import { hashPassword, hashSessionToken, isPasswordHash, verifyPassword } from './password';

const baseUser = {
  id: 'u1',
  firstName: 'Anna',
  lastName: 'Nováková',
  birthDate: new Date(Date.UTC(2008, 0, 1)),
  username: 'anna',
  role: UserRole.USER,
  profileImageUrl: null,
  category: null,
  bio: null,
  achievements: null,
};

describe('password helpers', () => {
  it('hashes with bcrypt and verifies', async () => {
    const hash = await hashPassword('correct horse');
    expect(isPasswordHash(hash)).toBe(true);
    expect(hash).not.toContain('correct horse');
    await expect(verifyPassword('correct horse', hash)).resolves.toEqual({ ok: true, needsRehash: false });
    await expect(verifyPassword('wrong', hash)).resolves.toEqual({ ok: false, needsRehash: false });
  });

  it('accepts legacy plaintext passwords and flags them for rehash', async () => {
    await expect(verifyPassword('admin', 'admin')).resolves.toEqual({ ok: true, needsRehash: true });
    await expect(verifyPassword('nope', 'admin')).resolves.toEqual({ ok: false, needsRehash: false });
  });
});

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    userSession: {
      create: jest.fn(),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };
  const service = new AuthService(prisma as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.user.findUniqueOrThrow.mockResolvedValue(baseUser);
    prisma.user.create.mockImplementation(async ({ data }: { data: object }) => ({ ...baseUser, ...data }));
    prisma.user.update.mockImplementation(async ({ data }: { data: object }) => ({ ...baseUser, ...data }));
  });

  describe('register', () => {
    const payload = { firstName: 'Anna', lastName: 'Nováková', birthDate: '2008-01-01', username: 'anna', password: 'dlouheheslo' };

    it('stores a bcrypt hash, never the plaintext password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.findFirst.mockResolvedValue(null);
      const result = await service.register(payload);
      const stored = prisma.user.create.mock.calls[0][0].data.password as string;
      expect(isPasswordHash(stored)).toBe(true);
      expect(stored).not.toBe(payload.password);
      expect(result.token).toBeTruthy();
      // the session stores only a hash of the token
      expect(prisma.userSession.create.mock.calls[0][0].data.token).toBe(hashSessionToken(result.token));
      expect(prisma.userSession.create.mock.calls[0][0].data.expiresAt).toBeInstanceOf(Date);
    });

    it('rejects short passwords', async () => {
      await expect(service.register({ ...payload, password: 'x' })).rejects.toThrow(BadRequestException);
    });

    it.each(['2030-13-45', '2008-02-30', '1800-01-01', '3000-01-01', 'abc'])('rejects invalid birth date %s', async (birthDate) => {
      await expect(service.register({ ...payload, birthDate })).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    it('rehashes a legacy plaintext password after a successful login', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, password: 'admin' });
      await service.login({ username: 'anna', password: 'admin' });
      const newHash = prisma.user.update.mock.calls[0][0].data.password as string;
      expect(isPasswordHash(newHash)).toBe(true);
      await expect(verifyPassword('admin', newHash)).resolves.toMatchObject({ ok: true });
    });

    it('does not rehash an already hashed password', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, password: await hashPassword('dlouheheslo') });
      await service.login({ username: 'anna', password: 'dlouheheslo' });
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('rejects wrong passwords and unknown users with 401', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, password: 'admin' });
      await expect(service.login({ username: 'anna', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.login({ username: 'ghost', password: 'whatever1' })).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('sessions', () => {
    it('rejects expired sessions', async () => {
      prisma.userSession.findUnique.mockResolvedValue({ id: 's1', expiresAt: new Date(Date.now() - 1000), user: baseUser });
      await expect(service.getUserFromAuthHeader('Bearer abc')).resolves.toBeNull();
      expect(prisma.userSession.deleteMany).toHaveBeenCalledWith({ where: { id: 's1' } });
    });

    it('looks sessions up by token hash', async () => {
      prisma.userSession.findUnique.mockResolvedValue({ id: 's1', expiresAt: new Date(Date.now() + 60_000), user: baseUser });
      await expect(service.getUserFromAuthHeader('Bearer abc')).resolves.toMatchObject({ id: 'u1' });
      expect(prisma.userSession.findUnique.mock.calls[0][0].where).toEqual({ token: hashSessionToken('abc') });
    });

    it('logout deletes the session', async () => {
      await service.logout('Bearer abc');
      expect(prisma.userSession.deleteMany).toHaveBeenCalledWith({ where: { token: hashSessionToken('abc') } });
    });

    it('password change revokes other sessions', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, password: 'x' });
      prisma.user.findFirst.mockResolvedValue(null);
      await service.updateProfile('u1', { password: 'novedlouheheslo' }, false, 'current');
      expect(prisma.userSession.deleteMany).toHaveBeenCalledWith({ where: { userId: 'u1', token: { not: hashSessionToken('current') } } });
    });
  });

  describe('updateProfile', () => {
    beforeEach(() => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, password: 'x' });
      prisma.user.findFirst.mockResolvedValue(null);
    });

    it('rejects external profile image URLs', async () => {
      await expect(service.updateProfile('u1', { profileImageUrl: 'https://evil.example/a.png' })).rejects.toThrow(BadRequestException);
    });

    it('accepts uploaded profile images', async () => {
      await expect(service.updateProfile('u1', { profileImageUrl: '/uploads/a1b2.png' })).resolves.toMatchObject({ profileImageUrl: '/uploads/a1b2.png' });
    });

    it('does not allow demoting the last admin', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, role: UserRole.ADMIN, password: 'x' });
      prisma.user.count.mockResolvedValue(1);
      await expect(service.updateProfile('u1', { role: UserRole.USER }, true)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('public profiles', () => {
    it('only lists users with an approved/completed campaign and hides the login', async () => {
      prisma.user.findMany.mockResolvedValue([{ ...baseUser, password: 'x', campaigns: [{ id: 'c1' }] }]);
      const result = await service.getPublicProfiles();
      expect(prisma.user.findMany.mock.calls[0][0].where).toEqual({
        role: UserRole.USER,
        campaigns: { some: { status: { in: ['APPROVED', 'COMPLETED'] } } },
      });
      expect(result[0]).not.toHaveProperty('username');
      expect(result[0]).not.toHaveProperty('password');
    });

    it('returns null for a user without public campaigns', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...baseUser, campaigns: [] });
      await expect(service.getPublicProfileById('u1')).resolves.toBeNull();
    });
  });
});
