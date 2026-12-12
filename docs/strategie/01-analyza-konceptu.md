# 01 – Analýza konceptu: cíl vs. realita, co chybí a jak koncept zlepšit

> Zdroje: diplomová práce (shrnutí v [podklady/B-shrnuti-diplomky.md](podklady/B-shrnuti-diplomky.md)), repozitáře `talent-fund` a `talent-web-app`, rešerše trhu ([podklady/A](podklady/A-reserse-trh-pravo.md)) a technický audit ([podklady/C](podklady/C-audit-kodu.md)).

## 0. Stav repozitářů – důležité zjištění

| Repo | Obsah | Stav |
|---|---|---|
| `talent-web-app` | Jen prázdný `create-next-app` (Next 16), commit „init frontend“ | Prakticky prázdné |
| `talent-fund` | Snapshot z **23. 3. 2026**: NestJS + Prisma + SQLite, 8 migrací, **jen auth + kampaně (odměny, obrázky)**, frontend v Next.js | **Starší verze než ta v diplomce** |
| Diplomka (31. 3. 2026) | Popisuje 19 migrací, Docker Compose, moderaci, zákonné zástupce, peněženku, partnery, PDF potvrzení, posty a reakce, throttler, `middleware.ts`, Jest testy | **Finální kód zřejmě není na GitHubu** (máš ho nejspíš lokálně) |

➡️ **První úkol pro tebe:** pushni finální verzi z lokálu do `talent-fund` (do samostatné branche, např. `thesis-final`). Opravy v této branchi (`claude/friendly-maxwell-f5muoc`) jsou udělané nad snapshotem z 23. 3. Většina bezpečnostních oprav je ale obecná a přenese se (viz [02 – Technický plán](02-technicky-plan.md), kap. „Jak sloučit s lokální verzí“).
➡️ `talent-web-app` doporučuji **archivovat** nebo ho použít jako nový čistý monorepo základ (viz doc 02). Mít dvě repa se stejným názvem `talent-web-app` (README v `talent-fund` se tak taky jmenuje) mate.

## 1. Co jsi chtěl dosáhnout vs. co prototyp skutečně řeší

| Cíl z diplomky | Stav v prototypu | Hodnocení |
|---|---|---|
| Odstranit **finanční bariéru** talentů | Kampaň + simulovaná peněženka (dočasná náhrada brány pro DP) | ⚠️ Cílový model „přímo z účtu na účet + ověření přes API“ je v pořádku, musí se ale vyřešit čtení účtů (doc 05 §2a) |
| Odstranit **organizační bariéru** (nevědí jak na to) | Formulář kampaně, moderace | ⚠️ Chybí průvodce kampaní, šablony rozpočtu a podpora od klubu nebo svazu |
| Odstranit **informační bariéru** (nevědí o příležitostech) | Nic | ❌ Platforma neagreguje příležitosti (stipendia, granty, programy). Velká nevyužitá hodnota. |
| **Bariéra identifikace** (nikdo talent neověří) | Příznak `identityVerified` bez logiky | ❌ Chybí ověření talentu institucí. To je klíčový diferenciátor. |
| **Ochrana nezletilých** | Nepovinný a neověřený zástupce, výplata rodiči | ❌ Právně chybné, z pohledu safeguardingu nedostatečné |
| **Důvěra** (teoreticky klíčový faktor) | Moderace kampaně | ⚠️ Chybí transparentnost využití peněz, reporting, rozpočet, milníky |
| **Firemní partneři** | Formulář partnerské žádosti + PDF | ⚠️ Bez toku peněz, bez smlouvy, bez rozlišení sponzoring/dar |
| **Daňová potvrzení** | HTML potvrzení | ❌ Dar fyzické osobě odečíst nejde (doc 05) |
| Životaschopnost | Technická demonstrace | ❌ Bez validace s uživateli |

## 2. Co v konceptu chybí (podle priority)

### Kritické (bez toho nelze ostře spustit)
1. **Legální tok peněz:** fond jako příjemce, platební brána nebo QR, žádná peněženka (doc 05).
2. **Povinný a ověřený zákonný zástupce** pro < 18 let, souhlasy (kampaň, podobizna, GDPR < 15 let), zástupce schvaluje čerpání.
3. **Ověření talentu** institucí (role Verifikátor: klub, svaz, škola, trenér).
4. **Rozpočet kampaně po položkách a účelové čerpání** (proplácení dokladů) místo „výplaty na peněženku“.
5. **E-mailové notifikace a ověření e-mailu** (bez toho nefunguje obnova hesla ani komunikace se zástupcem).
6. **Produkční bezpečnost:** viz audit (správa tokenů, autorizace, uploady, rate limiting).

### Důležité (pro důvěru a retenci)
7. **Reporting po kampani:** povinná aktualita „na co šly peníze“ + doklady (veřejně jen souhrn).
8. **Stav EXPIRED + automatické uzavírání** kampaní po deadlinu (dnes jen frontend).
9. **Nahlašování obsahu a moderace postů a fotek** (DSA).
10. **Opakovaná podpora (patronát):** měsíční příspěvek talentovi. Talent roste dlouhodobě, ne jednou kampaní.
11. **Sdílení:** OG obrázky kampaní, QR leták, sdílecí odkazy pro rodinu a klub.

