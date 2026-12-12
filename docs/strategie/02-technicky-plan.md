# 02 – Technický plán: architektura, opravy, rozdělení práce

> Pro tebe a kolegu jako hlavní pracovní dokument. Detailní nálezy (soubor:řádek) jsou v [podklady/C-audit-kodu.md](podklady/C-audit-kodu.md). Opravy už provedené v této branchi popisuje [07-changelog-oprav.md](07-changelog-oprav.md). Časový plán je v [06 – Release plán](06-release-plan.md).

## TL;DR

1. **Stack ponechat** (Next.js + NestJS + Prisma + TypeScript). Je moderní a funguje. Změnit **SQLite → PostgreSQL**, ruční kontroly auth → **NestJS Guards**, localStorage token → **httpOnly cookie**, lokální uploady → **S3/R2**.
2. **Největší přestavba není technická, ale doménová:** peněženka → **dar přes fond / platební bránu + rozpočet + účelové čerpání**, nepovinný zástupce → **povinný a ověřený zástupce**, nově **organizace a verifikátor**.
3. Snapshot na GitHubu měl **5 kritických chyb** (hesla v plaintextu, výchozí admin/admin, anonym vidí všechny kampaně včetně draftů, vlastník si nastaví vybranou částku, frontend nešel sestavit). Opravy jsou v této branchi.
4. **Než začnete stavět nové funkce:** sjednoťte repo (pushni lokální finální verzi), zaveďte CI a Docker Compose s Postgres a domluvte si workflow (PR + review).

---

## 1. Výchozí stav (shrnutí auditu)

| Oblast | Stav ve snapshotu `talent-fund` (23. 3.) | Stav podle diplomky (lokální verze?) |
|---|---|---|
| Build | BE ✅, FE ❌ (TS chyba v `register/page.tsx`) | ? |
| Testy | 4 unit testy, 1 padá | Unit testy Auth/Campaigns/Wallet |
| Auth | Plaintext hesla, UUID token bez expirace, localStorage | bcrypt, session 30 dní, localStorage + cookie |
| Autorizace | Ruční kontroly v handlerech, anonym vidí vše | Helper `getUserFromAuthHeader()` + middleware |
| Validace | DTO jen jako interface, žádný ValidationPipe → 500 | class-validator (podle textu) |
| Upload | Povoleno SVG → stored XSS | ? |
| Rate limit | Ne | 20 req/60 s globálně |
| DB | SQLite, commitnutá `dev.db` | SQLite |
| Repo hygiena | Commitnuté `dist/`, `dev.db` s hesly, 13 MB uploadů, duplicitní soubory | ? |
| Funkce | Auth, kampaně, odměny, obrázky, admin schvalování | + peněženka, zástupci, partneři, posty, PDF |

## 2. Jak sloučit opravy s tvojí lokální verzí

1. Lokálně: `git checkout -b thesis-final` → commit celé finální verze → `git push -u origin thesis-final`.
2. Projděte si [07-changelog-oprav.md](07-changelog-oprav.md). Každý commit v této branchi je samostatná oprava. Postup:
   - `git checkout thesis-final && git checkout -b integrate-fixes`
   - `git cherry-pick <commit>` po jednom. Kde vznikne konflikt (soubory, které lokální verze přepsala), aplikujte opravu ručně podle popisu.
   - Bezpečnostní opravy (hashování hesel, viditelnost, `currentAmount`, upload, výchozí účty) **zkontrolujte v lokální verzi i tehdy, když cherry-pick projde bez konfliktu**. Lokální verze může mít stejnou chybu v jiném souboru (např. wallet/donations).
3. **⚠️ `dev.db` a `uploads/`:** v repu jsou commitnuté (dev.db obsahuje hesla v plaintextu). Doporučený postup, až si zazálohujete data:
   ```bash
   cp backend/prisma/dev.db ~/backup-dev.db && cp -r backend/uploads ~/backup-uploads
   git rm --cached -r backend/prisma/dev.db backend/prisma/prisma/dev.db backend/uploads
   git commit -m "Stop tracking local DB and uploads"
   ```
   Protože repo `talent-fund` je **veřejné**, zvažte i vyčištění historie (`git filter-repo`) nebo založení nového repa. **Repo s finálním kódem doporučuji dát jako private**, dokud nebude bezpečnostně v pořádku.

## 3. Cílová architektura

