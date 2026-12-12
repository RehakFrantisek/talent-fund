# Technický audit – talent-fund (snapshot 2026-03-23)

Repozitář: `/home/user/talent-fund` (2 commity: `2571bc8 Initial commit`, `1f3ff15 Update README.md`, 148 trackovaných souborů).
Audit proběhl 2026-12-12. Trackované soubory jsem neměnil (`git status` je po auditu čistý). Build backendu a běh API proběhly v kopii repa
`/tmp/claude-0/s/335557880313/scratchpad/auditcopy`. Nálezy jsem ověřil čtením kódu a velkou část i živými požadavky (curl) na běžící backend nad čerstvě zmigrovanou SQLite DB.

---

## 1. Přehled

### 1.1 Struktura

```
README.md                      – monorepo quick start (cz)
backend/                       – NestJS 11 + Prisma 6 + SQLite
  src/main.ts                  – bootstrap, CORS, body limit 8 MB, static /uploads
  src/app.module.ts            – 1 modul: CampaignsController/Service, AuthController/Service, PrismaService
  src/auth/*                   – registrace, login, session tokeny, profily, admin správa uživatelů
  src/campaigns/*              – CRUD kampaní, upload obrázků, submit ke schválení, 2 spec soubory
  src/campaigns.controller.ts  – MRTVÝ duplikát (in-memory mock), není v AppModule
  src/campaigns.service.ts     – MRTVÝ duplikát (in-memory mock)
  src/types/express.d.ts       – ruční shim typů pro `express` (chybí @types/express)
  prisma/schema.prisma, 8 migrací, seed.ts
  prisma/dev.db (2,6 MB, COMMITNUTÁ), prisma/prisma/dev.db (80 kB, COMMITNUTÁ, zbloudilá)
  dist/ (COMMITNUTÝ, zastaralý build), uploads/ (COMMITNUTO 8 PNG, 13 MB)
frontend/talent-web-app/       – Next.js 16.1.1 App Router, React 19.2.3, Tailwind 4
  app/…                        – 16 rout, VŠECHNY stránky kromě /faq jsou "use client"
  src/components/*             – 13 UI komponent (HorizontalSlider nepoužitý)
  src/lib/api.ts               – fetch wrapper, token v localStorage, mapování kategorií
  src/lib/store.ts, mockData.ts – „dary“ pouze v localStorage (mock)
  src/lib/profilePreferences.ts – galerie profilu pouze v localStorage
  src/lib/siteSettings.ts      – nepoužitý kód
```

### 1.2 Stack a verze (podle lockfile / `npm ls`)

| Vrstva | Technologie | Verze |
|---|---|---|
| Runtime | Node.js | v22.23.5 (v auditním prostředí), npm 10.9.9 |
| Backend | @nestjs/common/core/platform-express | 11.1.14 (express 5.2.1, multer 2.0.2 jako tranzitivní závislost, nepoužitý) |
| ORM | prisma / @prisma/client | 6.19.2, provider `sqlite` |
| Testy BE | jest 29.7 + ts-jest 29, supertest 7 (nainstalovaný, ale nepoužitý) |
| Frontend | next 16.1.1 (Turbopack), react / react-dom 19.2.3, tailwindcss 4, eslint 9 + eslint-config-next 16.1.1 |
| TS | typescript 5.x, `strict: true` na BE i FE |

Chybí: `@nestjs/config`, `class-validator`/`class-transformer`, `@nestjs/throttler`, `helmet`, bcrypt/argon2, `@types/express`, Docker, CI.

### 1.3 Stav build / test / lint (přesné výsledky)

| Příkaz | Výsledek |
|---|---|
| `backend: npm ci` | OK. Hlásí 55 zranitelností (2 low, 32 moderate, 18 high, 3 critical) |
| `backend: npm audit --omit=dev` | **14 zranitelností (3 moderate, 10 high, 1 critical)**: critical `proxy-addr` (GHSA-jqcg-44mw-7w3h), high `@nestjs/core <=11.1.17` (GHSA-36xv-jgw5-4q75), `body-parser 2.0.0–2.3.0` (DoS), `defu`, `effect`, `deepmerge-ts`; většina se opraví přes `npm audit fix` |
| `backend: npx prisma generate` | OK |
| `backend: npx tsc -p tsconfig.build.json --noEmit` | OK (exit 0). Pozor: kvůli `incremental` přepíše trackovaný `dist/tsconfig.build.tsbuildinfo`. Vrátil jsem ho přes `git checkout` |
| `backend: npm run build` (v kopii) | **OK** (exit 0). Výstup je v `dist/src/main.js`, ne v `dist/main.js`, protože build zahrnuje i `prisma/seed.ts` a `jest.config.ts` |
| `backend: npx jest` | **FAIL – 1 ze 4 testů.** `campaigns.service.spec.ts:39` čeká `include: { images }`, služba ale vrací `include: { images, rewards }`. Výsledek: `Tests: 1 failed, 3 passed, 4 total` |
| `backend: prisma migrate deploy` + `migrate diff` (kopie) | 8 migrací se aplikovalo, **„No difference detected“**, takže migrace odpovídají schématu |
| Commitnutý `dist/` vs. čerstvý build | liší se `campaigns.controller.d.ts`, `campaigns.service.d.ts` a `tsbuildinfo`, tj. commitnutý dist je **zastaralý** |
| `frontend: npm ci` | OK. Hlásí 17 zranitelností (1 low, 3 moderate, 11 high, 2 critical) |
| `frontend: npm audit --omit=dev` | **6 zranitelností (1 moderate, 4 high, 1 critical)**: critical `next 9.3.4-canary.0 – 16.4.4`, high `nanoid`, `postcss` (uvnitř next), sharp/libvips CVE |
| `frontend: npm run lint` | **OK** (exit 0, bez výstupu) |
| `frontend: npx tsc --noEmit` | **FAIL**: `app/register/page.tsx(53,17): error TS2322: Type 'boolean \| ""' is not assignable to type 'boolean \| undefined'.` |
| `frontend: npm run build` | **FAIL** se stejnou chybou (`Next.js build worker exited with code: 1`). Produkční build frontendu tedy v tomto snapshotu nejde sestavit |
| `frontend: build s 1řádkovou opravou` (v kopii) | **OK**. Stačí `const passwordMismatch = Boolean(confirmPassword) && password !== confirmPassword;`. Výsledek: 16 rout, z toho 3 dynamické (`/projekty/[id]`, `/talenty/[id]`, `/muj/projekty/[id]/edit`) |

