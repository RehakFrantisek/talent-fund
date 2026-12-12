# Shrnutí DP: „Crowdfundingová platforma pro podporu mladých talentů“ (F. Řehák, PEF ČZU, 2026)

Vedoucí: Ing. Dana Vynikarová, Ph.D. (Katedra informačních technologií PEF). Datum prohlášení 31. 3. 2026. Rozsah textu cca 98 stran + přílohy (str. 112–118). Repo prototypu (Příloha): `https://github.com/RehakFrantisek/talent-fund` (v textu se kód nazývá také „talent-web-app“, produkt „Talent Fund“). Čísla stran níže = tištěná čísla stran v PDF.

---

## 1. Cíl, hypotéza, cílová skupina, výzkumné otázky

- **Hlavní cíl (s. 16):** navrhnout a implementovat funkční prototyp (MVP) crowdfundingové platformy pro mladé talenty, který respektuje institucionální rámec podpory nadání, regulaci (hlavně GDPR a občanské právo) a moderní principy webových aplikací.
- **Dílčí cíle (s. 16, vyhodnoceny s. 93):** (1) teoretické vymezení talentu a jeho rozvoje; (2) identifikace bariér; (3) analýza podpory v ČR a zahraničí; (4) analýza vybraných crowdfundingových platforem; (5) volba metody vývoje a technologií; (6) návrh a implementace (architektura, FR/NFR, datový model, REST API, klíčové procesy); (7) ověření automatizovanými testy a funkčními scénáři.
- **Hypotéza:** formálně **nestanovena**. Ve formě „MVP hypotéz“ (s. 58–59) se uvádí ověření: zájmu cílové skupiny, funkčnosti moderátorského workflow, spolehlivosti finančních transakcí a právního souladu systému zákonných zástupců. Zájem cílové skupiny ale v práci ověřen nebyl (žádný průzkum, rozhovory ani pilotní provoz). V diskusi (s. 96) se jako téma pro *budoucí* výzkum uvádí hypotéza, že „vyšší specializace vede k vyšší konverzi a dlouhodobé udržitelnosti dárcovské komunity“.
- **Výzkumné otázky:** explicitně **neformulovány**.
- **Metodika (s. 16–17):** rešerše literatury, komparace, syntéza. Praktická část: analýza stakeholderů, modelování dat, návrh IA/UX, iterativní vývoj MVP (Ries, Lean Startup). Nástroje: Next.js, NestJS, Prisma, Docker Compose, Jest.
- **Cílová skupina:** „mladí talenti“, tj. děti a dospívající s nadprůměrným potenciálem či výkonem ve sportu, vědě, umění (a technologiích). Klíčovým rysem je **omezená autonomie**: právní (nezletilost), finanční i organizační (s. 19–20). Věkové vymezení práce záměrně nefixuje (odkaz na WHO/OSN). Sekundární skupiny jsou dárci (FO i PO/firmy), zákonní zástupci, partneři (firmy, kluby, školy) a administrátor.
- **Definice talentu (s. 18–19):** dynamický jev, tj. nadprůměrný potenciál nebo výkon rozvíjitelný cílenou dlouhodobou podporou. Opírá se o Gagného DMGT (nadání → talent přes vnitřní a vnější katalyzátory), Renzulliho tříkruhový model a pojetí ČŠI („nadaný žák“). Historická kapitola 3.2: talent jako jednotka váhy a měny → vloha → „War for Talent“ / talent management.

## 2. Klíčová zjištění z teorie

### Bariéry (kap. 3.3, s. 21–23)
- **Finanční:** opakované náklady (kurzy, tréninky, školné, lekce, vybavení, doprava, soustředění). Rostou s výkonnostní úrovní. Rodina navíc nese riziko investice bez jistoty výsledku. U nízkopříjmových rodin vedou k nižší účasti v soutěžích, a tím i k nižší viditelnosti a menší šanci na další podporu. Projevují se i regionální nerovnosti a omezené zdroje škol (ČŠI).
- **Organizační:** koordinace času, dopravy a administrativy leží na rodině. Ve škole chybí systém a kapacity pedagogů, podpora pak závisí na iniciativě jednotlivých učitelů. OECD upozorňuje na velké třídy.
- **Informační:** nabídka programů a stipendií je roztříštěná, což zvyšuje transakční náklady.
- **Identifikace a účast:** část talentů není vůbec identifikována (nízká kvalita diagnostiky podle ČŠI). „Efekt oslabení rozvojové trajektorie“: talent je rozpoznán, ale bez stabilní podpory se nerozvíjí. Klíčová je tedy *udržitelnost* podpory v čase.

### Podpora v ČR (kap. 3.4, s. 23–27)
- **Systémově:** MŠMT („systém podpory nadání“, propojení formálního, zájmového a neformálního vzdělávání) a NPI ČR (metodická podpora škol). ČŠI (tematická šetření podpory nadaných žáků).
- **Školy:** klíčový uzel identifikace. Externí programy a soutěže (přehledy např. Mensa Česko – granty/stipendia, Talentium).
- **Obce a kraje:** příspěvky na soutěže, kroužky, infrastrukturu. Jsou blízko komunitě, ale chybí jim nástroj pro transparentní administraci individuální podpory.
- **Nadace a nadační fondy:** jmenovitě Nadace O2 (granty), Nadace ČEZ (grantová řízení, Podpora regionu). Hlavní limit: **oprávněným žadatelem bývá právnická osoba** (škola, NNO). Jednotlivec bez institucionálního partnera vypadává.
- **Sport:** Národní sportovní agentura (NSA) – dotace, Podpora sportovních svazů 2025, sportovní centra mládeže. Efektivní tam, kde existují stabilní struktury, jinde méně.
- **Soukromé subjekty:** dar vs. sponzoring (sponzoring = protiplnění v podobě propagace), důležité pro účetní a daňové posouzení. Motivací je CSR a reputace, často lokální rozměr.
- **Mezera (3.4.7, s. 27):** u nezletilých chybí dospělý nebo instituce, která by zajistila administraci a koordinaci. Systémové programy podporují organizace, ne jednotlivce. Je potřeba nástroj, který sníží transakční náklady, zjednoduší administraci a zvýší transparentnost toku peněz.