```
                ┌──────────────────────────────────────────────┐
  Prohlížeč ───▶│ Next.js (App Router)                          │
                │  - veřejné stránky SSR/ISR (SEO, OG obrázky)  │
                │  - přihlášená část (client components)        │
                │  - middleware.ts: hrubá ochrana rout          │
                └───────────────┬──────────────────────────────┘
                                │ REST (OpenAPI), httpOnly cookie
                ┌───────────────▼──────────────────────────────┐
                │ NestJS API                                    │
                │  Guards: Auth, Roles, Ownership, OrgRole       │
                │  Moduly: auth, users, organizations,          │
                │   verification, guardians, campaigns, budget, │
                │   donations, payments(webhooks), payouts,     │
                │   reports/posts, moderation, notifications,   │
                │   partners(B2B), admin, audit                 │
                └──┬──────────┬───────────┬──────────┬──────────┘
                   │          │           │          │
             PostgreSQL   Redis/BullMQ   S3/R2     Platební brána / Fio API
             (Prisma)     (jobs: maily,  (obrázky,  (webhooky, párování plateb)
                          deadline,      doklady)   E-mail (Postmark/SES)
                          párování)                 Sentry, logy
```

**Proč zůstat u monolitu:** dva vývojáři, jedna doména. Mikroslužby by zpomalovaly. Modulární monolit v NestJS stačí na roky.

**Monorepo:** `apps/web` (Next), `apps/api` (Nest), `packages/shared` (typy, zod schémata, konstanty: kategorie, limity, stavy). Nástroje: **pnpm workspaces** (Turborepo volitelně). Zmizí tím rozdíly mezi validací na FE a BE, které audit našel (`story` min 1 vs. 50).

## 4. Doménový model – cílový stav

Nové a změněné entity (P = priorita v release plánu):

| Entita | Účel | P |
|---|---|---|
| `User` | + `email` (unikátní, ověřený), `emailVerifiedAt`, `passwordHash`, `birthDate`, `isMinor` (počítané), `deletedAt` | M1 |
| `Session` | `tokenHash`, `expiresAt`, `revokedAt`, `userAgent`, `ip` | M1 |
| `GuardianLink` | `minorId`, `guardianId`, `status` (PENDING/VERIFIED/REVOKED), `verificationMethod` (BankID/MojeID/ruční+doklad), `consentVersion`, `consentAt`, rozsah souhlasu (kampaň, foto, zpracování dat) | M2 |
| `Organization` | Svaz, klub, škola, kraj, firma, fond; `type`, `ico`, `verifiedAt`; základ multi-tenancy (`tenantId` u kampaní) | M2 |
| `OrgMembership` | role v organizaci: `ADMIN`, `VERIFIER`, `MEMBER` | M2 |
| `TalentVerification` | Kdo (org + verifikátor) ověřil talent, kdy, s jakým popisem („reprezentant U15“), `expiresAt` | M2 |
| `Campaign` | + `tenantId`, `verificationId`, `fundingModel` (KEEP_IT_ALL / ALL_OR_NOTHING), stav `EXPIRED`, `version` (optimistic locking), `goalAmountMinor` v **haléřích (Int/BigInt)**, `currency` | M1–M2 |
| `BudgetItem` | Položky rozpočtu kampaně (název, částka, kategorie: soustředění, vybavení, startovné…) | M2 |
| `CampaignStatusEvent` | Audit přechodů stavu (kdo, odkud, kam, komentář) | M1 |
| `PaymentIntent` | Platba dárce: `provider`, `providerRef`, `amount`, `status`, `idempotencyKey`, `variableSymbol` (QR) | M2 |
| `Donation` | Vzniká **jen** z potvrzené platby (webhook nebo spárovaný převod). Volitelně `tipAmount`, `anonymous`, `message` | M2 |
| `LedgerEntry` | Append-only účetní záznamy (příjem daru, tip, výdej na doklad, poplatek). `currentAmount` se stává cache nebo agregátem. | M2 |
| `Disbursement` | Výdej z fondu: doklad (faktura), příjemce (dodavatel, klub, účet dítěte), schválení zástupcem + adminem fondu, stav | M3 |
| `DonationReceipt` | Potvrzení o daru, které vystavuje **fond** (číslo, rok, dárce + adresa, částka). Roční souhrn. | M3 |
| `Report` (místo/vedle `Post`) | Aktualita vázaná na kampaň, typ `UPDATE` / `FINAL_REPORT` (povinný po čerpání) | M3 |
| `ContentFlag` | Nahlášení obsahu (DSA): kdo, co, důvod, stav řešení | M3 |
| `Sponsorship` (z PartnershipRequest) | B2B: firma ↔ talent/organizace, smlouva, typ (dar/sponzoring), stav | M4 |
| `MatchingFund` | Firma zdvojnásobuje dary podle pravidel (kategorie, kraj, limit, poměr) | M4 |
| ~~`Wallet`~~ | **Odstranit** (licence ČNB). Pro dev a demo ponechat jen „sandbox platby“. | M2 |