---

## 2. Inventář funkcí

### 2.1 Backend endpointy

Žádné Nest guardy (`@UseGuards`) neexistují. Každý handler si sám volá `authService.getUserFromAuthHeader(authorization)`. V tabulce je u každého endpointu skutečné chování.

| Metoda | Cesta | Autentizace / autorizace | Soubor |
|---|---|---|---|
| POST | `/auth/register` | veřejné; vrací `{token, user}` | `auth.controller.ts:10` |
| POST | `/auth/login` | veřejné; porovnání hesla v plaintextu | `auth.controller.ts:15` |
| GET | `/auth/profiles` | veřejné; vrací **všechny** uživatele s rolí USER + jejich APPROVED kampaně | `auth.controller.ts:20` |
| GET | `/auth/profiles/:id` | veřejné | `auth.controller.ts:25` |
| GET | `/auth/me` | Bearer token | `auth.controller.ts:32` |
| PATCH | `/auth/me` | Bearer; `role` se zahodí (`role: undefined`), ověřeno | `auth.controller.ts:39` |
| GET | `/auth/admin/users` | Bearer + ADMIN | `auth.controller.ts:46` |
| PATCH | `/auth/admin/users/:id` | Bearer + ADMIN; může měnit i heslo a roli | `auth.controller.ts:54` |
| GET | `/campaigns/goal-bounds` | volitelně Bearer, filtr viditelnosti (s chybou, viz C-3) | `campaigns.controller.ts:31` |
| GET | `/campaigns` | volitelně Bearer, filtr viditelnosti (s chybou, viz C-3) | `campaigns.controller.ts:37` |
| GET | `/campaigns/:id` | volitelně Bearer, filtr viditelnosti (s chybou, viz C-3) | `campaigns.controller.ts:43` |
| POST | `/campaigns/upload-image` | Bearer (libovolný uživatel); base64 JSON, max 5 MB | `campaigns.controller.ts:51` |
| POST | `/campaigns` | Bearer; owner = requester | `campaigns.controller.ts:70` |
| PATCH | `/campaigns/:id` | Bearer; vlastník nebo ADMIN (`service.ts:195`); `status` smí měnit jen ADMIN | `campaigns.controller.ts:77` |
| POST | `/campaigns/:id/submit` | Bearer; vlastník nebo ADMIN; nastaví PENDING_REVIEW z **jakéhokoli** stavu | `campaigns.controller.ts:88` |
| GET | `/uploads/*` | statické soubory (`useStaticAssets`) | `main.ts:28` |

Chybí: logout / revokace session, mazání kampaně (stav DELETED nastavuje jen admin), dary a platby (žádný model), změna hesla s ověřením starého, reset hesla, ověření e-mailu (e-mail se vůbec nesbírá), health check.

### 2.2 Frontend stránky (App Router)

| Route | Typ | Funkce |
|---|---|---|
| `/` | client | hero, doporučené talenty a projekty. Při chybě backendu ukazuje **fiktivní** fallback data |
| `/projekty` | client | seznam a filtr projektů (kategorie, řazení, range cíle), `daysLeft={45}` je natvrdo |
| `/projekty/[id]` | client | detail, odměny, „Podpora“ z localStorage mocku, tlačítko Podpořit je disabled |
| `/talenty`, `/talenty/[id]` | client | veřejné profily. Galerie se čte z localStorage **prohlížeče návštěvníka** |
| `/login`, `/register` | client | login (zobrazuje „Test: admin/admin nebo user/user“), registrace |
| `/muj`, `/muj/projekty` | client | vlastní profil a kampaně, odeslání ke schválení |
| `/muj/projekty/novy`, `/muj/projekty/[id]/edit` | client | formulář kampaně, upload obrázků, odměny |
| `/profil` | client | editace profilu, avatar jako data URL (ukládá se do DB), galerie v localStorage |
| `/admin/projekty`, `/admin/uzivatele` | client | moderace stavů a editace uživatelů. Ochrana je jen na klientu, data chrání backend |
| `/faq` | server | statické FAQ. Tvrdí „všechny platby jsou zabezpečené“, přestože platby neexistují |

### 2.3 Datový model (Prisma, `backend/prisma/schema.prisma`)

- `User`: id (uuid), firstName, lastName, birthDate, username @unique, **password (plaintext String)**, role USER|ADMIN, profileImageUrl, category, bio, achievements, createdAt. `@@unique([firstName, lastName, birthDate])`.
- `UserSession`: id, userId, token @unique (UUID v4 v plaintextu), createdAt. **Bez expirace.**
- `Campaign`: id, title, shortDesc, story, category (SPORT|SCIENCE|ART|OTHER), goalAmount Int, currentAmount Int, status (DRAFT|PENDING_REVIEW|CHANGES_REQUESTED|APPROVED|REJECTED|COMPLETED|DELETED), coverImageUrl, ownerKey (legacy, default „local-dev“, plní se username), ownerId? → User (ON DELETE SET NULL), timestamps. **Bez indexu na ownerId** (migrace `20260315163614` ho dropla).
- `CampaignImage` (url, sortOrder, cascade), `CampaignReward` (title, description, amount Int, imageUrl, sortOrder, cascade).
- Chybí: Donation/Payment/Transaction, Payout, Guardian/LegalRepresentative, AuditLog, ModerationComment, Currency, Wallet, Partner.

### 2.4 Co z diplomové práce (pozdější verze) v tomto snapshotu chybí

| Funkce z DP | Stav ve snapshotu |
|---|---|
| 19 migrací | jen **8** migrací (init → owner_key → images → users/auth → profile → rewards → reward_image → drop index) |
| Docker Compose | **chybí** (žádný Dockerfile ani compose, DB je SQLite) |
| Moderační workflow | jen primitivní varianta: enum stavů + admin select. Chybí přechody, komentáře moderátora, audit a re-review po editaci |
| Zákonný zástupce / guardian pro nezletilé | **chybí úplně**, žádná kontrola věku |
| Virtuální peněženka (wallet) | **chybí**. `currentAmount` je jen číslo, které edituje vlastník |
| Partnerský modul | **chybí** |
| PDF potvrzení o daru | **chybí** (dary neexistují vůbec, jen localStorage mock) |
| Rate limiting (@nestjs/throttler) | **chybí** |
| Next `middleware.ts` | **chybí** (ochrana rout je jen na klientu) |

