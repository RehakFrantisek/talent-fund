# Talent Fund – strategie, technický a byznys plán

Sada dokumentů vznikla z analýzy diplomové práce (*Crowdfundingová platforma pro podporu mladých talentů*, 2026), repozitářů `talent-fund` a `talent-web-app` a z rešerše trhu a regulace (stav 12/2026).

## Dokumenty

| # | Dokument | Pro koho / k čemu |
|---|---|---|
| 01 | [Analýza konceptu](01-analyza-konceptu.md) | Co chybí oproti cíli, jak koncept přepozicovat, stav repozitářů |
| 02 | [Technický plán](02-technicky-plan.md) | **Hlavní dokument pro práci s kolegou:** cílová architektura, doménový model, bezpečnost, platby, infrastruktura, rozdělení práce |
| 03 | [Byznys model](03-byznys-model.md) | Co prodáváme a komu, ceník, struktura fond + s.r.o., finanční model na 3 roky, financování |
| 04 | [Trh a go-to-market](04-trh-a-go-to-market.md) | Konkurence, konkurenční výhoda, ČR vs. svět, partneři vs. vlastní promo, publikovatelnost |
| 05 | [Právo a rizika](05-pravo-a-rizika.md) | Regulace (platby, sbírky, daně, nezletilí, GDPR, DSA), tok peněz, registr rizik |
| 06 | [Release a deployment plán](06-release-plan.md) | Milníky M0–M5, checklisty, release proces |
| 07 | [Changelog oprav v této branchi](07-changelog-oprav.md) | Co bylo opraveno v kódu, jak to otestovat lokálně |

Podklady (surové výstupy analýz):
- [A – Rešerše trhu, práva a byznysu](podklady/A-reserse-trh-pravo.md) (se zdroji a mírou ověření)
- [B – Shrnutí diplomové práce](podklady/B-shrnuti-diplomky.md) (včetně kritických postřehů)
- [C – Technický audit kódu](podklady/C-audit-kodu.md) (nálezy se soubory a řádky)
- [D – Návrh CI workflow](podklady/D-ci-navrh.yml)

## Shrnutí na jednu stránku

**Verdikt:** projekt má smysl dotáhnout jako **platformu přímo pro talenty** (tu dnes v ČR nikdo nedělá, Donio je obecné). Peníze půjdou **přímo z účtu dárce na účet příjemce** (rodič, dítě nebo klub) a platforma jen ověřuje přes API, kolik je vybráno. Důvěru staví na ověření talentu svazem, klubem nebo školou, na povinném zástupci a reportingu. Firmy dostávají program na klíč. Nadační fond je volitelný pozdější krok.

**Pět hlavních zjištění:**
1. **Kód na GitHubu je starší než diplomka** a měl 5 kritických bezpečnostních chyb (opraveno v této branchi). Finální verzi je potřeba pushnout a opravy do ní sloučit.
2. **Právní body k vyřešení:** dar fyzické osobě (talentovi ani rodiči) **nejde odečíst z daní**, odpočet funguje jen u daru klubu, spolku nebo fondu (§ 15 ZDP). Čtení cizích bankovních účtů přes API může být licencovaná služba (AIS), řešením jsou transparentní účty nebo agregátor. Dál je potřeba jasně určit, kdo je obdarovaný (rodič, dítě, nebo klub). Peněženka z DP do produkce nepůjde (doc 05).
3. **Platforma přímo pro talenty v ČR chybí.** Donio (0 % provize, Nadace Livesport) je obecné, cílí na soukromé dárce a talentů tam je jen pár. Riziko je, že zareaguje, až niku uvidí růst. Výhodu proto stavět na tom, co se kopíruje pomalu: ověření talentu svazem nebo školou, bezpečnost dětí, partnerství se svazy a firmami.
4. **Provize nebo tipy z darů pokryjí provoz, ne výplaty.** Při 3–10 mil. Kč vybraných v roce 1 dá tip nebo provize 3–5 % zhruba 90–500 tis. Kč, náklady bez mezd jsou 100–300 tis. Kč. Na zisk pro vás dva je potřeba B2B (firmy, svazy, kraje). Struktura: **s.r.o. hned**, s vestingem a převodem práv ke kódu; fond případně později (doc 03 §3a).
5. **Go-to-market přes partnera** (menší svaz nebo kraj + 1–2 firmy s matching fondem), ne přes placenou reklamu. Začít v ČR, pak SK. Do zahraničí jen jako white-label.

**Co udělat v příštích 30 dnech:**
1. Pushnout lokální finální kód, sloučit opravy, repo dát jako private (doc 02 §2).
2. Sepsat s kolegou zakladatelskou dohodu (podíly, vesting, převod autorských práv ke kódu na budoucí s.r.o.). Kolega pracuje zadarmo za podíl, takže je to důležitější, než se zdá.
3. Udělat 15–20 rozhovorů (svazy, rodiče, CSR manažeři, kraje), připravit landing page s waitlistem (doc 03 §7).
4. Objednat konzultaci u advokáta ke třem otázkám: platební styk, veřejná sbírka, daně (doc 05).
5. Technicky M0: monorepo, Postgres, Docker Compose, CI (doc 06).
