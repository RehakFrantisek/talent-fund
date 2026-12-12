# talent-web-app

Monorepo pro crowdfunding platformu na podporu mladých talentů.

## Rychlý start (backend + frontend)

1) **Backend (Nest + Prisma + SQLite)**

```bash
cd backend
npm i
cp .env.example .env          # upravte hodnoty (DATABASE_URL, CORS_ORIGINS, …)
npx prisma migrate deploy     # aplikuje migrace na existující DB, nic nemaže
npm run prisma:generate
# volitelně: založení admina (nic se nezakládá automaticky při startu)
ADMIN_USERNAME=admin ADMIN_PASSWORD='dlouhe-tajne-heslo' npm run seed
npm run start:dev
```

Backend poběží na `http://localhost:3001`.

> Výchozí účty `admin/admin` a `user/user` se už automaticky nevytvářejí. Admina založte seedem
> (viz `backend/.env.example`). Hesla se ukládají jako bcrypt hash; staré plaintextové heslo
> se při prvním úspěšném přihlášení automaticky přehashuje.

2) **Frontend (Next.js App Router)**

```bash
cd frontend/talent-web-app
npm i
cp .env.example .env.local    # NEXT_PUBLIC_API_URL
npm run dev
```

Frontend poběží na `http://localhost:3000` a používá `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`).
> `npm run start:dev` automaticky provede `prisma migrate deploy` + `prisma generate`.