---

## 3. Nálezy podle závažnosti

Legenda: **C** = CRITICAL, **H** = HIGH, **M** = MEDIUM, **L** = LOW. „Ověřeno“ znamená, že nález jsem reprodukoval proti běžící instanci.

### CRITICAL

**C-1 Hesla v plaintextu**
- Místo: `backend/src/auth/auth.service.ts:156` (register ukládá `password: payload.password`), `:167` (login `user.password !== payload.password`), `:198` (update), `prisma/seed.ts:50,61`.
- Popis: hesla se ukládají i porovnávají jako čistý text. Porovnání navíc není constant-time.
- Dopad: při úniku DB (která je navíc commitnutá v repu) jsou všechna hesla okamžitě známá. U platformy pro nezletilé jde o vážné porušení GDPR čl. 32.
- Oprava: přidat `argon2` (nebo `bcryptjs`), ukládat hash a při loginu přehashovat legacy plaintext:
  ```ts
  import * as argon2 from 'argon2';
  const hash = await argon2.hash(password);               // register / update
  const ok = user.password.startsWith('$argon2')
    ? await argon2.verify(user.password, payload.password)
    : user.password === payload.password;                 // legacy -> rehash
  if (ok && !user.password.startsWith('$argon2')) await this.prisma.user.update({ where:{id:user.id}, data:{ password: await argon2.hash(payload.password) } });
  ```

**C-2 Výchozí účty admin/admin a user/user se vytvářejí a RESETUJÍ při každém startu**
- Místo: `auth.service.ts:47-77` (`onModuleInit → ensureDefaultUsers`). Řádek 73 přepíše heslo a roli zpět na `admin`/ADMIN, pokud se liší. Login stránka `frontend/talent-web-app/app/login/page.tsx:19` přihlašovací údaje veřejně zobrazuje.
- Ověřeno: `POST /auth/login {"username":"admin","password":"admin"}` vrací token s rolí ADMIN.
- Dopad: kdokoli získá admin přístup k jakémukoli nasazení. Změna hesla admina se navíc po restartu vrátí zpět.
- Oprava: smazat `ensureDefaultUsers`, admina zakládat jen seedem nebo CLI s heslem z env (`ADMIN_INITIAL_PASSWORD`) a nikdy ho nepřepisovat. Odstranit text „Test: admin/admin…“ z login stránky.

**C-3 Anonymní uživatel vidí VŠECHNY kampaně včetně DRAFT, REJECTED a DELETED (chyba ve visibility filtru)**
- Místo: `backend/src/campaigns/campaigns.service.ts:43`:
  ```ts
  const visibility = requester ? { OR: [{ status: APPROVED }, { ownerId: requester.id }] } : {};
  ```
  Pro `requester === null` je filtr prázdný. Přihlášený uživatel má tedy přísnější filtr než anonym.
- Ověřeno: anonymní `GET /campaigns` vrátil `('Fake campaign', 'DRAFT', 'kid', 5000000)`. `GET /campaigns/:id` u draftu vrátil 200. Totéž platí pro `goal-bounds`.
- Dopad: únik nepublikovaných a zamítnutých projektů nezletilých, obejití moderace, únik `ownerKey` (= login).
- Oprava:
  ```ts
  const publicStatuses = [CampaignStatus.APPROVED, CampaignStatus.COMPLETED];
  const visibility: Prisma.CampaignWhereInput = requester
    ? { OR: [{ status: { in: publicStatuses } }, { ownerId: requester.id }] }
    : { status: { in: publicStatuses } };
  ```
  Přidat test pro anonymní přístup.

**C-4 Vlastník si může libovolně nastavit vybranou částku (`currentAmount`)**
- Místo: `campaigns.service.ts:181` (create: `currentAmount: validated.currentAmount ?? 0`), `:206` (update), DTO `campaign.dto.ts:36,50`.
- Ověřeno: create s `currentAmount: 999999`, následně `PATCH {"currentAmount":5000000}`. Obojí prošlo.
- Dopad: falšování finančních údajů, které se veřejně zobrazují (progress bar, „Úspěšné projekty“ na homepage podle `currentAmount >= goalAmount`, „Celkem vybráno“). Klame to dárce (spotřebitelské právo, podvod).
- Oprava: odstranit `currentAmount` z Create/Update DTO i ze service. Částku má měnit pouze ledger darů a agregace v transakci.

**C-5 Frontend nejde sestavit (produkční build selhává)**
- Místo: `frontend/talent-web-app/app/register/page.tsx:21` + `:53`. `passwordMismatch` má typ `"" | boolean`.
- Dopad: `next build` končí exit 1, takže se nedá nasadit.
- Oprava (ověřena v kopii, build pak projde): `const passwordMismatch = Boolean(confirmPassword) && password !== confirmPassword;`

### HIGH

**H-1 Session tokeny: bez expirace, bez logoutu na serveru, uložené v plaintextu, token v localStorage**
- Místo: `auth.service.ts:194-208`, schema `UserSession`, FE `src/lib/api.ts:68-78` (localStorage `talent-fund-token`), `logoutUser()` (`api.ts:160`) jen maže localStorage.
- Dopad: ukradený token (XSS, sdílený počítač, logy) platí navždy. Změna hesla nezneplatní existující sessions. Tokeny jsou v DB čitelné.
- Oprava (krátkodobě): přidat `expiresAt` (např. 7 dní) a `POST /auth/logout`, který session smaže. Při změně hesla smazat všechny sessions uživatele. Do DB ukládat `sha256(token)`. Dlouhodobě: httpOnly Secure SameSite=Lax cookie + refresh token rotation (viz kap. 4).

**H-2 Chybí jakýkoli rate limiting**
- Místo: `main.ts`, `app.module.ts`.
- Ověřeno: 30 neúspěšných loginů za sebou, všechny 401, žádné zpomalení ani lockout.
- Dopad: brute force hesel (v kombinaci s C-1, C-2 a absencí politiky hesel), spam registrací a uploadů (13 MB disku za pár requestů).
- Oprava: `@nestjs/throttler`, globálně 100 req/min, `@Throttle({ default: { limit: 5, ttl: 60_000 } })` na `login`, `register` a `upload-image`.

