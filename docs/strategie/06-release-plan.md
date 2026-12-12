# 06 – Release a deployment plán

> Předpoklad: dva vývojáři, zpočátku **při zaměstnání (cca 10–15 h týdně každý)**. Při plném úvazku se časy zkrátí zhruba na třetinu. Technický obsah milníků je v [02 – Technický plán](02-technicky-plan.md), obchodní kroky v [03](03-byznys-model.md) a [04](04-trh-a-go-to-market.md).

## Přehled milníků

| Milník | Název | Doba (part-time) | Výstup | Go/No-go kritérium |
|---|---|---|---|---|
| **M0** | Základ a úklid | 2–3 týdny | Jedno repo, monorepo, Postgres, Docker Compose, CI, opravy z auditu sloučené s lokální verzí | CI zelené, `docker compose up` funguje oběma |
| **M1** | Bezpečné jádro | 4–6 týdnů | Auth přes cookie + e-mail, ověření a reset, Guards, stavový automat, audit log, uploady na S3 | Bezpečnostní checklist (doc 02 §5) z ≥ 80 % |
| **M2** | Pilotní produkt | 6–8 týdnů | Organizace + verifikátor, povinný zástupce, rozpočet, **QR platby na účet fondu + párování (Fio)**, sandbox platby místo peněženky, e-maily | Právní posudek OK + fond založen + LOI od pilotního partnera |
| **M3** | Uzavřený pilot | 3–6 měsíců provozu | Čerpání proti dokladům, potvrzení o daru vystavená fondem, reporty, nahlašování obsahu, admin fondu | ≥ 60 % kampaní splní cíl, 0 bezpečnostních incidentů |
| **M4** | Veřejné spuštění v ČR | 6–8 týdnů vývoje | Platební brána (Comgate/GoPay), B2B: firemní stránka programu, matching, dashboard, patronát (měsíční dar), SEO, OG | ≥ 2 platící B2B partneři |
| **M5** | Škálování | průběžně | White-label (multi-tenant domény), SK, i18n, katalog příležitostí, sponzorský marketplace | Podle obchodní trakce |

Paralelně s M0–M2 běží **obchodní a právní linka** (validace, fond + s.r.o., advokát, partner), viz doc 04 §6. **M3 nespouštět bez právního posudku a založeného fondu.**

---

## M0 – Základ a úklid (týden 1–3)

- [ ] Push lokální finální verze do `thesis-final`, sloučení oprav z `claude/friendly-maxwell-f5muoc` (doc 02 §2)
- [ ] Repo private, zálohovat a odtrackovat `dev.db`, `uploads/`, `dist/`. Zvážit vyčištění historie.
- [ ] Zakladatelská dohoda (podíly, vesting, IP) – **před** společným vývojem
- [ ] Monorepo `apps/web`, `apps/api`, `packages/shared` (pnpm)
- [ ] Prisma → PostgreSQL, nová baseline migrace, seed s demo daty (bez výchozích hesel, admin z env)
- [ ] Docker Compose: postgres, redis, mailpit, minio, api, web
- [ ] GitHub Actions CI (lint, typecheck, test, build, audit), branch protection, Dependabot
- [ ] `docs/adr/` + první ADR (Postgres, cookie session, platby přes fond)
- [ ] Staging nasazení (Vercel + Railway/Render + Neon) – „walking skeleton“

## M1 – Bezpečné jádro (týden 4–9)

- [ ] Auth: e-mail + heslo (argon2id), ověření e-mailu, reset hesla, httpOnly cookie session, logout, expirace, 2FA pro adminy
- [ ] Guards (Auth, Roles, Ownership), e2e testy proti IDOR
- [ ] ValidationPipe + DTO, response DTO (žádné úniky polí)
- [ ] Stavový automat kampaně + `CampaignStatusEvent` + stav `EXPIRED` + job na deadline (BullMQ)
- [ ] Uploady: S3/R2, presigned URL, sharp re-encode (odstranění EXIF), limity
- [ ] Notifikace e-mailem (Postmark/SES, v dev Mailpit): registrace, změna stavu kampaně
- [ ] Sentry, strukturované logy, health check
- [ ] Veřejné stránky přes SSR/ISR, peníze v haléřích

## M2 – Pilotní produkt (týden 10–17)

- [ ] `Organization`, `OrgMembership`, role Verifikátor, `TalentVerification` (odznak „Ověřený talent“)
- [ ] `GuardianLink` povinný pro < 18 let: pozvánka e-mailem, ověření (pilot: ruční ověření adminem fondu + čestné prohlášení, později BankID/MojeID), souhlasy s verzí
- [ ] Zástupce schvaluje: publikaci kampaně, fotky, čerpání
- [ ] `BudgetItem` – rozpočet kampaně po položkách
- [ ] `PaymentProvider` abstrakce: `SandboxProvider` (nahrazuje peněženku) + `QrFioProvider` (QR platba, VS, párování přes Fio API job), `Donation` + `LedgerEntry`
- [ ] **Odstranit Wallet** (nebo ji nechat jen v sandbox režimu za feature flagem)
- [ ] Dobrovolný tip (UI + ledger), formulace odsouhlasené s daňovým poradcem
- [ ] Obchodní podmínky, zásady ochrany OÚ, souhlasy, cookie lišta – texty od advokáta
- [ ] Playwright E2E klíčových toků