**Stavový automat kampaně:**
```
DRAFT ─submit─▶ PENDING_REVIEW ─approve─▶ APPROVED ─deadline/cíl─▶ FUNDED | EXPIRED ─čerpání─▶ COMPLETED
   ▲                  │  └─reject─▶ REJECTED ─edit+submit─┐
   └──edit────── CHANGES_REQUESTED ◀────────────────────────┘
Editace APPROVED kampaně: jen nepodstatné změny (aktuality); změna cíle, rozpočtu nebo příběhu → nová revize ke schválení
```
Implementovat jako **tabulku povolených přechodů** v jednom místě (`campaign-state.ts`) + `CampaignStatusEvent` + test pro každý přechod.

## 5. Bezpečnostní baseline (musí platit před veřejným spuštěním)

- [ ] Hesla argon2id/bcrypt, min. 10 znaků, kontrola proti uniklým heslům (HIBP k-anonymity, volitelně)
- [ ] Session v **httpOnly + Secure + SameSite=Lax cookie**, tokeny v DB jen jako hash, expirace + rotace, logout ruší session. CSRF: SameSite + kontrola `Origin` u mutací.
- [ ] Ověření e-mailu, reset hesla s jednorázovým tokenem, **2FA (TOTP) pro adminy a verifikátory**
- [ ] NestJS **Guards** (`AuthGuard`, `RolesGuard`, `OwnershipGuard`), žádné ruční kontroly v handlerech. **Test na IDOR** pro každý endpoint s `:id`.
- [ ] Globální `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`, DTO třídy
- [ ] Rate limiting: přísný na login, registraci, reset hesla a upload. Mírný globálně (ne 20/min – to rozbije SPA za školním NATem).
- [ ] Uploady: jen JPEG/PNG/WebP, magic bytes, **re-encode přes sharp (odstraní EXIF/GPS – u fotek dětí zásadní)**, max. velikost, S3 s oddělenou doménou
- [ ] `helmet`, CSP, CORS z env, HSTS
- [ ] Nikdy nevracet interní pole (`passwordHash`, `ownerKey`, e-mail cizích uživatelů). Response DTO / `select`.
- [ ] Veřejné profily nezletilých: minimalizace (křestní jméno, kraj, obor), fotka jen se souhlasem zástupce
- [ ] Audit log admin a moderátorských akcí
- [ ] Platby potvrzovat **jen z webhooku** s ověřeným podpisem, idempotence
- [ ] Zálohy DB (denní + PITR), test obnovy
- [ ] `npm audit` / Dependabot / CodeQL v CI, secret scanning
- [ ] Před spuštěním: externí pentest nebo aspoň OWASP ZAP baseline + ruční review IDOR

## 6. Platby – technická volba

| Varianta | Kdy | Poznámka |
|---|---|---|
| **QR platba + transparentní účet fondu + Fio API párování** | **Pilot (M2)** | 0 % poplatků, jednoduché. Variabilní symbol = ID platby. Job každých 5–15 min stáhne pohyby a spáruje. Bez karet. |
| **Comgate / GoPay** (platba na účet fondu) | Veřejné spuštění (M3) | Karty, Apple/Google Pay, rychlé převody, CZK, české zákaznické prostředí. Fond je obchodník, platforma peníze nedrží. |
| **Stripe Connect** | Zahraničí, marketplace (M5) | Silné API, KYC řeší Stripe. Pro dárce v ČR méně obvyklé. |

Abstrakce: `PaymentProvider` interface (`createPayment`, `verifyWebhook`, `fetchTransactions`), implementace `SandboxProvider` (dev/demo, nahrazuje současnou peněženku), `QrFioProvider`, `ComgateProvider`.

## 7. Infrastruktura a nasazení

| Prostředí | Kde | Poznámka |
|---|---|---|
| Lokální | Docker Compose: `postgres`, `redis`, `mailpit` (zachytává e-maily), `minio` (S3), `api`, `web` | `docker compose up`, seed s demo daty |
| Preview | Vercel preview pro každý PR (web) + sdílený staging API | Volitelné |
| Staging | Stejné jako produkce, sandbox platby, anonymizovaná data | Automatický deploy z `main` |
| Produkce | **Web:** Vercel (nebo kontejner). **API:** Railway / Render / Fly.io (region EU), případně Hetzner/Azure. **DB:** Neon nebo Supabase Postgres (EU), nebo managed Postgres u téhož providera. **Soubory:** Cloudflare R2. **E-mail:** Postmark nebo AWS SES. **Monitoring:** Sentry + uptime (Better Stack). | Deploy z tagu `v*`, `prisma migrate deploy` jako release krok |

**Odhad nákladů provozu (pilot):** 0–1 500 Kč/měsíc (free tiery Vercel, Neon, R2, Sentry). Při veřejném spuštění 2–6 tis. Kč/měsíc.