**H-3 Upload: povolené SVG = stored XSS na originu API, bez kontroly obsahu**
- Místo: `campaigns.controller.ts:22` (`.svg` v allowlistu), `:57-66`, `main.ts:28`.
- Ověřeno: upload `a.svg` s `<script>` se servíruje jako `Content-Type: image/svg+xml` bez CSP a bez `X-Content-Type-Options`. HTML uložené jako `.png` se uloží bez problému (kontroluje se jen přípona).
- Dopad: otevření `/uploads/x.svg` spustí JS na originu backendu. Při nasazení pod společným originem (reverse proxy `/api`, `/uploads`) to znamená krádež tokenu z localStorage. Uploady se navíc nepřiřazují k uživateli, nemají kvótu a nic neuklízí osiřelé soubory.
- Oprava: odstranit `.svg` (BE i FE). Ověřit magic bytes (`file-type` nebo ruční signatury PNG/JPEG/WEBP/GIF), jméno souboru přes `randomUUID()`. Statické soubory servírovat s hlavičkami `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` a `Content-Disposition: inline`. Dlouhodobě S3/R2 na samostatné doméně a re-encode obrázků (sharp).

**H-4 Žádná validační vrstva (ValidationPipe), DTO jsou jen TS interface. Neplatný vstup vrací 500**
- Místo: všechny `dto/*.ts` (interfaces), `main.ts` (bez `useGlobalPipes`).
- Ověřeno: `GET /campaigns?status=FOO` → 500, `?minGoal=abc` → 500 (NaN do Prisma), `PATCH /auth/me {"firstName":123}` → 500 (TypeError `.trim`), admin `PATCH status "BOGUS"` → 500, login `{"username":{"contains":"a"}}` → 500.
- Dopad: DoS a šum v logech, nepředvídatelné chování, chybí whitelisting polí. Masové přiřazení zatím brání jen ruční výběr polí v service.
- Oprava: `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))` + class-validator DTO (`@IsEnum(CampaignStatus)`, `@IsInt() @Min()`, `@IsDateString()`…). Quick-win varianta: ruční validace enumů a čísel v `buildWhere`/`update` s `BadRequestException`.

**H-5 Obejití moderace: vlastník edituje už schválenou kampaň a `submit` funguje z jakéhokoli stavu**
- Místo: `campaigns.service.ts:192-218`.
- Ověřeno: admin nastaví APPROVED. Vlastník pak změní title a `goalAmount` na 100 000 000 a status **zůstane APPROVED**. `POST /submit` z APPROVED vrátí PENDING_REVIEW (kampaň tím zmizí z veřejného výpisu).
- Dopad: po schválení lze do kampaně podvrhnout libovolný obsah (text, obrázky, cíl) bez další kontroly. U nezletilých to znamená riziko nevhodného obsahu a podvodu.
- Oprava: definovat přechody stavů. Editace obsahu kampaně ve stavu APPROVED buď vrátí stav na PENDING_REVIEW, nebo se zakáže (povolit jen „aktuality“). `submit` povolit jen z `DRAFT | CHANGES_REQUESTED | REJECTED`. Admin přechody zapisovat do audit logu.

**H-6 Nezletilí: žádné ověření věku ani souhlas zákonného zástupce, veřejný výpis všech uživatelů**
- Místo: `auth.service.ts:79-85` (`toUtcDateOnly` přijme i `2030-13-45`, protože `Date.UTC` přeteče. Ověřeno: registrace s tímto datem prošla), `:140-160` (žádná kontrola věku), `:232-243` (`/auth/profiles` vrací **každého** uživatele s rolí USER se jménem a příjmením, i bez kampaně a bez opt-in).
- Dopad: GDPR čl. 8 (v ČR souhlas od 15 let, zák. 110/2019 Sb.), svéprávnost nezletilých u finančních závazků (OZ §31). Hrozí zveřejnění identity dětí bez souhlasu.
- Oprava: striktní validace data (round-trip kontrola), odmítnout budoucí data, spočítat věk a do schválení zástupcem uložit `isMinor` + `guardianConsentStatus`. Veřejně vypisovat jen uživatele s alespoň jednou APPROVED kampaní a s opt-in `isPublic`. Zvážit zobrazení jen křestního jména + iniciály.

**H-7 Commitnutá DB s přihlašovacími údaji, reziduální data, dist a uploady**
- Místo: `backend/prisma/dev.db` (obsahuje `admin/admin`, `user/user` v plaintextu. 626 ze 645 stránek je na freelistu, takže obsahují zbytky smazaných dat a ve stringách je nalezitelná i `data:image` URL), `backend/prisma/prisma/dev.db` (zbloudilá kopie, vznikne při `DATABASE_URL="file:./prisma/dev.db"`, protože Prisma bere cestu relativně k `schema.prisma`), `backend/dist/` (zastaralý), `backend/uploads/` (8 PNG, 13 MB, pravděpodobně reálné fotky).
- Dopad: únik dat a hesel do historie gitu (smazání v novém commitu nestačí). Zastaralý dist mate. README návod (`prisma migrate dev`, `seed`) přepisuje commitnutou DB.
- Oprava: `git rm --cached -r backend/dist backend/uploads backend/prisma/*.db backend/prisma/prisma`, doplnit `.gitignore` (`dist/`, `uploads/`, `*.db`, `*.db-journal`) a přidat `backend/.env.example` (`DATABASE_URL="file:./dev.db"`). Pokud jsou v uploads reálné fotky dětí, zvážit přepsání historie (git filter-repo).

**H-8 Zranitelné závislosti (production)**
- Next 16.1.1 (critical advisory platí pro rozsah do 16.4.4), @nestjs/core 11.1.14 (high), body-parser, proxy-addr (critical).
- Oprava: `npm audit fix` na BE (non-breaking), na FE `npm i next@latest eslint-config-next@latest` (16.x patch) a znovu spustit build.

### MEDIUM

**M-1 Únik loginu (username) přes `ownerKey`**
- Místo: `campaigns.service.ts:182` (`ownerKey: requester.username`), všechny campaign odpovědi vrací celý model. FE ho zobrazuje: `app/page.tsx:73` („Talent: {ownerKey}“), `app/projekty/page.tsx:79` (`formatTalentName(ownerKey)`).
- Dopad: veřejně známé loginy usnadňují brute force (H-2). Filtr `?ownerKey=` je nadbytečné legacy API.
- Oprava: přestat `ownerKey` plnit a vracet (`select`/`omit` v Prisma 6: `omit: { ownerKey: true }`). Místo něj vracet `owner: { select: { id, firstName } }` a FE přepnout na `owner.firstName`. Sloupec později dropnout.

