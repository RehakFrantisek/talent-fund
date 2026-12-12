# Bezpečnostní a kvalitativní opravy – changelog

Repozitář: `/home/user/talent-fund`, větev `claude/friendly-maxwell-f5muoc` (jen lokální commity, **nic není pushnuto**).
Základ: snapshot `1f3ff15` (audit `docs/strategie/podklady/C-audit-kodu.md`, sekce 3 a 5).
Složky `docs/` se opravy netýkají. Commitnuté `backend/prisma/dev.db`, `backend/prisma/prisma/dev.db` a `backend/uploads/*` zůstaly **beze změny a dál trackované** (ověřeno přes sha256).

## 1. Commity (od nejstaršího)

| Commit | Obsah | Body auditu (sekce 5) |
|---|---|---|
| `ddc612e` chore(backend): repo hygiene, dependency updates and build output fix | `npm audit fix` (nebreaking), nové závislosti (bcryptjs, @nestjs/throttler, helmet, class-validator, class-transformer, @types/express), smazán trackovaný zastaralý `backend/dist/`, mrtvé duplikáty `src/campaigns.controller.ts` + `src/campaigns.service.ts`, ruční shim `src/types/express.d.ts`; `tsconfig.build.json` kompiluje jen `src/` → výstup `dist/main.js`; `.gitignore` (dist, *.tsbuildinfo, *.db, backend/uploads/, .env.*) | 14 (část), 23, 25 |
| `3472f19` fix(backend): hash passwords, expiring sessions, logout, no default accounts | bcrypt hesla + transparentní rehash plaintextu, min. délka 8; zrušeno `ensureDefaultUsers` (admin/admin, user/user); opt-in seed; sessions s expirací, hash tokenu, `POST /auth/logout`, zneplatnění sessions při změně hesla; **nová migrace**; striktní datum narození; `profileImageUrl` jen z /uploads; veřejné profily jen se schválenou kampaní a bez loginu; nelze degradovat posledního admina; testy | 4, 5, 7, 9, 11, 13, 17 |
| `11ccc9c` fix(backend): campaign visibility, workflow, currentAmount and upload hardening | anonym vidí jen APPROVED/COMPLETED; `currentAmount`/`ownerKey`/`ownerId` nejde poslat z klienta; stavový automat; `ownerKey` se nevrací (místo něj `owner {id, firstName, lastName}`); URL obrázků jen `/uploads/…` a `/placeholders/…`; upload s magic bytes, bez SVG, 5 MB, UUID jméno; 400 místo 500 u neplatných query; opravený padající test + nové testy | 2, 3, 6, 7, 8, 9, 12, 15 |
| `6f531a5` feat(backend): ValidationPipe, rate limiting, helmet, CORS from env | globální `ValidationPipe` (whitelist + transform) s class-validator DTO; throttler (globálně, login, register, upload); helmet; `x-powered-by` vypnuto; `/uploads` s `nosniff` + CSP; CORS z `CORS_ORIGINS` (odstraněna LAN IP); načítání `backend/.env`; `backend/.env.example`; README | 7, 8, 10, 14, 16 |
| `c22d2fc` fix(frontend): make the production build pass | jednořádková oprava `passwordMismatch` v registraci | 1 |
| `1a1cb0b` chore(frontend): bump next and eslint-config-next to 16.5.1 | Next 16.1.1 → 16.5.1, `npm audit` = 0 zranitelností | 23 |
| `25b32b0` chore(frontend): security headers and .env.example | `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, bez `X-Powered-By`; `frontend/talent-web-app/.env.example` | 14, (M-10) |
| `273d2e6` fix(frontend): show backend errors, remove fabricated data, align with API hardening | `apiRequest` vrací `{ok, data}` / `{ok:false, error}` s hláškou z backendu; logout volá backend; zahození prošlého tokenu; odstraněn text „Test: admin/admin…“; jméno vlastníka místo `ownerKey`; odstraněna fiktivní data (fallback projekty/talenty, `Math.max(8/12…)`, `daysLeft=45`, mock dary `store.ts`/`mockData.ts`, vymyšlené „Aktuality“, FAQ o „zabezpečených platbách“); „Vybráno celkem“ jen z APPROVED/COMPLETED; bez SVG; avatar přes upload místo data URL; sjednocené validační limity; loading stavy; náhledy obrázků odměn přes `toAbsoluteImageUrl` | 4, 12, 18, 19, 20, 21 |
| `8c6abbc` fix(backend): seeded admin must not collide with the identity unique index | seedovaný admin má výchozí příjmení = username (kolize s `@@unique([firstName,lastName,birthDate])` se starým „Admin Account“) | 4 |

## 2. Co jednotlivé opravy dělají

### Backend
- **Hesla (C-1):** `src/auth/password.ts` – bcryptjs (cost 12). Při loginu: pokud je uložená hodnota bcrypt hash → `bcrypt.compare`; jinak se bere jako legacy plaintext, porovná se v konstantním čase (sha256 + `timingSafeEqual`) a **po úspěšném přihlášení se heslo přehashuje**. Neznámý uživatel → porovnání s dummy hashem (stejné časování). Nová hesla: min. 8 znaků, max. 72 bajtů (limit bcryptu), neořezávají se mezery (sjednoceno mezi registrací a změnou). Starý login s krátkým heslem (např. `admin`) dál funguje – politika délky platí jen pro nová hesla.
- **Výchozí účty (C-2):** `ensureDefaultUsers()` zrušeno, při startu se nic nevytváří ani nepřepisuje. `prisma/seed.ts` je opt-in a nedestruktivní (nic nemaže): `ADMIN_USERNAME` + `ADMIN_PASSWORD` založí admina (existujícího uživatele jen povýší na ADMIN; heslo přepíše jen s `ADMIN_RESET_PASSWORD=true`), `SEED_DEMO_DATA=true` přidá demo kampaně (s `currentAmount 0`, přeskočí existující názvy).
- **Viditelnost (C-3):** `applyVisibility` – anonym `status IN (APPROVED, COMPLETED)`, přihlášený navíc vlastní kampaně, admin vše. Platí pro list, detail i `goal-bounds`.
- **currentAmount (C-4):** odstraněno z DTO; create vždy `0`, update ho ignoruje (ValidationPipe whitelist ho navíc zahodí).
- **Stavy kampaní (H-5) – zvolená varianta:** `submit` jen z `DRAFT | CHANGES_REQUESTED | REJECTED` (jinak 400). **Úprava APPROVED kampaně vlastníkem ji vrátí do `PENDING_REVIEW`** (zmizí z veřejného výpisu až do nového schválení; FE na to upozorní). `COMPLETED`/`DELETED` vlastník upravit nemůže (403). Status mění jen admin, validace proti enumu.
- **Validace (H-4, H-6):** globální `ValidationPipe({ whitelist: true, transform: true })`; DTO jsou třídy s class-validator (typy, enumy, int). Délkové limity a české hlášky zůstaly v service. Datum narození: formát `YYYY-MM-DD`, round-trip kontrola (2030-13-45 i 2008-02-30 neprojdou), ne v budoucnosti, rok ≥ 1900. Login: 3–32 znaků `[A-Za-z0-9._-]` (jen pro nové/změněné loginy).
- **Upload (H-3):** typ podle magic bytes (PNG/JPEG/GIF/WEBP), přípona i jméno od klienta se ignorují, název `randomUUID()`, max 5 MB, kontrola base64, `UPLOAD_DIR` env. Statické `/uploads`: `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; … sandbox`, staré `.svg` jako `Content-Disposition: attachment`.
- **URL obrázků (M-3):** galerie, obrázky odměn i `profileImageUrl` jen `^/uploads/<soubor>.(png|jpe?g|webp|gif)$` nebo `^/placeholders/<soubor>.(svg|png|jpe?g|webp)$`. U profilu se nezměněná legacy hodnota (např. stará data URL) toleruje, aby šel formulář uložit.
- **Sessions (H-1):** token = 32 náhodných bajtů (base64url), v DB jen `sha256(token)`, `expiresAt` (`SESSION_TTL_DAYS`, default 7), prošlé se mažou, `POST /auth/logout`, změna hesla zneplatní ostatní sessions (admin změna → všechny). Login vrací i `expiresAt`.
- **Rate limit (H-2):** `@nestjs/throttler` – globálně `THROTTLE_LIMIT`/min (default 120), login 10/min, registrace 5/min, upload 20/min. Za reverse proxy nastavit `TRUST_PROXY`.
- **Hlavičky, CORS (M-9, M-10):** `helmet` (CORP `cross-origin`, aby FE na jiném originu načetl obrázky), `x-powered-by` vypnuto, CORS jen z `CORS_ORIGINS`.
- **ownerKey (M-1):** nevrací se (Prisma `omit`), filtr `?ownerKey=` odstraněn, odpověď obsahuje `owner { id, firstName, lastName }`. Sloupec se dál plní (kvůli kompatibilitě), dropnout ho lze později.
- **Veřejné profily (H-6):** `/auth/profiles` a `/auth/profiles/:id` jen pro USER s alespoň jednou APPROVED/COMPLETED kampaní; bez `username` a `role`.
- **Další:** nelze odebrat roli poslednímu adminovi; souběh na unique constraint → 400 místo 500; `.env` se načítá při startu (`src/load-env.ts`, Node ≥ 20.12).
- **Migrace `20261212030749_session_expiry_and_indexes`:** přestaví `UserSession` (sloupec `expiresAt NOT NULL`, index `userId`); **staré sessions se nepřenášejí** (obsahovaly plaintext tokeny bez expirace) → všichni se jednou znovu přihlásí. Vrací index `Campaign_ownerId_idx` (dropnutý v `20260315163614`) a přidává `Campaign_status_createdAt_idx`. Vytvořeno přes `prisma migrate dev --create-only` nad kopií DB, ručně upravené SQL, ověřeno `migrate deploy` na kopii `prisma/dev.db` i `prisma/prisma/dev.db` a `migrate diff` = „No difference detected“.

### Frontend
- build opraven (C-5), Next 16.5.1 (`npm audit`: 0).
- `src/lib/api.ts`: `ApiResult<T>`; chybové hlášky z backendu (i pole zpráv z ValidationPipe, 401/403/404/429) se zobrazují na login, registraci, profilu, „Moje kampaně“, vytvoření/editaci kampaně, uploadu a v adminu.
- odstraněná fiktivní data (M-5), FAQ upraveno; „Úspěšné projekty“ se zobrazí jen pokud existují reálné; prázdné a chybové stavy.
- sjednocené limity s BE: `story` 50–5000, odměna název 3–80, popis 3–400, částka ≥ 1; heslo ≥ 8; login pattern (`src/lib/authValidation.ts`).
- bez SVG ve všech uploadech; avatar se nahrává přes `/campaigns/upload-image` (ukládá se jen URL, ne data URL).
- loading stavy u `/projekty/[id]`, `/talenty/[id]`, editace kampaně.

### Testy (backend, `npm test`: 4 suites, 63 testů, vše zelené)
- `campaigns.service.spec.ts`: opravený test `include`, viditelnost (anonym/přihlášený/admin, detail, goal-bounds), 400 u neplatné query, ignorování `currentAmount`/`ownerId`, restrikce URL obrázků, min. délka story, ownership (cizí kampaň → null/404), přechody stavů (re-review po editaci APPROVED, zákaz editace COMPLETED/DELETED, zákaz změny statusu vlastníkem, admin), submit z povolených/zakázaných stavů.
- `auth.service.spec.ts`: bcrypt hash, legacy rehash, žádný rehash u hashe, 401, krátké heslo, neplatná data narození, expirace session, lookup podle hashe, logout, revokace sessions po změně hesla, profilový obrázek, poslední admin, veřejné profily.
- `common/image-type.spec.ts`: magic bytes, odmítnutí SVG/HTML, allowlist URL.

## 3. Jak to otestovat lokálně (krok za krokem)

> Doporučení: nejdřív si zazálohujte DB (`cp backend/prisma/dev.db backend/prisma/dev.db.bak`) nebo pracujte s kopií.

```bash
cd backend
npm ci
cp .env.example .env              # DATABASE_URL="file:./dev.db" = backend/prisma/dev.db
# (volitelně kopie DB:  cp prisma/dev.db /tmp/test.db  a v .env DATABASE_URL="file:/tmp/test.db")
npx prisma migrate deploy         # aplikuje novou migraci, nic nemaže (NEpoužívat migrate dev)
npx prisma generate
npm run build && npm test         # 63 testů
ADMIN_USERNAME=admin2 ADMIN_PASSWORD='dlouhe-tajne-heslo' npm run seed   # založení admina (opt-in)
npm run start:dev                 # http://localhost:3001