### Zahraničí (kap. 3.5, s. 27–31)
- Individuální stipendia: **Jack Kent Cooke Young Scholars Program** (víceletý, finance + poradenství) a **Davidson Fellows Scholarship** (do 18 let, vázané na výstupy ve vědě, technologii, literatuře a hudbě).
- Evropa a školy: **Finsko** (9leté společné základní vzdělávání, podpora jako součást běžné školy, program Right to Learn), OECD PISA 2022 (equity).
- USA: **NCAA** sportovní stipendia (školné, ubytování, strava…) vs. **Ivy League/Harvard**, kde nejsou sportovní ani akademická stipendia, jen need-based aid.
- Sport: **UK Sport** (přímá podpora sportovců, předvídatelná a transparentní pravidla), **Austrálie** – vyhledávání talentů před **Brisbane 2032**.
- Mobilita: **Erasmus+** (žadatelem je organizace, snaha snižovat prahy účasti).
- **Přenositelné principy (s. 30):** (1) kombinovat finance s mentoringem, poradenstvím a doprovodem; (2) institucionální ukotvení a transparentní pravidla (auditovatelnost); (3) aktivně snižovat vstupní bariéry.

### Crowdfunding (kap. 3.6, s. 31–33)
- Čtyři typy: darovací, odměnový, úvěrový, investiční (Libor & Zahránková). Pro platformu jsou relevantní donation, reward a subscription. Investiční a úvěrový model kvůli regulaci vyloučen.
- Životní cyklus: příprava → spuštění → průběžná komunikace → závěr → realizace.
- Rizika: informační asymetrie, zneužití prostředků, reputační krize.
- Faktory úspěchu: realistický cíl, narativ, mobilizace podporovatelů, průběžné aktualizace a prokázání účelového využití.

### Mezera na trhu (3.11.1, s. 56–57)
- Žádná z analyzovaných platforem necílí na mladé talenty jako primární skupinu a žádná neřeší právní specifika nezletilých. Tato dvojice zjištění, tj. chybějící specializace a chybějící právní reflexe, vymezuje tržní prostor.

## 3. Komparativní analýza 7 platforem (kap. 3.7, s. 34–41)

**Platformy:** Kickstarter, Indiegogo, Patreon, GoFundMe (globální); Hithit, Startovač, Donio (ČR/SK).

**9 kritérií (s. 34–35):** (1) model financování; (2) mechanismus uvolnění prostředků (all-or-nothing vs. flexibilní); (3) tematické zaměření; (4) charakter podpory (jednorázová vs. opakovaná); (5) zaměření na talenty; (6) podpora nezletilých a zákonné zastoupení (OZ § 31–35: souhlas zástupce, ověření věku, směrování peněz k způsobilé osobě); (7) schvalování projektů; (8) institucionální mechanismy důvěry; (9) geografie.

**Tabulka 1 (s. 38–39), přepis:**

| Kritérium | Kickstarter | Indiegogo | Patreon | GoFundMe | Hithit | Startovač | Donio |
|---|---|---|---|---|---|---|---|
| Model | Reward | Reward / Flex | Subscription | Donation | Reward | Reward | Donation |
| Uvolnění prostředků | All-or-nothing | AoN nebo Flex | Průběžně (měsíčně) | Bez podmínek | AoN | AoN | Bez podmínek |
| Zaměření | Kreativní, tech | Široké | Tvůrci obsahu | Osobní, komunita | Kulturní, kreativní | Komunita, kreativní | Sociální, charitativní |
| Charakter podpory | Jednorázová | Jednoráz./opakovaná | Dlouhodobá | Jednorázová | Jednorázová | Jednorázová | Jednorázová |
| Zaměření na talenty | ✗ | ✗ | Částečně (tvůrci) | ✗ | ✗ | ✗ | ✗ |
| Ochrana nezletilých | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Schvalování | Základní kontrola | Omezená filtrace | Automatické | Omezená filtrace | Ruční | Ruční | Ruční |
| Mechanismy důvěry | Reputace, soc. sítě | Reputace | Opakované platby | Sociální důkaz | Komunitní hodnocení | Komunitní hodnocení | Transparentní reporting |
| Geografie | Globální | Globální | Globální | Globální | ČR/SK | ČR/SK | ČR/SK |

**Závěry (s. 39–41):**
- Většina platforem je postavena na jednorázových projektech. Dlouhodobou podporu nabízí jen Patreon, který je ale vázán na pravidelnou produkci obsahu.
- Platformy fungují jako technologičtí zprostředkovatelé. Chybí odborné hodnocení projektů, sledování rozvoje jednotlivce, spolupráce se školami, kluby a mentory, zvýšená ochrana nezletilých a systematický reporting milníků.
- Poplatky: reward platformy berou procento z úspěšných kampaní, donation platformy mají nižší nebo dobrovolné poplatky (příspěvek na provoz). Konkrétní čísla jsou až v diskusi (viz bod 8).
- Na tomto základě práce volí **donation model jako primární a reward jako volitelný doplněk** (s. 57, 62).

## 4. Důvěra, právní rámec a regulace plateb