**M-2 Enumerace identity (jméno + příjmení + datum narození)**
- Místo: `auth.service.ts:152-153`, `:212-215`, unique index v schématu.
- Ověřeno: druhá registrace se stejnými údaji vrací „Uživatel se stejným jménem a datem narození už existuje.“
- Dopad: lze ověřit, zda je konkrétní dítě (jméno + datum narození) na platformě registrované. Unikátní index navíc blokuje legitimní jmenovce narozené ve stejný den.
- Oprava: odstranit `@@unique([firstName,lastName,birthDate])` a deduplikaci řešit e-mailem nebo KYC. Chybové hlášky sjednotit.

**M-3 URL obrázků bez omezení původu**
- Místo: `campaigns.service.ts:70-85` (`!extension` → povoleno, tedy jakákoli URL bez přípony, např. `javascript:alert(1)` nebo `https://tracker/x`), `:97-107` (reward image), `auth.service.ts:200` (`profileImageUrl` libovolný string).
- Ověřeno: `imageUrls: ["javascript:alert(1)"]` se uloží. React a `toAbsoluteImageUrl` ho zneškodní (prefixuje API_URL), takže přímé XSS nevzniká. Externí URL ale umožní tracking pixely, hotlink nevhodného obsahu mimo moderaci a SSRF, pokud se později zapne image optimizer.
- Oprava: povolit jen `^/uploads/[A-Za-z0-9._-]+\.(png|jpe?g|webp|gif)$` (případně `/placeholders/`).

**M-4 Avatar se ukládá jako data URL v DB a vrací se ve všech výpisech**
- Místo: `frontend/.../app/profil/page.tsx:71-80` (FileReader → data URL bez kontroly typu a velikosti) → `PATCH /auth/me profileImageUrl`. `GET /auth/profiles` pak vrací všechny avatary inline.
- Dopad: request až 8 MB na uživatele, výpis talentů může mít desítky MB, roste DB. Typ souboru se nekontroluje (`accept="image/*"` jen v UI).
- Oprava: avatar posílat přes `uploadCampaignImage` (resp. obecný upload) a ukládat jen URL. Backend má `profileImageUrl` validovat stejně jako M-3.

**M-5 Klamavá a fiktivní data na FE**
- `app/profil/page.tsx:211` `Math.max(8, campaigns.length * 10)` „Počet podporovatelů“, `app/talenty/[id]/page.tsx:39` `Math.max(12, …*14)`, `app/projekty/page.tsx:84` `daysLeft={45}`, `app/page.tsx:19-31` a `app/projekty/page.tsx:9-27` fallback projekty s vymyšlenými částkami při výpadku backendu, `app/projekty/[id]/page.tsx:51` mock dary z localStorage (`store.ts`), `app/faq/page.tsx:5` tvrzení „všechny platby jsou zabezpečené“.
- Dopad: u finanční platformy jde o nekalou obchodní praktiku (klamání spotřebitele). „Celkem vybráno“ na `/profil` sčítá i DRAFT kampaně.
- Oprava: odstranit fabrikované hodnoty, zobrazit „—“ nebo skrýt. Fallback nahradit chybovým stavem. Upravit FAQ.

**M-6 Ztrátové mapování kategorií FE↔BE**
- Místo: `src/lib/api.ts:53-66`. „Hudba“ i „Technologie“ se mapují na `OTHER` a `OTHER` se zpět čte jako „Technologie“.
- Dopad: kampaň uložená jako Hudba se po načtení a uložení v editaci změní na Technologie. Filtr „Hudba“ na `/projekty` (`visibleProjects`, `projekty/page.tsx:52`) nikdy nic nenajde. Admin stránka to obchází hackem (`admin/projekty/page.tsx:68`).
- Oprava: rozšířit enum `Category` o `MUSIC` a `TECH` (migrace) a mapování udělat 1:1. Kategorii i řazení posílat jako kódy, ne české texty.

**M-7 Polykání chyb na FE (`tryFetch`) a nesoulad validací FE/BE**
- Místo: `src/lib/api.ts:126-144` vrací `null` pro jakoukoli chybu, takže uživatel vidí obecné „Backend není dostupný“ nebo „nejspíš nejste přihlášeni“. FE `campaignValidation.ts:6` má `story.min: 1`, BE `campaign.dto.ts:6` má `story.min: 50`. FE povoluje reward `amount` 0 (`min={0}`), BE vyžaduje ≥ 1.
- Dopad: příběh kratší než 50 znaků projde FE validací, BE ho zamítne 400 a uživatel dostane zavádějící hlášku.
- Oprava: `tryFetch` má vracet `{ ok, data, error: body.message }` a stránky mají zobrazit `error`. Validační limity sdílet (jeden zdroj, např. `packages/shared` nebo endpoint `/config/validation`).

**M-8 Chybí transakce a ošetření Prisma chyb (race conditions)**
- Místo: `auth.service.ts:149-157` a `:191-217` (check-then-insert u username a identity), `admin/projekty/page.tsx:91-94` (sekvenční PATCHe bez atomicity), obecně chybí exception filter pro `P2002`/`P2025`.
- Dopad: souběžná registrace stejného username skončí 500 místo 400. U budoucích darů by čtení a zápis `currentAmount` bez transakce vedly ke ztrátě aktualizací.
- Oprava: globální `PrismaClientExceptionFilter` (P2002 → 409, P2025 → 404). Při zavedení darů používat `prisma.$transaction` + `increment` + idempotency key. Nested write v `update` (deleteMany+create pro images a rewards) je v Prisma atomický, ten je v pořádku.

**M-9 Konfigurace: CORS a hosty natvrdo, žádná env vrstva**
- Místo: `main.ts:16-21` (včetně privátní IP `192.168.0.63`), `next.config.ts` (`remotePatterns` jen localhost:3001), `api.ts:5` default `http://localhost:3001`. Chybí `.env.example` a `@nestjs/config`.
- Ověřeno: Nest sám `.env` nenačítá, `node dist/src/main.js` bez exportovaného `DATABASE_URL` spadne s P1012.
- Oprava: `CORS_ORIGINS` z env (split čárkou), `ConfigModule.forRoot({ validate })`, `.env.example` pro BE i FE (`NEXT_PUBLIC_API_URL`).