### Rozšíření (diferenciace a byznys)
12. **Organizace a multi-tenancy** (svaz, kraj, firma) → white-label, B2B (doc 03).
13. **Firemní matching** (firma zdvojnásobuje dary v kategorii nebo regionu).
14. **Dashboard pro firmy:** reporting dopadu, export pro ESG.
15. **Katalog příležitostí** (stipendia, granty, soutěže, kempy) → řeší informační bariéru a přivádí organický provoz (SEO).
16. **Milníkové financování** (diplomka ho sama označuje jako prioritní).

## 3. Jak koncept zlepšit – „chytit se něčeho lepšího“

Prototyp kopíruje logiku Kickstarteru (kampaň → peníze → konec). Pro talenty to není ideální, protože **talent je dlouhodobý proces, ne jednorázový projekt**. Nabízí se tři lepší pozice:

### Varianta A – „Ověřený fond talentů“ (doporučeno jako jádro)
Platforma = **digitální nadační fond pro talenty**. Talent má profil ověřený institucí, roční rozpočet (soustředění, vybavení, soutěže) a podporují ho jednotlivci (jednorázově i měsíčně) a firmy (matching, adopce). Peníze drží fond, proplácí doklady a dárce vidí, co bylo zaplaceno.
- ✅ Řeší právo (fond), daně (odpočet), důvěru (ověření + doklady) i ochranu dětí (peníze nejdou do rukou dítěte ani rodiče).
- ✅ Odlišuje se od Donia (které peníze jen přepošle).
- ✅ B2B prodejné (firmy chtějí měřitelný dopad).

### Varianta B – „Talentový program na klíč pro firmy a instituce“ (B2B SaaS)
Stejná technologie, ale prodávaná jako nástroj: „Krajský fond talentů“, „Talenty svazu X“, „Firma Y podporuje mladé talenty z regionu“. Varianta A je pro ni veřejnou výlohou.
- ✅ Tady jsou reálné peníze (doc 03).
- ✅ Škálovatelné do zahraničí (white-label).

### Varianta C – „Sponzorský marketplace pro mladé talenty“ (NIL-like, později)
Firmy hledají talenty k menšímu sponzoringu (vybavení, příspěvek výměnou za logo nebo obsah). Navazuje na partnerský modul z diplomky.
- ✅ Bez přímé konkurence v ČR, vyšší provize (10–15 %).
- ⚠️ Smlouvy, DPH, nezletilí → až po zvládnutí A a B.

**Doporučení:** postavit produkt jako **A (veřejná vrstva) + B (obchodní model)**, C držet jako rozšíření na rok 2–3. Prvek, který v prototypu chybí nejvíc a dá se postavit rychle, je **„Ověřený talent“ + rozpočet + reporting**.

### Další nápady za zvážení
- **Katalog příležitostí** (stipendia, granty krajů, NSA, nadace, soutěže, kempy) s filtrem podle věku, oboru a kraje. Levné na vývoj (CMS), přivádí organický provoz a pomáhá talentům i bez kampaně. Tím se řeší i „informační bariéra“ z diplomky.
- **Absolventi a alumni klubu jako dárci:** „Podpoř mladé z klubu, kde jsi vyrůstal“ (tak funguje část amerického fundraisingu).
- **Sociální kritérium:** fond může část prostředků (např. z matchingu) směřovat talentům z nízkopříjmových rodin. To silně pomáhá PR i grantům a odpovídá na kritiku „sbírky pro bohaté“.
- **Ochrana soukromí dětí jako výchozí stav:** u nezletilých veřejně jen křestní jméno + iniciála, kraj, obor, fotka jen se souhlasem a bez lokalizace.

## 4. Slabiny diplomky, které stojí za opravu (pokud ji budeš dál prezentovat)

- Tvrzení o daňovém odpočtu (§ 15/§ 20 ZDP) je chybné, opravit.
- „Žádná platforma nechrání nezletilé“ je zavádějící: většina je vylučuje (18+). Formulovat jako „žádná je neumí bezpečně obsloužit“.
- Komparace postrádá Darujme.cz, Znesnáze21, Pledge Sports a RallyMe.
- „Prokazuje životaschopnost“ bez validace s uživateli neobstojí. Formulovat jako „technická proveditelnost“.
- Nekonzistence: 28 vs. „35+“ endpointů, FR bez guardianů, chybný odkaz na kapitolu, posunuté citace v kap. 3.5.

## 5. Doporučené rozhodnutí (shrnutí)

1. **Neopouštět projekt, ale přepozicovat ho:** z „Kickstarteru pro děti“ na „ověřený fond talentů + B2B program“.
2. **Před dalším velkým vývojem validovat** (rozhovory, LOI), viz doc 03 kap. 7.
3. **Technicky:** sloučit lokální finální verzi s bezpečnostními opravami, pak přestavět finanční vrstvu (peněženka → fond, rozpočet, doklady) a zástupce (povinný, ověřený). Detail v doc 02 a 06.