cd ../frontend/talent-web-app
npm ci
cp .env.example .env.local        # NEXT_PUBLIC_API_URL=http://localhost:3001
npm run lint && npm run build
npm run dev                       # http://localhost:3000
```

Smoke testy přes curl (`B=http://localhost:3001`):

```bash
# anonym vidí jen APPROVED/COMPLETED, bez ownerKey
curl -s $B/campaigns | jq '.[] | {status, owner, ownerKey}'
# legacy plaintext login -> funguje a heslo se v DB přehashuje na $2b$...
curl -s -X POST $B/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin"}'
npx prisma studio   # User.password začíná $2b$12$
# registrace (heslo < 8 znaků -> 400)
curl -s -X POST $B/auth/register -H 'Content-Type: application/json' \
  -d '{"firstName":"Test","lastName":"Smoke","birthDate":"2005-05-05","username":"smoke1","password":"dlouheheslo"}'
TOKEN=...   # z odpovědi
# SVG upload -> 400
curl -s -X POST $B/campaigns/upload-image -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"fileName\":\"a.svg\",\"data\":\"$(echo '<svg><script>alert(1)</script></svg>' | base64 -w0)\"}"
# currentAmount injection -> v odpovědi currentAmount 0
curl -s -X POST $B/campaigns -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Smoke kampan","shortDesc":"Kratky popis kampane pro smoke test.","story":"'"$(printf 'x%.0s' {1..60})"'","category":"SPORT","goalAmount":5000,"currentAmount":999999,"imageUrls":["/placeholders/project-1.svg"]}'
# rate limit: 11. pokus o login během minuty -> 429
for i in $(seq 1 12); do curl -s -o /dev/null -w '%{http_code} ' -X POST $B/auth/login -H 'Content-Type: application/json' -d '{"username":"x","password":"yyyyyyyy"}'; done
# logout -> token přestane platit
curl -s -X POST $B/auth/logout -H "Authorization: Bearer $TOKEN"; curl -s $B/auth/me -H "Authorization: Bearer $TOKEN"   # 401
```