**M-10 Chybí bezpečnostní hlavičky**
- `X-Powered-By: Express`, žádná CSP, HSTS ani `nosniff` (ověřeno na `/uploads`). FE nemá `headers()` v `next.config.ts`.
- Oprava: `app.use(helmet())` + `app.disable('x-powered-by')`. V Next `headers()` nastavit CSP, `frame-ancestors 'none'` a `Referrer-Policy`.

**M-11 Výkon: bez stránkování a s nadbytečnými daty**
- `findAll` vrací všechny kampaně včetně `story`, obrázků a odměn. `getPublicProfiles` vrací všechny uživatele i s kampaněmi (+ data URL avatary). Chybí index `Campaign.ownerId` (dropnut v `20260315163614`). `next/image` je všude s `unoptimized`.
- Oprava: `take`/`cursor` stránkování, v listu `select` bez `story`, migrace `@@index([ownerId])` a `@@index([status, createdAt])`, zapnout optimalizaci obrázků po přesunu na CDN.

**M-12 Admin operace bez ochran**
- `auth.service.ts:228` – admin může sebrat roli poslednímu adminovi (i sobě), měnit hesla ostatním bez auditu, `role` se nevaliduje (500). Admin smí vytvářet kampaně přes API (FE to blokuje jen v UI).
- Oprava: zakázat degradaci posledního admina, přidat audit log a validovat enum.

### LOW

- **L-1 Duplicitní mrtvé soubory** `backend/src/campaigns.controller.ts`, `backend/src/campaigns.service.ts` (in-memory mock, se stejnou `@Controller('campaigns')` cestou). Nejsou v AppModule, ale kompilují se do `dist`. Smazat.
- **L-2 Nefunkční testy a nízké pokrytí:** 4 testy, 1 padá. Chybí testy auth, viditelnosti, ownership a workflow. `supertest` je nainstalovaný a nepoužitý. FE nemá žádné testy. Chybí CI.
- **L-3 Nekonzistentní hesla:** register neořezává heslo, `updateProfile` ano (`auth.service.ts:196`). Heslo `" abc "` se po změně uloží jako `"abc"`. Chybí minimální délka hesla (registrace s heslem „x“ prošla).
- **L-4 `src/types/express.d.ts`** ručně přepisuje typy modulu `express` (`json(): unknown`). Doporučení: nainstalovat `@types/express` a shim smazat.
- **L-5 Build výstup** jde do `dist/src/main.js` (rootDir zahrnuje `prisma/seed.ts` a `jest.config.ts`). Doporučení: `tsconfig.build.json` → `"include": ["src"]`. Skripty `start` spouštějí `prisma migrate deploy`; v produkci to patří do samostatného release kroku.
- **L-6 SSR a SEO:** všechny stránky jsou `"use client"` a data se fetchují až v prohlížeči. Chybí `generateMetadata` u `/projekty/[id]` a `/talenty/[id]` (sdílení na sociálních sítích bez OG tagů), `sitemap.ts`, `robots.ts` a OG obrázky. `ProjectCard`/`TalentCard` jsou `<article role="link" onClick>` místo `<Link>`, takže nefunguje otevření do nové záložky a crawler odkazy nenajde.
- **L-7 UX chybových a načítacích stavů:** `/projekty/[id]` a `/talenty/[id]` při načítání bliknou „Projekt nebyl nalezen.“ (chybí loading). Chybí `error.tsx`, `loading.tsx` a `not-found.tsx`. Edit a create zobrazují náhled obrázku odměny přes `<img src={reward.imageUrl}>` (`edit/page.tsx:206`, `novy/page.tsx:159`). Relativní `/uploads/...` se resolvuje proti FE originu, takže náhled je rozbitý (chybí `toAbsoluteImageUrl`).
- **L-8 Přístupnost:** Navbar skrývá navigaci pod `md` a nemá hamburger, takže mobilní uživatel nemá menu (`Navbar.tsx:42`). `Accordion` nemá `aria-expanded`/`aria-controls`. Tlačítko „👁“ v registraci nemá `aria-label`. Chyby formulářů nejsou svázané přes `aria-describedby`. Progress bar nemá `role="progressbar"` ani `aria-valuenow`.
- **L-9 i18n:** texty jsou natvrdo česky a BE hlášky míchají CZ s EN („Campaign not found“). API kontrakt používá české hodnoty (`sort=Nejpopulárnější`). Měna je natvrdo „Kč“ a model nemá pole `currency`.
- **L-10 Peníze jako `Int` v celých korunách:** pro CZK to stačí, ale v produkci ukládat v nejmenší jednotce (haléře) a přidat `currency`. Float se nikde nepoužívá, to je dobře.
- **L-11 Mrtvý kód:** `HorizontalSlider.tsx`, `siteSettings.ts`, `mockData.talents`, `setProfileImage`. FE `README.md` je default z create-next-app.
- **L-12 Galerie profilu** je jen v localStorage (`profilePreferences.ts`). Na „veřejném“ profilu `/talenty/[id]` ji vidí jen ten, kdo ji nahrál, ve stejném prohlížeči. Je to funkčně zavádějící.
- **L-13 Upload přes base64 JSON** nafukuje data o 33 % a limit 8 MB platí pro všechny endpointy. Doporučení: multipart (`FileInterceptor` + `ParseFilePipe` s `MaxFileSizeValidator`), JSON limit snížit na ~100 kB.
- **L-14 Seed** (`prisma/seed.ts`) maže všechny uživatele, takže na sdílené DB je destruktivní. Vytváří DRAFT kampaň s `currentAmount 58000`.

### Co je v pořádku (pro kontext)
- Ochrana proti IDOR u editace kampaně funguje: `campaigns.service.ts:195` kontroluje `ownerId`, cizí kampaň vrátí 404. Status smí měnit jen admin (`controller.ts:81`). `PATCH /auth/me` zahazuje `role` (ověřeno). `sanitizeUser` nevrací heslo ani datum narození.
- Prisma parametrizuje dotazy, takže SQL injection nehrozí. Tokeny generuje `crypto.randomUUID()`. Jméno uploadovaného souboru generuje server, path traversal tedy nehrozí.
- React escapuje text. `dangerouslySetInnerHTML` se nikde nepoužívá a přímé XSS ve FE jsem nenašel (kromě SVG v H-3).
- Migrace jsou konzistentní se schématem. Lint FE je čistý a `strict` TS je zapnutý na obou stranách.