### Faktory důvěry (kap. 3.9, s. 50–54)
- Důvěra = ochota přijmout zranitelnost. Práce rozlišuje **interpersonální** důvěru (k zakladateli) a **institucionální** důvěru (k platformě). U talentů se podporuje „budoucí potenciál osoby“, takže transparentnost je ještě důležitější.
- **Verifikace:** identita zakladatele, vazba na školu, klub či mentora, doložení účelu (dokumentace soutěže). Spojuje se s předběžným schvalováním. Výzkum ukazuje vliv certifikace dárcovských kampaní.
- **Reputace a signály kvality** (signalizační teorie): nemá jít jen o popularitu na sociálních sítích, ale o ověřitelné ukazatele (výsledky, doporučení mentora, účast v soutěžích), aby se nepodporovaly jen mediálně známé případy.
- **Auditovatelnost:** aktualizace, rozpočet členěný podle kategorií, milníky, **standardizované šablony reportingu**.
- **Komunita:** komentáře, odpovědi, sdílení a pravidla moderace.
- **„Design transparentnosti“:** cíl, rozpočet, ověření, milníky a aktualizace snadno dohledatelné, označení verifikovaného profilu.
- Kdyby se platforma rozšířila na investiční nebo úvěrový model: **Nařízení (EU) 2020/1503** (ECSP) jako „hraniční podmínka“ (s. 51–52).

### Právní rámec (kap. 3.10, s. 54–56; syntéza 3.11.4, s. 58)
- **Nezletilí – OZ (z. č. 89/2012 Sb.) § 31 a násl. (cituje „§ 31–35“):** omezená svéprávnost, samostatně jen jednání přiměřená věku a rozumové vyspělosti. Ostatní (založení kampaně, přijetí podmínek, zveřejnění údajů, přijímání peněz) vyžaduje souhlas zákonného zástupce. Doporučuje se **smluvní vztah primárně mezi provozovatelem a zákonným zástupcem**, evidence souhlasů a vymezení odpovědnosti. Na s. 58 práce přehnaně tvrdí, že OZ „zakazuje dětem disponovat prostředky přesahujícími věkovou přiměřenost“.
- **GDPR (Nařízení (EU) 2016/679):** provozovatel je správce (čl. 4 odst. 7). Podle **čl. 8** je souhlas dítěte platný až od věkové hranice, **v ČR 15 let** (práce necituje z. č. 110/2019 Sb.), mladší potřebují souhlas zástupce. Zásady: minimalizace, omezení účelu, transparentnost, integrita a důvěrnost. Opatření: řízení přístupu, šifrování, auditní logy, evidence souhlasů.
- **Podobizna – OZ § 84 a násl.:** k pořízení a užití podobizny je nutný souhlas, u nezletilých souhlas zástupce. Fotky a videa jsou osobní údaje, sportovní data mohou vypovídat o zdraví. **Úmluva o právech dítěte** (nejlepší zájem dítěte, soukromí). Doporučuje se umožnit omezení viditelnosti a odstranění obsahu a informovat o důsledcích zveřejnění.
- **Platební služby – z. č. 370/2017 Sb., o platebním styku:** *pokud by platforma sama držela prostředky uživatelů*, spadala by do režimu platební instituce a potřebovala by licenci ČNB (kapitál, oddělení klientských prostředků, evidence). Alternativou je spolupráce s licencovanou platební institucí. Práce **nezmiňuje elektronické peníze** (EMI), přestože předplacená virtuální peněženka je typický případ, ani výjimku obchodního zástupce.
- **AML – z. č. 253/2008 Sb.:** relevantní, pokud by platforma byla „povinnou osobou“ (KYC, sledování a oznamování podezřelých obchodů, uchovávání dokumentace, odpovědná osoba). Doporučuje přenést povinnosti na externí licencovanou platební instituci.
- **Daně – z. č. 586/1992 Sb. (ZDP) § 15 a § 20:** práce tvrdí, že definují náležitosti potvrzení o daru pro daňový odpočet a že PDF potvrzení je „naplňuje“ (s. 58, 63, 75, 84). Jinde přiznává, že chybí adresa dárce FO (s. 91).
- **Nezmíněno vůbec:** darovací daň (od 2014 součást daně z příjmů), zdanění nebo osvobození bezúplatného příjmu u talentu (§ 10 / § 4a ZDP, limit pro příležitostné příjmy), zákon o veřejných sbírkách (117/2001 Sb.), DSA (Nařízení EU 2022/2065, moderace a hosting), spotřebitelské právo / obchodní podmínky, zákon o účetnictví, PSD2/SCA, PCI DSS (zmíněno jen okrajově u brány, s. 90).
- **Co práce říká o regulaci plateb v návrhu:** platby jsou **simulovány** virtuální peněženkou. V produkci se počítá s integrací licencované platební instituce (Stripe, Comgate, „PCI DSS-kompatibilní“), která převezme část AML/KYC zátěže (s. 79–80, 83, 90). Na s. 79 je ale rozporné tvrzení, že „v MVP je AML řešena výběrem licencované platební instituce“, ačkoli žádná integrována není.

## 5. Návrh systému

### Role (4.1.1, s. 60–61; datově s. 71)
- **Talent:** iniciátor kampaně, může být nezletilý.
- **Dárce/sponzor:** FO nebo PO, přispívá z virtuální peněženky, volí si odměnu, vidí svou historii.
- **Administrátor:** moderace, správa uživatelů, statistiky.
- **Nepřihlášený návštěvník:** katalog, detail kampaně, profily, registrace.
- Další aktéři: **zákonný zástupce** a **partner** (firma nebo soukromá osoba). Nemají vlastní roli, jde o běžné účty.
- **Datově:** `role` ∈ {USER, ADMIN} + příznak `isTalent` (smí zakládat kampaně) + firemní atributy `isCompany`, `companyName`, `companyIco`, `companyDic`. RBAC je jen dvouúrovňový.

### Use cases (4.1.2, s. 61–62)
- **Návštěvník:** katalog s filtry a vyhledáváním, detail projektu (popis, galerie, odměny, průběh), veřejný profil, registrace.
- **Registrovaný uživatel:** přihlášení, profil (bio, foto, kontakty, sociální sítě), vytvoření, editace a odeslání kampaně, dobití peněženky, příspěvek s výběrem odměny, historie darů, příspěvky (aktuality) na profilu, reakce na příspěvky.
- **Admin:** fronta ke schválení, schválit / zamítnout / vrátit s komentářem, správa účtů, statistiky.