## 4. Výsledky ověření (provedeno 2026-12-12)
- backend: `npm run build` OK (`dist/main.js`), `npm test` 63/63 OK, `npm audit --omit=dev`: zbývají jen high advisories v `prisma` CLI (`effect`, `deepmerge-ts`) – oprava jen přes Prisma 7 (breaking).
- frontend: `npm run lint` OK, `npx tsc --noEmit` OK, `npm run build` OK (16 rout), `npm audit` 0.
- běh nad **kopií** commitnuté `dev.db` po `migrate deploy`: anonym `GET /campaigns` vrací jen APPROVED a žádný `ownerKey`; `?status=FOO`, `?minGoal=abc`, login s objektem, `PATCH /auth/me {"firstName":123}`, admin `status:"BOGUS"` → 400; `admin/admin` login OK a heslo v DB přehashované na `$2b$12$`; registrace s krátkým heslem / datem `2030-13-45` → 400; SVG i HTML vydávané za PNG → 400; reálné PNG → `/uploads/<uuid>.png` s `nosniff`, CSP a CORP; `currentAmount: 999999` při create i PATCH ignorováno (0); draft anonymně 404; submit z PENDING_REVIEW → 400; editace APPROVED vlastníkem → PENDING_REVIEW; vlastník nastavující status → 403; logout → token 401; CORS pro cizí origin bez `Access-Control-Allow-Origin`; 12 loginů za minutu → od 8. pokusu (spolu s předchozími loginy) 429; seed admina (`ADMIN_USERNAME/ADMIN_PASSWORD`) a opakovaný seed („password unchanged“).
- `git status`: commitnuté `dev.db` (obě) a `uploads/*` beze změny (sha256 ověřeno).