---

## 4. Architektonická doporučení pro produkci

1. **Databáze:** PostgreSQL 16 (managed: Neon, Supabase, RDS, Azure Flexible). Prisma provider přepnout na `postgresql` a začít novou baseline migrací. Peníze ukládat jako `BigInt`/`Int` v haléřích + `currency CHAR(3)`. Dary vést jako append-only ledger (`Donation`, `LedgerEntry`) a `currentAmount` brát jako agregát nebo cache aktualizovanou v transakci. Pro moderační přechody použít `SELECT … FOR UPDATE` nebo optimistic locking (`version`). Denní zálohy + PITR.
2. **Autentizace:** buď (a) vlastní řešení: argon2id, krátký access JWT (10–15 min) v paměti nebo httpOnly cookie a refresh token v httpOnly Secure SameSite cookie s rotací a detekcí reuse, tabulka sessions s hashem tokenu; CSRF ochrana (SameSite + double-submit) u cookie varianty. Nebo (b) hotové řešení: Auth.js/NextAuth, Clerk, Auth0, Keycloak, Supabase Auth. Dále: e-mail jako identita, ověření e-mailu, reset hesla, 2FA pro adminy a lockout. Next `middleware.ts` pro hrubou ochranu rout `/admin`, `/muj`, `/profil` (finální autorizace vždy na BE).
3. **Autorizace a moderace:** Nest Guardy (`AuthGuard`, `RolesGuard`, `CampaignOwnerGuard`) místo ručních kontrol v handlerech. Stavový automat kampaní (např. XState nebo jednoduchá tabulka přechodů). `ModerationEvent` / `AuditLog` (kdo, kdy, z jakého stavu do jakého, komentář).
4. **Nezletilí a KYC:** model `Guardian` (vztah k nezletilému, ověřená identita, souhlas s časovým razítkem a verzí podmínek). Payout vždy na účet zástupce nebo na transparentní účet. KYC přes poskytovatele (Veriff, Onfido, Sumsub nebo bankovní identita / BankID v ČR). Pro platby v ČR stačí KYC platební brány u příjemce (Stripe Connect Express / GoPay). Zásady: minimalizace dat, veřejný profil jen s opt-in, DPIA.
5. **Platby (technicky):**
   - *Stripe Connect* (Express accounts, destination charges / separate charges & transfers). Webhooky `payment_intent.succeeded` a `charge.refunded`, idempotency keys, KYC řeší Stripe. Podporuje CZK. Kartu a Apple/Google Pay lze použít přes Payment Element.
   - *GoPay* nebo *Comgate*: české brány s bankovními převody a rychlými platbami. Marketplace model (split payments) je nutné ověřit u poskytovatele. Jinak sběr na účet platformy a payout = povinnosti platební instituce (ZPS 370/2017), pozor na regulaci.
   - Pro všechny varianty: server-side vytvoření platby, potvrzení **jen z webhooku** (ověřený podpis), ledger + idempotentní zpracování, reconciliation job, refundy, PDF potvrzení o daru (pro odpočet daru dle ZDP §15 jen u příjemců, kde to zákon dovoluje).
6. **Úložiště souborů:** S3 / Cloudflare R2 / Azure Blob. Presigned upload přímo z prohlížeče, server-side validace (magic bytes), re-encode přes sharp (odstraní EXIF/GPS, což je u fotek dětí důležité), servírovat z oddělené domény (např. `cdn.example`) přes CDN s `nosniff`. Moderace obrázků (např. AWS Rekognition / Hive) nebo aspoň ruční schválení.
7. **Background jobs:** BullMQ + Redis (nebo pg-boss nad Postgres). Úlohy: e-maily, generování PDF potvrzení, zpracování webhooků, ukončování kampaní po deadline, úklid osiřelých uploadů, reconciliation plateb.
8. **Observability:** strukturované logy (pino, `nestjs-pino`) s correlation id, Sentry (BE i FE), OpenTelemetry tracing, metriky (Prometheus/Grafana nebo hosted), health checky (`@nestjs/terminus`), alerting na chyby plateb a webhooků.
9. **CI/CD:** GitHub Actions: `npm ci` → lint → typecheck → unit testy → e2e (supertest proti Postgres v service containeru) → build → `npm audit --omit=dev` / Dependabot / Renovate → build Docker image → deploy. Branch protection, povinné PR review, secret scanning, CodeQL.
10. **Deploy:** Docker Compose pro lokální vývoj (postgres, redis, mailpit, minio). Produkce: FE na Vercel nebo kontejner (Next standalone output), BE kontejner (Fly.io, Render, Railway, Azure Container Apps, ECS). `prisma migrate deploy` jako release krok. Secrets v secret manageru. Oddělená prostředí (staging/prod). TLS, HSTS, WAF/rate limit i na edge (Cloudflare).
11. **Kvalita kódu:** sdílený balíček typů a validací (monorepo s npm/pnpm workspaces), OpenAPI (`@nestjs/swagger`) + generovaný FE klient, server components / SSR pro veřejné stránky (SEO, OG tagy), `next-intl`, pokud se plánuje vícejazyčnost.

---

## 5. Quick-win opravy (bezpečné hned v tomto snapshotu)

Seřazeno podle priority. Odhad rozsahu: XS < 10 řádků, S < 50, M < 150 řádků, bez velkého refaktoru.