### Funkční požadavky (4.2.1, s. 63–64)
- **F1 Účty:** F1.1 registrace (jméno, příjmení, datum narození, username, heslo); F1.2 unikátní username; F1.3 přihlášení s tokenem platným 30 dní; F1.4 odhlášení (zneplatnění tokenu); F1.5 editace profilu (jméno, bio, kategorie talentu, avatar, kontakty, sociální sítě); F1.6 nastavení veřejné viditelnosti e-mailu a telefonu.
- **F2 Kampaně:** F2.1 vytvoření ve stavu DRAFT; F2.2 obsah: název, krátký popis, příběh, kategorie, cílová částka, galerie (max. 5 fotek), odměny (max. 10); F2.3 editace ve stavu DRAFT nebo CHANGES_REQUESTED; F2.4 odeslání do PENDING_REVIEW; F2.5 admin APPROVED / REJECTED / CHANGES_REQUESTED s komentářem; F2.6 schválené kampaně jsou veřejné a lze na ně přispívat; F2.7 fulltext v názvu a popisu, filtr podle kategorie, rozsahu cílové částky a stavu.
- **F3 Peněženka:** F3.1 každý uživatel má peněženku v Kč; F3.2 dobití 1 Kč–1 000 000 Kč (simulace brány); F3.3 příspěvek odečte zůstatek a přičte `currentAmount` kampaně; F3.4 zákaz příspěvku při nedostatečném zůstatku; F3.5 výběr odměny; F3.6 historie příspěvků.
- **F4 Sociální funkce:** F4.1 příspěvky na profilu (text, volitelně obrázek); F4.2 emoji reakce; F4.3 každé emoji max. jednou na uživatele a příspěvek, opakovaným kliknutím se odebere (toggle).
- **F5 Admin:** F5.1 statistiky (počty kampaní podle stavu, souhrnné finance); F5.2 zobrazení a editace účtů včetně změny role; F5.3 kampaně ve všech stavech.
- Systém zákonných zástupců, partnerství a PDF potvrzení **nejsou v seznamu FR**. Na s. 92 jsou označeny jako „přidaná hodnota oproti původní specifikaci“.

### Nefunkční požadavky (4.2.2, s. 64–65)
- NFR1: hesla pouze jako bcrypt hash (cost 10).
- NFR2: Bearer token, unikátní UUID ověřované v DB při každém požadavku.
- NFR3: chráněné endpointy vyžadují token, admin operace roli ADMIN.
- NFR4: globální rate limit 20 požadavků / 60 s (na IP).
- NFR5: běh lokálně v Docker Compose bez cloudových závislostí.
- NFR6: optimalizace obrázků Next.js.
- NFR7: responzivní UI.
- NFR8: světlý a tmavý režim.
- NFR9: srozumitelné chybové hlášky.
- NFR10: TypeScript na FE i BE.
- NFR11: verzování schématu migracemi Prisma.
- NFR12: modularita (NestJS moduly, Next.js App Router).
- Podle s. 92 jsou všechny F1–F5 a NFR1–12 splněny. Ověřeno to není (chybí traceability matrix).

### Informační architektura a UI (4.3, s. 65–69)
- Tři vrstvy navigace: veřejná, přihlášený uživatel, admin panel (Obr. 1, jen obrázek).
- **Uživatelské toky:**
  - **Tok 1 – dar:** katalog → detail → registrace/login → dobití peněženky → částka a odměna → potvrzení → progress bar + historie.
  - **Tok 2 – kampaň:** DRAFT → PENDING_REVIEW → APPROVED / CHANGES_REQUESTED → veřejná → **po deadlinu frontend zobrazí banner a vypne darování** → **admin ručně označí COMPLETED** → automatická výplata na peněženku talentu nebo zástupce.
  - **Tok 3 – zástupce:** žádost o propojení → zástupce potvrdí → CONFIRMED → výplaty jdou na jeho peněženku.
  - **Tok 4 – partnerství:** partner na profilu talentu odešle PartnershipRequest (popis + navrhovaná částka) → talent přijme nebo odmítne → PDF potvrzení o spolupráci.
- **Frontendové obrazovky (s. 69, přílohy):** domovská stránka, katalog projektů s filtry, detail kampaně, **katalog talentů s filtry**, registrace, dashboard, peněženka (zůstatek, dobití, historie), správa zákonného zástupce, admin přehled a schvalování kampaní (cesta např. `/admin/kampane`, české URL). Celkem „25+ stránek a komponent“ (s. 93).
- Vizuál: neutrální paleta, světlý a tmavý režim přes CSS custom properties, anti-FOUC inline skript.

### Datový model (4.4.1, s. 69–71)
- **12 modelů, 19 migrací** (Prisma, SQLite). Úplný seznam 12 entit v textu **není**. Explicitně popsáno:
  - **User:** centrální entita. `role` USER/ADMIN, `isTalent`, `isCompany`, `companyName`, `companyIco`, `companyDic`, datum narození, `gdprConsentAt`, příznaky viditelnosti e-mailu a telefonu, `identityVerified` (jen příznak bez logiky).
  - **Campaign:** `status`, `currentAmount` (denormalizováno, inkrementuje se při každém daru), `deadline`, kategorie SPORT | SCIENCE | ART | MUSIC | OTHER, cílová částka, galerie, odměny.
  - **Donation:** atomicky s odečtem z peněženky a inkrementem `currentAmount` v jedné transakci.
  - **Wallet:** 1:1 k uživateli, vzniká při registraci, celé Kč (INT).
  - **GuardianRelationship:** stav (min. PENDING → CONFIRMED). Pokud je uživatel mladší 18 let (podle data narození) a má CONFIRMED relaci, jde výplata zástupci.
  - **PartnershipRequest:** popis, navrhovaná částka, stav přijato/odmítnuto.
  - **CampaignPayout:** auditovatelný záznam výplaty (částka, příjemce, čas). Podle textu „nelze smazat ani upravit“, technické vynucení nepopsáno.
  - **UserSession:** UUID token, `expiresAt` (30 dní).
  - Dále implicitně Post, Reaction (`@@unique([postId, userId, emoji])`), odměny (Reward), obrázky galerie apod.
