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

**Verdikt:** projekt má smysl dotáhnout, ale **ne v podobě „Kickstarter pro děti s virtuální peněženkou“**. Ta je právně nespustitelná a ekonomicky neudržitelná. Silnější pozice je **„ověřený fond talentů“**: dary jdou přes nadační fond, talent je ověřen svazem, klubem nebo školou, peníze se čerpají účelově proti dokladům a firmy dostávají program na klíč s reportingem.

**Pět hlavních zjištění:**
1. **Kód na GitHubu je starší než diplomka** a měl 5 kritických bezpečnostních chyb (opraveno v této branchi). Finální verzi je potřeba pushnout a opravy do ní sloučit.
2. **Tři funkce z diplomky jsou právně problematické:** virtuální peněženka (licence ČNB), potvrzení o daru talentovi (dar fyzické osobě nejde odečíst z daní) a výplata peněz dítěte na peněženku rodiče (majetek dítěte).
3. **Konkurence je Donio** (0 % provize, vlastní ho Nadace Livesport) a talenty už hostí. Výhoda Talent Fundu musí stát na důvěře a institucích (ověření, bezpečnost dětí, odečitatelný dar, účelové čerpání, B2B), ne na samotném crowdfundingu.
4. **Provize z darů projekt neuživí.** Příjmy musí přijít od firem (CSR program, matching) a institucí (white-label pro svazy a kraje). Dárci přispívají dobrovolným tipem. Doporučená struktura je **nadační fond + s.r.o.**
5. **Go-to-market přes partnera** (menší svaz nebo kraj + 1–2 firmy s matching fondem), ne přes placenou reklamu. Začít v ČR, pak SK. Do zahraničí jen jako white-label.

**Co udělat v příštích 30 dnech:**
1. Pushnout lokální finální kód, sloučit opravy, repo dát jako private (doc 02 §2).
2. Sepsat s kolegou zakladatelskou dohodu (podíly, vesting).
3. Udělat 15–20 rozhovorů (svazy, rodiče, CSR manažeři, kraje), připravit landing page s waitlistem (doc 03 §7).
4. Objednat konzultaci u advokáta ke třem otázkám: platební styk, veřejná sbírka, daně (doc 05).
5. Technicky M0: monorepo, Postgres, Docker Compose, CI (doc 06).