| # | Oprava | Soubory | Rozsah |
|---|---|---|---|
| 1 | **Oprava buildu FE:** `const passwordMismatch = Boolean(confirmPassword) && password !== confirmPassword;` (ověřeno, build pak projde) | `frontend/talent-web-app/app/register/page.tsx:21` | XS |
| 2 | **Visibility pro anonymy:** prázdný filtr nahradit `{ status: { in: [APPROVED, COMPLETED] } }` a stejné statusy použít i pro přihlášené | `backend/src/campaigns/campaigns.service.ts:40-45` | XS |
| 3 | **Odebrat `currentAmount` z create/update:** smazat z DTO, v `create` natvrdo `0`, v `update` řádek 206 smazat | `campaigns.service.ts:181,206`, `dto/campaign.dto.ts:36,50` | XS |
| 4 | **Zrušit reset výchozích účtů:** smazat `onModuleInit/ensureDefaultUsers` (případně zakládat jen pokud `SEED_DEFAULT_USERS=true` a nikdy nepřepisovat heslo), odstranit text „Test: admin/admin“ | `auth.service.ts:10-77`, `app/login/page.tsx:19` | S |
| 5 | **Hashování hesel (argon2 nebo bcryptjs)** + transparentní rehash legacy plaintextu při loginu, `seed.ts` hashovat. Minimální délka hesla 8 | `auth.service.ts`, `prisma/seed.ts`, `package.json` | S |
| 6 | **Workflow stavů:** `submit` jen z `DRAFT/CHANGES_REQUESTED/REJECTED` (jinak 400). Editace obsahu ne-adminem ve stavu `APPROVED/PENDING_REVIEW` vrátí stav na `PENDING_REVIEW` (nebo 403). Admin status validovat proti `Object.values(CampaignStatus)` | `campaigns.service.ts:192-218`, `campaigns.controller.ts:81` | S |
| 7 | **Validace vstupů bez 500:** v `buildWhere` validovat `status`/`category` proti enumům a `minGoal`/`maxGoal` přes `Number.isFinite`; v `updateProfile` a `register` kontrolovat `typeof === 'string'`; striktní `toUtcDateOnly` (round-trip + ne budoucí) | `campaigns.service.ts:15-38`, `auth.service.ts:79-85,140-204` | S |
| 8 | **Upload hardening:** odstranit `.svg` (BE + FE allowlisty a texty), kontrola magic bytes PNG/JPEG/GIF/WEBP, název přes `randomUUID()`, statické soubory s `setHeaders`: `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` | `campaigns.controller.ts:22-68`, `campaigns.service.ts:9`, `main.ts:28`, FE `novy`, `edit`, `profil`, `ImageDropzone`, `api.ts:8` | S |
| 9 | **Omezit URL obrázků** na `/uploads/<soubor>.(png|jpe?g|webp|gif)` a `/placeholders/…`, stejně pro `profileImageUrl` | `campaigns.service.ts:70-107`, `auth.service.ts:200` | S |
| 10 | **Rate limiting:** `@nestjs/throttler` globálně + přísnější limit na `login`, `register` a `upload-image` | `app.module.ts`, `auth.controller.ts`, `campaigns.controller.ts`, `package.json` | S |
| 11 | **Session expirace + logout:** sloupec `expiresAt` (nová migrace), kontrola v `getUserFromAuthHeader`, `POST /auth/logout`, smazání sessions při změně hesla; FE `logoutUser` volá endpoint | `schema.prisma`, nová migrace, `auth.service.ts`, `auth.controller.ts`, FE `api.ts` | M |
| 12 | **Nevracet `ownerKey`** (Prisma `omit`) a FE přepnout na jméno vlastníka (`include owner {firstName,lastName}`) | `campaigns.service.ts:47-52`, FE `page.tsx:73`, `projekty/page.tsx:79` | S |
| 13 | **Veřejné profily jen s APPROVED kampaní** (`where: { role: USER, campaigns: { some: { status: APPROVED } } }`) | `auth.service.ts:232-237` | XS |
| 14 | **Úklid repa:** smazat `backend/src/campaigns.controller.ts` a `campaigns.service.ts`; `git rm --cached` pro `backend/dist`, `backend/uploads`, `backend/prisma/dev.db`, `backend/prisma/prisma/`; doplnit `.gitignore`; přidat `backend/.env.example` a `frontend/talent-web-app/.env.example`; opravit README (místo `migrate dev` použít `migrate deploy`) | root a backend | S |
| 15 | **Opravit padající test** (`include` včetně `rewards`) + přidat testy: anonym nevidí DRAFT, `currentAmount` se ignoruje, cizí kampaň → null, submit z APPROVED → 400 | `campaigns.service.spec.ts` | S |
| 16 | **CORS z env** (`CORS_ORIGINS`) a odstranit natvrdo zadanou LAN IP; `app.disable('x-powered-by')`, `helmet()` | `main.ts` | XS–S |
| 17 | **Index `Campaign.ownerId`:** `@@index([ownerId])` + migrace | `schema.prisma`, nová migrace | XS |
| 18 | **Odstranit fabrikovaná data na FE:** `Math.max(8…)`, `Math.max(12…)`, `daysLeft={45}`, fallback mock projekty a talenty (nahradit prázdným nebo chybovým stavem), FAQ věta o platbách; „Celkem vybráno“ počítat jen z APPROVED/COMPLETED | `app/profil/page.tsx`, `app/talenty/[id]/page.tsx`, `app/projekty/page.tsx`, `app/page.tsx`, `app/faq/page.tsx` | S |
| 19 | **`tryFetch` vrací backendovou hlášku** (`message`) a stránky ji zobrazí; sjednotit `story.min` na 50 a reward `amount` min 1 ve FE validaci | `src/lib/api.ts`, `src/lib/campaignValidation.ts`, `novy` a `edit` stránky | S–M |
| 20 | **Náhled obrázku odměny** přes `toAbsoluteImageUrl(reward.imageUrl)` | `edit/page.tsx:206`, `novy/page.tsx:159` | XS |
| 21 | **Loading stav** u `/projekty/[id]`, `/talenty/[id]` a edit (rozlišit „načítám“ a „nenalezeno“) | 3 stránky | XS–S |
| 22 | **Kategorie 1:1:** přidat `MUSIC`, `TECH` do enumu (migrace) a opravit mapy v `api.ts` | `schema.prisma`, migrace, `api.ts:53-66`, `admin/projekty/page.tsx:68` | S |
| 23 | **Závislosti:** `npm audit fix` (BE), bump `next`/`eslint-config-next` na poslední 16.x (FE) a znovu build | `package.json`, lockfile | XS (+ ověření) |
| 24 | **A11y drobnosti:** `aria-expanded` v Accordion, `aria-label` u „👁“, `role="progressbar"` + `aria-valuenow`, mobilní menu v Navbaru | komponenty | S |
| 25 | **Build BE:** `tsconfig.build.json` `"include": ["src"]`, aby výstup byl `dist/main.js` | `backend/tsconfig.build.json` | XS |

Doporučené pořadí implementace: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 13 → 14 → 15 a zbytek podle kapacity. Body 11, 17 a 22 vyžadují novou Prisma migraci. Vytvořit ji přes `prisma migrate dev --create-only` na kopii DB, ne na commitnuté `dev.db`.