## M3 – Uzavřený pilot (3–6 měsíců)

- [ ] `Disbursement`: talent nebo zástupce nahraje doklad → zástupce schválí → admin fondu schválí → platba z účtu fondu (zpočátku ruční bankovní příkaz, systém eviduje)
- [ ] `DonationReceipt`: potvrzení vystavená **fondem** (jednotlivá i roční souhrn), adresa dárce
- [ ] Povinný závěrečný report kampaně, veřejný souhrn čerpání
- [ ] `ContentFlag` + moderační fronta (DSA), safeguarding pravidla v UI (žádné DM, kontakt jen přes zástupce nebo klub)
- [ ] Admin fondu: přehled účtu, párování, čerpání, export pro účetnictví (CSV)
- [ ] Měření KPI (doc 03 §6): Plausible/Umami (bez cookies) + interní dashboard
- [ ] Pravidelný feedback od pilotního svazu (každé 2 týdny)

## M4 – Veřejné spuštění v ČR

- [ ] Platební brána (Comgate nebo GoPay) na účet fondu, webhooky, idempotence, rekonciliace
- [ ] B2B: firemní stránka programu, `MatchingFund`, firemní dashboard (reporting, export ESG), zaměstnanecké dárcovství
- [ ] Patronát: opakovaný měsíční dar (pokud brána podporuje recurring)
- [ ] SEO (SSR, sitemap, strukturovaná data), OG obrázky, sdílecí balíček (QR leták)
- [ ] Externí pentest / OWASP ZAP, zátěžový test (k6) katalogu a darovacího toku
- [ ] Status page, on-call pravidla (kdo reaguje na výpadek plateb)

## M5 – Škálování

- [ ] Multi-tenancy s vlastními doménami (white-label), branding tenantů
- [ ] i18n (cs/sk/en), SK fond nebo partner
- [ ] Katalog příležitostí (stipendia, granty, soutěže) – headless CMS
- [ ] Sponzorský marketplace (smlouvy, DPH, schválení zástupcem)
- [ ] Veřejné API pro svazy a školy

---

## Release proces

**Verzování:** SemVer (`v0.x` do veřejného spuštění). Tag `v*` = nasazení do produkce.

**Postup jednoho release:**
1. Merge do `main` → automatický deploy na **staging** (včetně `prisma migrate deploy`).
2. Smoke test na stagingu (checklist níže, později automatizovaný Playwrightem).
3. Tag `vX.Y.Z` → GitHub Action: build image API → migrace na produkci → deploy API → deploy web (Vercel promote).
4. Sledování Sentry a logů 30 minut po nasazení.
5. **Rollback:** web = předchozí deployment ve Vercelu (1 klik). API = předchozí image. **Migrace psát zpětně kompatibilní** (expand → migrate → contract), aby šlo vrátit kód bez vracení DB.

**Smoke checklist:** registrace + ověření e-mailu · login/logout · katalog a detail kampaně (anonym) · založení a odeslání kampaně · schválení adminem · dar (sandbox nebo QR) · e-mail notifikace · upload obrázku · admin přehled.

**Go-live checklist (M3/M4):**
- [ ] Právní posudek (ZPS, VS, ZDP, GDPR) a texty podmínek
- [ ] Nadační fond: zapsán, transparentní účet, osvědčení veřejné sbírky
- [ ] DPIA, záznamy o zpracování, DPA se všemi dodavateli (EU regiony)
- [ ] Safeguarding kodex zveřejněn, kontaktní osoba
- [ ] Bezpečnostní checklist 100 %, pentest bez kritických nálezů
- [ ] Zálohy + ověřená obnova
- [ ] Monitoring a alerty (platby, chyby, dostupnost)
- [ ] Support kanál (e-mail), FAQ, postup řešení sporů a nahlášení
- [ ] Pilotní partner připravený (kampaně, komunikace)

## Kapacita a realismus

| Režim | M0–M2 | Pilot (M3) | M4 |
|---|---|---|---|
| 2 × part-time (10–15 h/týden) | cca 4–5 měsíců | +3–6 měsíců | +2 měsíce |
| 1 × full-time + 1 × part-time | cca 2–3 měsíce | +3 měsíce | +1 měsíc |

**Nejčastější chyba v této fázi:** stavět M4 a M5 (B2B dashboardy, marketplace) dřív, než pilot potvrdí, že svaz a firma chtějí platit. Držte rozsah M2 malý a nechte se vést zpětnou vazbou z pilotu.