## 5. Breaking changes / co musí vlastník udělat
1. **Spustit migraci** `npx prisma migrate deploy` (nová `20261212030749_session_expiry_and_indexes`). Všechny existující sessions se zahodí → každý se jednou znovu přihlásí.
2. **Admin účet:** `admin/admin` ani `user/user` se už nezakládají ani neresetují. Existující účty v DB zůstávají a dál fungují (heslo se při prvním přihlášení přehashuje) – **heslo admina co nejdřív změňte** (profil, nebo `ADMIN_USERNAME=admin ADMIN_PASSWORD='…' ADMIN_RESET_PASSWORD=true npm run seed`). Pro novou DB admina založte seedem.
3. **Env proměnné** (viz `backend/.env.example`): `DATABASE_URL`, `CORS_ORIGINS` (pokud FE neběží na `localhost:3000` / `127.0.0.1:3000` – dříve natvrdo i `192.168.0.63:3000`, ta už povolená není!), volitelně `SESSION_TTL_DAYS`, `THROTTLE_LIMIT`, `TRUST_PROXY`, `UPLOAD_DIR`. FE: `NEXT_PUBLIC_API_URL`. Pozor: `DATABASE_URL="file:./prisma/dev.db"` vytváří zbloudilou `prisma/prisma/dev.db` (cesta je relativní k `schema.prisma`).
4. **Rehash hesel** je transparentní a postupný – plaintext zůstává u uživatelů, kteří se ještě nepřihlásili. Pokud chcete plaintext z DB odstranit hned, je potřeba těmto uživatelům heslo resetovat.
5. **API změny:** `ownerKey` se nevrací a filtr `?ownerKey` zmizel (FE používá `owner`/`ownerId`); `/auth/profiles*` nevrací `username`/`role` a jen uživatele se schválenou kampaní; login vrací HTTP 200 (dříve 201) a navíc `expiresAt`; neznámá pole v body se zahazují; obrázky z jiných URL než `/uploads/…` a `/placeholders/…` → 400 (dříve se tiše filtrovaly); SVG upload → 400; úprava schválené kampaně vlastníkem ji vrací ke schválení; submit jen z DRAFT/CHANGES_REQUESTED/REJECTED; nová hesla min. 8 znaků; nové loginy jen `[A-Za-z0-9._-]{3,32}`.
6. **Build výstup** je nově `backend/dist/main.js` (dříve `dist/src/main.js`); `npm run start:prod` = `node dist/main.js`.
7. `backend/dist/` už není v gitu (smaže se při checkoutu – je to jen build výstup, `npm run build` ho vytvoří znovu).

