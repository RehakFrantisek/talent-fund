# Backend (Nest.js + Prisma + SQLite)

## Spuštění

```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate deploy
npm run start:dev
```

`npm run start:dev` automaticky spouští také `prisma migrate deploy` a `prisma generate`.
Server poběží na `http://localhost:3001`.

> Nepoužívejte `prisma migrate dev` nad DB, ve které máte data – při driftu nabízí reset databáze.
> Nové migrace vytvářejte přes `npx prisma migrate dev --create-only` nad kopií DB.

### Admin účet a demo data (opt-in)

Při startu se žádné účty nevytvářejí. Admina založíte seedem:

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD='dlouhe-tajne-heslo' npm run seed
# existujícímu uživateli změnit heslo: ADMIN_RESET_PASSWORD=true
# demo kampaně: SEED_DEMO_DATA=true
```

Seed nic nemaže.

## Bezpečnost

- hesla: bcrypt (min. 8 znaků); legacy plaintext hesla se při přihlášení přehashují
- sessions: v DB jen SHA-256 hash tokenu, expirace `SESSION_TTL_DAYS` (default 7), `POST /auth/logout`
- rate limiting (`@nestjs/throttler`): globálně `THROTTLE_LIMIT`/min, login 10/min, registrace 5/min, upload 20/min
- `helmet`, CORS jen z `CORS_ORIGINS`, globální `ValidationPipe` (neplatný vstup = 400)
- upload: jen JPG/PNG/WEBP/GIF podle magic bytes, max 5 MB, náhodné jméno, `nosniff` + CSP na `/uploads`

## Endpoints

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- `GET /auth/me`, `PATCH /auth/me`
- `GET /auth/profiles`, `GET /auth/profiles/:id` (jen uživatelé se schválenou kampaní)
- `GET /auth/admin/users`, `PATCH /auth/admin/users/:id` (admin)
- `GET /campaigns`, `GET /campaigns/goal-bounds`, `GET /campaigns/:id`
- `POST /campaigns`, `PATCH /campaigns/:id`, `POST /campaigns/:id/submit`
- `POST /campaigns/upload-image`

### Stavy kampaní

- anonym vidí jen `APPROVED` a `COMPLETED`; přihlášený navíc své vlastní; admin vše
- `submit` jen z `DRAFT`, `CHANGES_REQUESTED`, `REJECTED` → `PENDING_REVIEW`
- úprava `APPROVED` kampaně vlastníkem ji vrátí do `PENDING_REVIEW` (nové schválení)
- `COMPLETED` a `DELETED` kampaň vlastník upravovat nemůže; stav mění jen admin
- `currentAmount` nelze nastavit přes API (bude ho měnit jen evidence darů)

## Testy

```bash
npm test
```