- **Stavový automat kampaně (s. 57, 71–72):** DRAFT → PENDING_REVIEW → APPROVED | REJECTED | CHANGES_REQUESTED → COMPLETED | DELETED. CHANGES_REQUESTED → editace → znovu PENDING_REVIEW. Přechody validuje service vrstva, testováno např. APPROVED→COMPLETED povoleno, DRAFT→COMPLETED zakázáno. Stav „EXPIRED“ neexistuje, deadline řeší jen frontend.

### REST API (4.4.3, s. 72–73) – 28 endpointů v tabulkách
- **Auth/Users:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET|PATCH /users/me`, `GET /users/{username}`.
- **Campaigns:** `GET /campaigns` (filtry, paginace), `POST /campaigns`, `GET|PATCH|DELETE /campaigns/{id}`, `POST /campaigns/{id}/submit`, `/approve`, `/reject`, `/complete` (dokončení + výplata).
- **Wallet/Donations:** `GET /wallet/me`, `POST /wallet/deposit`, `POST /donations`, `GET /donations/my`.
- **Guardians:** `POST /guardians/request`, `POST /guardians/confirm`, `GET /guardians/my`.
- **Partnerships:** `POST /partnerships`, `GET /partnerships/received`, `GET /partnerships/sent`, `PATCH /partnerships/{id}`.
- **Posts:** `POST /posts`, `POST /posts/{id}/reactions`.
- Chybí v tabulce: endpoint „request changes“, admin správa uživatelů a statistiky, výpis postů, mazání reakcí, odmítnutí guardian žádosti. Na s. 93 se uvádí „35+ endpointů“, což je nekonzistentní s 28.
- **Validace:** DTO s class-validator, při chybě HTTP 400.

### Architektura a technologie (4.5, s. 74–77)
- Třívrstvý monolit (FE / BE / DB), REST + JSON. Mikroslužby zamítnuty jako zbytečně složité, serverless kvůli vendor lock-in a požadavku na lokální běh.
- **Docker Compose, 3 kontejnery:** frontend :3000, backend :3001, Prisma Studio :5555. Při startu backendu proběhne `prisma migrate deploy`, idempotentní seed (`prisma/seed.ts`, přeskočí se, pokud DB obsahuje data) a NestJS v dev režimu s hot-reloadem.
- **FE:** Next.js 15 (App Router, Server i Client Components), React 19, TypeScript 5, Tailwind 4, lucide-react, framer-motion. Bez globálního store (jen useState/useEffect). Fasáda `src/lib/api.ts` (fetch + auth hlavička + chyby). `middleware.ts` (Edge) pro `/admin/*`.
- **BE:** NestJS 11 (moduly / controllery / services, DI), Prisma 6, SQLite (`dev.db`), bcrypt, @nestjs/throttler, Jest + ts-jest. Moduly odpovídají doménám: auth, users, campaigns, wallet/donations, guardians, partnerships, posts, admin (přesný seznam v textu chybí, Obr. 7 je jen obrázek).
- **Vzory:** Controller/Service, Repository (Prisma), Unit of Work (`prisma.$transaction()` u daru a výplaty), Facade (api.ts).
- **Env proměnné:** `DATABASE_URL`, `SESSION_SECRET` (volitelný HMAC, „v MVP nahrazeno UUID“, tedy nepoužíván), `NEXT_PUBLIC_API_URL`, `NODE_ENV`. Soubor `.env.example` je v repu.
- Přechod na PostgreSQL má být „změna dvou hodnot“ (s. 89).
- **Produkční doporučení (s. 90):** PostgreSQL (Supabase/Neon) + zálohy, FE na Vercel/Netlify, BE na Railway / Fly.io / AWS ECS, HTTPS (Let's Encrypt, Nginx/Traefik), Sentry.

### Bezpečnost (4.6, s. 77–80)
- **Autentizace:** „session-based s Bearer tokenem“. Login ověří heslo přes `bcrypt.compare`, vytvoří `UserSession` (UUID, 30 dní) a token uloží na FE do **localStorage i do cookie** (pro middleware; o HttpOnly, Secure ani SameSite se práce nezmiňuje). Každý request nese `Authorization: Bearer`, backend hledá session v DB. **Žádné JWT.** Bez refresh a rotace tokenu, bez CSRF diskuse, bez password policy a bez 2FA.
- **RBAC na třech vrstvách:**
  1. Backend: helper `getUserFromAuthHeader()` volaný v každém chráněném endpointu (ne NestJS Guards) + kontrola `user.role === 'ADMIN'`, vrací 401/403.
  2. Edge middleware: kontrola cookie u `/admin/*`, jinak redirect na login. Jak middleware zná roli, práce neuvádí, ale test T07 tvrdí, že USER je přesměrován.
  3. UI: podmíněné zobrazení prvků.

  Práce to označuje jako „defense in depth“ (NIST SP 800-53, OWASP Top 10).
- **Rate limiting:** 20 požadavků / 60 s / IP globálně, při překročení HTTP 429.
- **GDPR v implementaci:** minimalizace (telefon, adresa, IČO jsou nepovinné), přepínače viditelnosti e-mailu a telefonu, povinný souhlas při registraci (`gdprConsentAt`), „kontrola při nahrávání profilových obrázků nezletilých“ podmíněná souhlasem zástupce (popsáno vágně, s chybným odkazem na 3.10.2 místo 3.10.3).
- **Neimplementováno (4.6.6):** KYC (jen příznak `identityVerified`), AML, e-mailová verifikace, reálná platební brána.

### Peněženka a finanční toky
- **Dobití:** `POST /wallet/deposit` simuluje bránu (1–1 000 000 Kč), peníze vzniknou „z ničeho“.
- **Dar:** `POST /donations` v `$transaction` odečte peněženku dárce, přičte `currentAmount`, vytvoří Donation (+ volitelnou odměnu). Při nedostatku prostředků HTTP 400. Darovat lze jen na APPROVED kampaň.
- **Výplata:** admin `POST /campaigns/{id}/complete` → stav COMPLETED → v `$transaction` se celá `currentAmount` připíše na **peněženku talentu**, nebo, pokud je talent mladší 18 let a má CONFIRMED GuardianRelationship, na **peněženku zákonného zástupce**. Vznikne CampaignPayout.
  - Vyplácí se **bez ohledu na dosažení cíle** (implicitně keep-it-all, model uvolnění není explicitně zvolen).
  - **Neexistuje výběr z peněženky na bankovní účet, refundace, ani řešení darů u REJECTED/DELETED kampaně.**
- **Zákonný zástupce:**
  - Dobrovolné propojení: žádost iniciuje nezletilý (zadá username zástupce) nebo zástupce (zadá username dítěte). Zástupce musí explicitně potvrdit (dvoustupňově).
  - Neověřuje se, že jde skutečně o rodiče nebo poručníka, ani věk zástupce.
  - Propojení **není povinné** pro registraci, založení ani publikaci kampaně nezletilého.
  - Co se stane bez potvrzeného zástupce, text výslovně neříká (z logiky plyne výplata nezletilému).
  - Souhlas zástupce se zpracováním údajů dítěte mladšího 15 let ani s podobiznou (kromě vágní zmínky u avataru) se neeviduje.
- **Partnerský modul:** PartnershipRequest mimo donation flow (popis, navrhovaná částka). Talent přijme nebo odmítne a vygeneruje PDF „potvrzení o spolupráci“. Peníze modulem neprotékají, nemá smluvní ani daňový rámec (sponzoring vs. dar zmíněn jen v teorii, s. 26).
- **Potvrzení o daru (4.7.4, s. 83–84):** jsPDF nahrazeno HTML šablonou v novém okně + `@media print` + `window.print()` (kvůli diakritice). Automaticky rozlišuje firemní potvrzení (s IČO, když je vyplněno `companyIco`) a potvrzení pro FO. Tvrdí náležitosti podle § 15 a § 20 ZDP, ale chybí adresa dárce FO (uživatel je na to v potvrzení upozorněn). Vystavitele potvrzení (příjemce daru a jeho způsobilost podle § 15 odst. 1 / § 20 odst. 8) práce neřeší.
- **Moderace:** pouze ruční schvalování kampaní adminem (+ komentář). Bez automatické moderace, nahlašování a moderace postů, avatarů či partnerských žádostí. Navrhuje se AI moderace.
- **Notifikace:** **žádné.** Systém neposílá e-maily (registrace ani změny stavu kampaně). In-app notifikace se nepopisují, žádosti zástupce a partnerů se jen zobrazují v profilu nebo přehledu.
- **Feed, příspěvky a reakce:** uživatel publikuje aktuality (text + volitelný obrázek) na svém profilu. Ostatní reagují emoji s unikátním omezením a togglem. **Komentáře neexistují.** Aktuality nejsou vázány na kampaň a nejsou strukturovaným reportingem využití prostředků.

## 6. Testování (4.8, s. 84–87)

- **Strategie:** risk-based. Unit testy service tříd (Jest + ts-jest, mockovaný Prisma) a manuální funkční scénáře. **Počet unit testů není uveden, pokrytí nebylo měřeno** (doporučeno `--coverage`). Spuštění `npm run test` / `make test`, výstup JUnit XML pro CI (CI pipeline ale neexistuje).
- **AuthService:** unikátnost username, hashování, login a vytvoření session, logout a invalidace.
- **CampaignsService:** validní a nevalidní přechody stavů, filtrování a vyhledávání.
- **WalletService:** dobití, zákaz záporného zůstatku, atomičnost, výplata s guardian routingem.
- **Funkční scénáře T01–T07 (všechny PASS):**
  - T01: registrace + login, token v localStorage.
  - T02: DRAFT → APPROVED, kampaň v katalogu.
  - T03: dar (zůstatek −, `currentAmount` +, historie).
  - T04: zůstatek 50 Kč, dar 100 Kč → zamítnut.
  - T05: guardian routing výplaty.
  - T06: deadline v minulosti → banner a vypnuté tlačítko (**ověřen jen frontend**).
  - T07: USER na `/admin/kampane` → redirect.
- **Netestováno:** integrační a E2E automatizace (teorie je popisuje, prakticky chybí), partnerství, posty a reakce (kromě opravy bugu), admin správa uživatelů, PDF, bezpečnostní testy (OWASP, IDOR), zátěž a souběh, testy použitelnosti s uživateli, přístupnost.

## 7. Známé problémy, omezení, budoucí rozvoj

**Problémy nalezené při testování (4.8.4, s. 87):**
1. Duplicitní emoji reakce → složený unique `@@unique([postId,userId,emoji])` + toggle na backendu.
2. Docker anonymní volumes (`/app/node_modules`) držely staré závislosti → `docker compose down -v` před rebuildem.
3. Diakritika v jsPDF (chybí Latin Extended) → nahrazeno nativním tiskem prohlížeče.

**Omezení MVP (4.10.1, s. 90–91), doslovně:** platební infrastruktura (simulace, v produkci Stripe/Comgate apod., PCI DSS, převezme část AML/KYC); verifikace identity (KYC, jen příznak `identityVerified`, v produkci doklad + liveness check); e-mailová komunikace (žádné e-maily, nutný SendGrid/Postmark); adresa dárce v PDF potvrzení (FO nemá adresu v DB); milníkové financování (nezahrnuto kvůli složitosti, „prioritní rozšíření“); moderování obsahu (není automatické, AI moderace); OAuth (Google, Apple ID, „doporučeno jako první rozšíření“). K tomu 4.6.6: AML a e-mailová verifikace. V diskusi 5.3: věk ověřen jen čestným prohlášením (datum narození).

**Návrhy dalšího rozvoje (4.10.2, s. 91–92), doslovně:**
- *Krátkodobé:* integrace reálné platební brány a e-mailových notifikací; e-mailová verifikace při registraci; OAuth přihlašování (Google, Apple); doplnění adresy dárce do profilu a PDF; produkční nasazení s PostgreSQL a HTTPS.
- *Střednědobé:* algoritmus doporučující relevantní talenty firemním partnerům podle kategorie a geografické polohy; React Native nebo PWA; rozdělení kampaně na etapy s postupným uvolňováním prostředků po milnících; dashboard pro talenty (vývoj kampaní, demografie dárců, engagement metriky); školy, kluby a kulturní organizace jako ověření institucionální partneři s hromadnou podporou více talentů.
- *Dlouhodobé:* integrace se vzdělávacím ekosystémem (MŠMT registry, systémy správy stipendií); API pro třetí strany (školy, kluby); reálný KYC/AML pipeline.

**Diskuse 5.3 (s. 95):**
- Riziko podvodných kampaní (moderace ho snižuje, doporučuje se KYC a průběžný reporting).
- Ochrana nezletilých závisí na čestném prohlášení o věku.
- Ekonomická udržitelnost (viz bod 8).
- Chybí průběžný reporting milníků („prioritní rozšíření“).

**Doporučení 5.4 (s. 95–96):**
- **Školy** jako zákonný zástupce nebo institucionální garant kampaně. Právně nesmyslné: škola nemůže být zákonným zástupcem.
- **Kluby:** partnerský modul pro oslovování sponzorů.
- **Výzkum:** empirické ověření „specializace → vyšší konverze“.

**Simulováno nebo fiktivní:** platby (deposit), výplata (jen do interní peněženky), KYC (`identityVerified`), ověření věku, e-maily a notifikace, SESSION_SECRET/HMAC. Uzavření kampaně po deadlinu není automatické, kampaň dokončuje admin ručně.

## 8. Monetizace a obchodní model

- MVP **obchodní model neimplementuje** (s. 95).
- **Navržené možnosti:** provize z úspěšně vybraných kampaní **3–8 %** (včetně platebních poplatků, „v souladu s praxí“, např. Kickstarter 5 % + 3–5 % za platby); **prémiová vizibilita pro sponzory**; **institucionální partnerské smlouvy** se školami a svazy.
- Teorie (s. 40): donation platformy mívají nižší nebo dobrovolné poplatky a příspěvek na provoz (tip), Hithit bere procento z úspěšných kampaní.
- **Neziskovost, právní forma provozovatele** (s.r.o. / spolek / nadační fond / o.p.s.), tipy, rozpočet provozu, unit economics, odhad trhu, go-to-market a řešení problému „cold start“ dvoustranné platformy (síťové efekty jsou popsány jen teoreticky, s. 42) **v práci chybí**.

## 9. Kritické postřehy (pro oponenturu a další návrh)

**Metodologie a validita**
- Chybí explicitní výzkumné otázky a hypotéza. Závěr, že prototyp „prokazuje životaschopnost“ (abstrakt), nemá oporu: neproběhla žádná validace s uživateli (talenti, rodiče, dárci, firmy, školy), žádný průzkum poptávky ani usability test. MVP podle Riese má sloužit k učení od uživatelů, tady slouží jen k technické demonstraci.
- Komparativní analýza je mělká. Hodnocení je binární (✗), vychází jen ze stránek „jak to funguje“ a chybí poplatky v číslech, ověření ToS a věkové limity. Zjištění „žádná platforma neřeší ochranu nezletilých“ je zavádějící: Kickstarter, Hithit, Startovač a další mají v podmínkách zakladatele 18+ a GoFundMe pracuje s modelem organizátor/beneficient. **Vyloučení nezletilých je samo ochranným mechanismem.** Chybí relevantní konkurence: Darujme.cz, Znesnáze21, nadační portály, sportovní crowdfundingové platformy v zahraničí (např. platformy typu „Make a Champ“/„RallyMe“), Patreon-like CZ služby a také Talentium či Mensa jako agregátory příležitostí.
- Citační nekonzistence: odkazy v textu kap. 3.5 neodpovídají seznamu (UK Sport citován jako [46, 47], v seznamu [42, 43]; Erasmus+ [47] vs. [46–48]; Brisbane [48, 49] vs. [44, 45]; Harvard [43, 44] vs. [38–40]; Finsko [39, 40] vs. [35, 36]).

**Právní slabiny (zásadní)**
- **Potvrzení o daru pro daňový odpočet:** odpočet podle § 15 odst. 1 ZDP (FO) i § 20 odst. 8 (PO) lze uplatnit jen u darů vymezeným příjemcům (obce, kraje, právnické osoby se sídlem v ČR na vymezené účely jako věda, vzdělávání, kultura, školství, tělovýchova a sport, některé FO, např. osobám se zdravotním postižením, a další). **Dar fyzické osobě – talentovi – obecně odčitatelný není.** Tvrzení, že PDF „naplňuje náležitosti § 15/20“, je tedy věcně chybné. Funkce může klamat dárce (hrozí doměření daně). Řešením by byl příjemce v podobě právnické osoby, např. nadačního fondu nebo spolku provozovatele, který dary přijímá a účelově je přerozděluje.
- **Kdo je příjemcem daru:** dar je majetkem dítěte. Rodič jeho jmění jen spravuje (OZ § 896 a násl., u neběžných záležitostí může být nutné přivolení soudu podle § 898). Výplata „na peněženku zástupce“ z peněz dělá majetek zástupce, což je právně opačně, než práce tvrdí. Citovaný rozsah „§ 31–35 OZ“ je nepřesný (§ 32–35 upravují spíš výdělečnou činnost a pracovní jednání), relevantní je rodičovská odpovědnost a správa jmění dítěte (§ 858 a násl., § 892, § 896–900).
- **Guardian systém je volitelný a neověřený.** Nezletilý může bez zástupce zaregistrovat účet, přijmout podmínky, souhlasit s GDPR (i pod 15 let, v rozporu s čl. 8 GDPR, resp. § 7 z. č. 110/2019 Sb.), zveřejnit podobiznu a spustit kampaň. „Zástupcem“ může být libovolný účet, bez ověření rodičovství a bez kontroly věku zástupce. Věk je čistě deklarativní a lze ho změnit.
- **Regulace plateb:** předplacená interní peněženka s uloženými zůstatky je typicky **elektronické peníze** nebo držení peněz klientů, tedy licence EMI/PI od ČNB. Práce to sama v teorii popisuje (s. 56), ale architekturu (wallet + interní výplaty) tomu nepřizpůsobila. Rozpor mezi s. 79 („AML řešeno licencovanou institucí“) a realitou (žádná integrace). Chybí úvaha o modelu, kdy peníze vůbec nedrží platforma (přímé platby přes PSP s marketplace/split účtem, např. Stripe Connect, nebo Comgate na účet příjemce či nadačního fondu).
- Nezmíněno: zdanění bezúplatného příjmu u talentu (osvobození jen u příbuzných nebo příležitostných příjmů do limitu; bývalá „darovací daň“), zákon o veřejných sbírkách, **DSA** (notice-and-action, moderace, ochrana nezletilých online, čl. 28), obchodní podmínky a spotřebitelské právo u odměn (reward = koupě?), účetnictví provozovatele, odpovědnost za podvodné kampaně, uchovávání dat a retence, DPIA (zpracování údajů dětí ve velkém rozsahu, nejspíš povinná), práva subjektů (výmaz, export – neimplementováno), cookies a ePrivacy.

**Produktové mezery**
- **Model uvolnění prostředků není definován.** Výplata proběhne vždy (keep-it-all) a ručně adminem. Chybí all-or-nothing, refundace, vrácení peněz při zamítnutí, smazání nebo podvodu, výběr na bankovní účet a limity.
- **Transparentnost využití prostředků:** teorie ji označuje za klíčový faktor důvěry, ale chybí rozpočet kampaně, milníky, povinné reporty, doklady a hodnocení dárců. Profilové „aktuality“ nejsou vázány na kampaň.
- **Dlouhodobá a opakovaná podpora** (předplatné či „patronát“) chybí, ačkoli teorie zdůrazňuje udržitelnost rozvoje a Patreon jako inspiraci.
- **Institucionální vrstva** (školy, kluby, trenéři a mentoři jako verifikátoři či garanti) zůstala jen v doporučeních. Verifikovaný odznak ani doporučení mentora neexistují.
- **Bezpečnost dětí:** veřejné profily nezletilých s fotkami a volitelně veřejný kontakt, posty bez moderace, žádné nahlašování, partnerské žádosti od kohokoli kýmkoli (riziko groomingu), žádná omezení komunikace dospělý–dítě ani rodičovský dohled.
- Odměny se nijak nesledují (plnění a dodání). Chybí komentáře a Q&A, notifikace, sdílení, analytika i role partnera, zástupce a firmy jako typů účtů.
- Partnerský modul je jen „kontaktní formulář s PDF“: bez smlouvy, bez rozlišení dar/sponzoring (DPH, protiplnění) a bez toku peněz.

**Technické slabiny**
- Token v localStorage je zranitelný XSS. Cookie pro middleware bez HttpOnly/SameSite (neuvedeno), kontrola role na edge je nejasná (spoofovatelná cookie?). Token je 30denní bez rotace, chybí CSRF, password policy, lockout a 2FA (u adminů). Místo NestJS Guards a dekorátorů se v každém handleru volá helper (riziko zapomenutí). `SESSION_SECRET` se nepoužívá.
- Globální rate limit 20 req/min/IP je pro SPA příliš přísný a za NATem (škola) problematický. Pro login je naopak málo cílený.
- SQLite pro finanční data a souběh. Tvrzení o konzistenci „i při paralelních požadavcích“ (check-then-update stavů) není doložené. Peníze jsou v celých Kč (INT), bez ledgeru a double-entry, `currentAmount` denormalizován bez rekonciliace. Neměnnost CampaignPayout se nevynucuje.
- Deadline vynucuje jen frontend. Neplatí, že backend odmítne dar po deadlinu (T06 testuje jen UI). Chybí automatické uzavírání (cron) a stav EXPIRED.
- Testy: počet ani pokrytí neuvedeny, chybí integrační a E2E testy a CI. Teorie testů je tak širší než praxe.
- Nekonzistence: 28 endpointů v tabulkách vs. „35+“ (s. 93); stavový automat na s. 57 bez DELETED; F2.5 bez odpovídajícího endpointu „request changes“; Tab. 1 „Kickstarter: základní kontrola“ vs. Tab. 9 „Automatický“; odkaz 4.6.4 → 3.10.2 místo 3.10.3; guardian a partnerství chybí ve FR, a přesto se tvrdí „všechny FR splněny“; „produkčně připravená aplikace“ (závěr, s. 97) vs. dlouhý seznam chybějících produkčních prvků.
- Přístupnost (WCAG), i18n (jen CZK a čeština), SEO u dynamických stránek, ukládání souborů a obrázků (kde? limity? skenování?), zálohy, logování a monitoring, audit log admin akcí: nic z toho práce neřeší.

**Co by oponent napadl nejspíš:** (1) daňová (ne)uznatelnost darů FO, tedy nefunkční hlavní „regulatorní“ feature; (2) výplata dětských peněz na účet rodiče a nepovinný, neověřený guardian systém; (3) virtuální peněženka vs. zákon o platebním styku a e-money; (4) žádná validace s uživateli, takže „životaschopnost“ není prokázána; (5) chybějící transparentnost využití prostředků, i když je v teorii klíčová; (6) bezpečnost tokenů a souběh v SQLite; (7) zúžená a místy nepřesná komparace i citace.