## 6. Co jsem záměrně NEudělal a proč
- **#22 kategorie MUSIC/TECH** – vyžaduje migraci enumu, změny mapování a dat; vlastník má novější verzi s 19 migracemi, riziko konfliktu. Mapování Hudba/Technologie → OTHER zůstává ztrátové.
- **#24 a11y** (Accordion, progressbar, mobilní menu) – mimo zadaný rozsah; udělal jsem jen `aria-label` u tlačítek „👁“.
- **Untrack `dev.db` / `uploads/` z gitu** – zakázáno (smazalo by lokální data při checkoutu); jen jsou přidané do `.gitignore`. Pro skutečné odstranění z historie (H-7) je potřeba `git rm --cached` + případně `git filter-repo` – rozhodnutí vlastníka.
- **httpOnly cookie místo localStorage, refresh tokeny, CSRF** – větší refaktor (kap. 4 auditu).
- **Odstranění `@@unique([firstName,lastName,birthDate])` (M-2)** – mění datový model a chování deduplikace; ponecháno.
- **Stránkování, select bez `story` (M-11)**, **Prisma exception filter (M-8)** globálně, **audit log admin akcí**, **multipart upload (L-13)**, **CSP na FE** (riziko rozbití Next inline skriptů) – mimo quick-win rozsah.
- **Prisma 7** (zbývající high advisories v `effect`/`deepmerge-ts` přes Prisma CLI) – breaking upgrade.
- **Galerie profilu** je dál jen v localStorage (L-12) – jen jsem z ní vyřadil SVG.
- Sloupec `ownerKey` se dál plní (kvůli kompatibilitě s novější verzí), jen se nevrací.