**Data v EU:** kvůli GDPR a dětem volit EU regiony u všech služeb, uzavřít DPA.

## 8. CI/CD a pracovní postup ve dvou

- **Větve:** `main` (vždy nasaditelná) + krátké feature větve `feat/…`, `fix/…`. Žádný dlouhý `develop`.
- **PR povinný, 1 review od druhého,** squash merge. Branch protection na `main`.
- **GitHub Actions** (návrh v [podklady/D-ci-navrh.yml](podklady/D-ci-navrh.yml)): install → lint → typecheck → unit testy → e2e (supertest proti Postgres service containeru) → build → audit. Deploy staging při merge, produkce při tagu.
- **Konvence:** Conventional Commits, `CHANGELOG` generovaný z commitů, issue šablony.
- **Plánování:** GitHub Projects (kanban), 2týdenní iterace, každý pátek 30min sync + demo.
- **Definition of Done:** testy (unit + e2e pro nové endpointy), migrace, aktualizovaný OpenAPI, review, nasazeno na staging.
- **ADR** (Architecture Decision Records) v `docs/adr/` pro rozhodnutí typu „platby přes fond“, „cookie session“, „Postgres“.

### Rozdělení práce (návrh)

| Oblast | Ty (znáš doménu a diplomku) | Kolega |
|---|---|---|
| Doménové moduly: kampaně, rozpočet, zástupci, verifikace, moderace | **Vlastník** | Review |
| Platby, ledger, webhooky, párování, potvrzení o daru | Review | **Vlastník** |
| Auth, bezpečnost, Guards, sessions, 2FA | Review | **Vlastník** |
| Infrastruktura: Docker, CI/CD, deploy, monitoring | | **Vlastník** |
| Frontend: UX toků (kampaň, dar, zástupce), design systém | **Vlastník** | Pomoc |
| B2B: organizace, multi-tenancy, firemní dashboard | Spolu (M4) | Spolu |
| Právní a obchodní: advokát, fond, partneři | **Vlastník** | |

Princip: **každá oblast má jednoho vlastníka a druhý dělá review**. Oba pak rozumí celému systému.

## 9. Technický dluh a optimalizace (seznam)

**Výkon a SEO**
- Veřejné stránky (katalog, detail kampaně, profil) jako **Server Components s ISR** (revalidace 60 s), ne client fetch. Lepší SEO i rychlost.
- OG obrázky kampaní (`next/og`) kvůli sdílení na sociálních sítích (hlavní kanál šíření).
- Stránkování a filtrování na serveru (cursor), indexy (`ownerId`, `status`, `category`, `deadline`).
- Obrázky přes `next/image` + CDN, re-encode do WebP.

**Kvalita kódu**
- OpenAPI (`@nestjs/swagger`) → generovaný typový klient pro FE (místo ručního `api.ts`).
- Sdílená zod/class-validator schémata v `packages/shared`.
- Odstranit mock data a vymyšlená čísla z FE (audit: `Math.max(8,…)` podporovatelů, `daysLeft=45`).
- Peníze v haléřích jako `Int`, nikdy float. Formátování přes `Intl.NumberFormat('cs-CZ')`.
- Deadline a uzavírání kampaní řešit na **backendu** (job), ne na FE.
- Souběh: dary a změny stavu v transakci, optimistic locking (`version`).

**Testy**
- Unit: služby (přechody stavů, výpočty, oprávnění).
- E2E API (supertest + testovací Postgres): každý endpoint, IDOR, oprávnění podle rolí.
- E2E UI (Playwright): 5 klíčových toků (registrace nezletilého + zástupce, založení a schválení kampaně, dar QR/sandbox, čerpání, admin moderace).
- Cíl pokrytí: služby ≥ 80 %, kontrolery přes e2e.

**Přístupnost a i18n**
- WCAG 2.1 AA (kontrasty, popisky formulářů, ovládání klávesnicí). Pro instituce a veřejný sektor to může být požadavek.
- `next-intl` od začátku (cs, sk, en). Texty nemít natvrdo v komponentách.

## 10. Rychlé rozhodnutí: pokračovat v `talent-fund`, nebo začít znovu?

**Doporučení: pokračovat** (refaktor, ne přepis):
- Lokální verze má hodně hotového UI a logiky (zástupci, partneři, posty), to je škoda zahodit.
- Přepsat se ale vyplatí **finanční vrstvu** (wallet → payments + ledger + disbursement) a **auth** (cookie session + guards). Jde o čisté moduly s jasným rozhraním.
- Přechod na monorepo (pnpm) a Postgres udělat **jako první krok (M0)**, dokud je kódu málo.
- `talent-web-app` (prázdný Next 16) archivovat.
