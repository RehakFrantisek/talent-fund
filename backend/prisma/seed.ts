/**
 * Opt-in, non-destructive seed. Nothing is deleted.
 *
 *   ADMIN_USERNAME / ADMIN_PASSWORD  – create the admin account (or promote an existing user to ADMIN).
 *                                      The password of an existing user is only changed when
 *                                      ADMIN_RESET_PASSWORD=true.
 *   SEED_DEMO_DATA=true              – additionally create a few demo campaigns owned by the admin
 *                                      (skipped when a campaign with the same title already exists).
 *
 * Usage: ADMIN_USERNAME=admin ADMIN_PASSWORD='a-long-secret' npm run seed
 */
import { existsSync } from 'fs';
import * as bcrypt from 'bcryptjs';
import { PrismaClient, Category, CampaignStatus, UserRole } from '@prisma/client';

if (existsSync('.env')) process.loadEnvFile('.env');

const prisma = new PrismaClient();

const demoCampaigns = [
  {
    title: 'Anna: Cesta na turnaj',
    shortDesc: 'Podpora cestovních nákladů a tréninků před evropským turnajem.',
    story: 'Anna je talentovaná tenistka, která se probojovala na mezinárodní turnaj. Potřebuje podpořit dopravu, ubytování a kvalitní přípravu.',
    category: Category.SPORT,
    goalAmount: 100000,
    imageUrls: ['/placeholders/project-1.svg', '/placeholders/talent-1.svg'],
    status: CampaignStatus.APPROVED,
  },
  {
    title: 'Marek: Nákup vybavení',
    shortDesc: 'Nové housle a vybavení pro další studium na konzervatoři.',
    story: 'Marek studuje hru na housle a byl přijat do pokročilého programu. Finanční podpora pomůže s nákupem nástroje a přípravou na soutěže.',
    category: Category.OTHER,
    goalAmount: 120000,
    imageUrls: ['/placeholders/project-2.svg', '/placeholders/talent-2.svg'],
    status: CampaignStatus.PENDING_REVIEW,
  },
  {
    title: 'Eliška: Startup camp',
    shortDesc: 'Podpora účasti na mezinárodním technologickém kempu.',
    story: 'Eliška rozvíjí robotický projekt a chce ho představit na startup campu. Prostředky využije na účastnický poplatek a prototypování.',
    category: Category.SCIENCE,
    goalAmount: 135000,
    imageUrls: ['/placeholders/project-3.svg', '/placeholders/talent-3.svg'],
    status: CampaignStatus.DRAFT,
  },
];

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.log('ADMIN_USERNAME / ADMIN_PASSWORD not set – skipping admin account.');
    return null;
  }
  if (password.length < 8) throw new Error('ADMIN_PASSWORD must have at least 8 characters.');

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    const resetPassword = process.env.ADMIN_RESET_PASSWORD === 'true';
    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: { role: UserRole.ADMIN, ...(resetPassword ? { password: await bcrypt.hash(password, 12) } : {}) },
    });
    if (resetPassword) await prisma.userSession.deleteMany({ where: { userId: existing.id } });
    console.log(`User "${username}" is ADMIN${resetPassword ? ' (password reset)' : ' (password unchanged)'}.`);
    return updated;
  }

  const created = await prisma.user.create({
    data: {
      firstName: process.env.ADMIN_FIRST_NAME?.trim() || 'Admin',
      // Default last name = username, so it does not collide with the (firstName, lastName, birthDate) unique index.
      lastName: process.env.ADMIN_LAST_NAME?.trim() || username,
      birthDate: new Date(Date.UTC(1990, 0, 1)),
      username,
      password: await bcrypt.hash(password, 12),
      role: UserRole.ADMIN,
    },
  });
  console.log(`Admin "${username}" created.`);
  return created;
}

async function seedDemoCampaigns(ownerId: string, ownerKey: string) {
  for (const campaign of demoCampaigns) {
    const exists = await prisma.campaign.findFirst({ where: { title: campaign.title } });
    if (exists) continue;
    await prisma.campaign.create({
      data: {
        title: campaign.title,
        shortDesc: campaign.shortDesc,
        story: campaign.story,
        category: campaign.category,
        goalAmount: campaign.goalAmount,
        currentAmount: 0,
        ownerKey,
        ownerId,
        status: campaign.status,
        coverImageUrl: campaign.imageUrls[0],
        images: { create: campaign.imageUrls.map((url, sortOrder) => ({ url, sortOrder })) },
      },
    });
    console.log(`Demo campaign "${campaign.title}" created.`);
  }
}

async function main() {
  const admin = await seedAdmin();
  if (process.env.SEED_DEMO_DATA === 'true') {
    if (!admin) throw new Error('SEED_DEMO_DATA requires ADMIN_USERNAME and ADMIN_PASSWORD (demo campaigns are owned by the admin).');
    await seedDemoCampaigns(admin.id, admin.username);
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