## 7. Poznámky k merge do novější lokální verze vlastníka
(novější verze má wallet, guardians, partnerships, posts, throttler, `middleware.ts`, 19 migrací)
- **Migrace:** moje migrace má timestamp `20261212030749`, tj. seřadí se za všechny vaše. Pokud už máte vlastní migraci s `expiresAt` na `UserSession` nebo s indexem `Campaign_ownerId_idx`, **mou migraci nepřebírejte** a jen do schématu doplňte chybějící části (`expiresAt`, `@@index([userId])`, `@@index([ownerId])`, `@@index([status, createdAt])`). Jinak po merge spusťte `npx prisma migrate dev --create-only` nad **kopií** DB a zkontrolujte, že Prisma nehlásí drift. Migrace záměrně nekopíruje staré sessions – pokud chcete zachovat přihlášení, nepoužívejte ji.
- **Throttler:** pokud už máte `ThrottlerModule`, nepřebírejte můj `app.module.ts`, jen převezměte `@Throttle()` na `login`/`register`/`upload-image` (a případně nové endpointy wallet/posts).
- **middleware.ts (FE):** nekonfliktní; FE změny jsou v `src/lib/api.ts` (nová signatura `ApiResult` u mutací – call-sites ve vašich nových stránkách wallet/posts/partnerships musí přejít na `result.ok`/`result.error`) a v jednotlivých stránkách.
- **Hashování hesel / sessions:** soubory `src/auth/password.ts`, části `auth.service.ts` (`login`, `register`, `updateProfile`, `createSession`, `getUserFromAuthHeader`, `logout`). Pokud guardians mají vlastní účty/hesla, použijte stejné `hashPassword`/`verifyPassword`.
- **Viditelnost:** `PUBLIC_CAMPAIGN_STATUSES` v `src/common/campaign-status.ts` – použijte ho i pro posts/partnerships/wallet výpisy navázané na kampaň. Zkontrolujte, že wallet/donace **nepoužívají** klientský `currentAmount` (je odstraněn z DTO; měnit ho má jen ledger v transakci).
- **Validace:** globální `ValidationPipe({ whitelist: true })` zahodí pole, která nejsou v DTO třídách – vaše nové DTO (wallet, guardian, partner, post) musí být **třídy s class-validator dekorátory**, jinak se jejich body zahodí/neověří. Interface DTO se nevalidují (body projde beze změny jen pokud metatyp není třída).
- **Upload:** `src/common/image-type.ts`, `image-url.ts`, `upload-dir.ts` jsou samostatné; pokud máte upload pro posts/partnery, použijte je.
- **CORS/helmet/env:** `src/main.ts` + `src/load-env.ts`; při konfliktu převezměte helmet (s CORP `cross-origin`), `ValidationPipe`, `CORS_ORIGINS` a `setHeaders` pro `/uploads`.
- **Seed:** pokud váš seed vytváří wallet/guardian data, zachovejte princip „nic nemazat, admin jen z env“.
- Pořadí merge: nejdřív backend commity (`ddc612e` → `8c6abbc`), pak FE; testy (`npm test`) a `npm run build` na obou stranách.
