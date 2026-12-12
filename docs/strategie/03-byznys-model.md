# 03 – Byznys model: co prodáváme, komu a jestli to uživí

> Navazuje na: [05 – Právo a rizika](05-pravo-a-rizika.md) (právní forma je pro byznys model zásadní) a [04 – Trh a go-to-market](04-trh-a-go-to-market.md).
> Čísla s označením **[ODHAD]** jsou kvalifikované odhady, ne ověřená data. Zdroje jsou v [podklady/A-reserse-trh-pravo.md](podklady/A-reserse-trh-pravo.md).

## TL;DR

1. **Platforma postavená jen na provizi z darů talentům vydělá málo.** Donio (vlastní ho Nadace Livesport) bere u dobročinných sbírek 0 %. **Odhad: talentům se přes platformu v 1. roce vybere 3–10 mil. Kč** (to je objem darů, ne náklady). 5% provize z toho = **150–500 tis. Kč příjmu platformy za rok**. Na provoz bez mezd to stačí (náklady roku 1 jsou cca 100–300 tis. Kč, viz §4.3), na výplaty ne.
2. **Peníze jsou u firem a institucí, ne u dárců.** Firmy v ČR darují ročně kolem 6,7 mld. Kč a sport mezi jejich nejčastější účely patří. Prodávat se tedy bude **„talentový program na klíč“ pro firmy (CSR)** a **white-label pro svazy a kraje**. Dárci (B2C) jsou kanál, kterým se tyto programy plní, ne hlavní zdroj příjmu.
3. **Struktura po etapách:** na začátku **jen s.r.o.** (vy dva jako společníci) a peníze jdou **přímo z účtu dárce na účet příjemce** (rodič, dítě nebo klub). Platforma peníze nedrží a vydělává na dobrovolném tipu a B2B. **Nadační fond až později**, pokud bude potřeba odečitatelný dar i u talentů bez klubu, nebo pokud ho budou chtít firmy. Detail v §3 a §3a.
4. **Ziskovost:** protože oba pracujete zadarmo za podíl, jsou náklady nízké a projekt může být **na nule už v roce 1**. Zisk, ze kterého by šly výplaty, ale vzniká až s B2B (rok 2–3). Na **2 vývojáře na plný úvazek** vychází strop zhruba v roce 3, a to jen v optimistické variantě (tržby kolem 5–6,5 mil. Kč). Pomůže granty, inkubátor a hlavně **zaplacený pilot od firmy nebo svazu ještě před velkým vývojem**.
5. Kontrolní bod: **dokud nemáte alespoň jednoho platícího B2B zákazníka nebo podepsaný pilot, nedávejte do toho plné úvazky.**

---

## 1. Hodnota pro jednotlivé strany (value proposition)

| Strana | Bolest | Co jí Talent Fund dá | Platí? |
|---|---|---|---|
| **Talent (dítě nebo student) a rodič** | Drahé soustředění, vybavení, startovné, nástroj, cesta na soutěž. Nevědí, jak si o peníze říct, a stydí se „žebrat“. | Ověřený profil (svaz, klub nebo škola), kampaň s rozpočtem, sdílení, bezpečné přijetí peněz přes fond, žádné zdanění ani administrativa | **Ne** (0 % povinná provize je nutnost kvůli reputaci i konkurenci) |
| **Dárce – jednotlivec** (rodina, sousedé, fanoušci, absolventi klubu) | Neví, jestli je talent skutečný a kam peníze půjdou | Ověření talentu, rozpočet a reporting využití, **odečitatelný dar** (přes fond) | Dobrovolný příspěvek na provoz („tip“) |
| **Firma (CSR, HR, marketing)** | Chce lokální a sympatické příběhy, měřitelný dopad, ESG reporting a zapojení zaměstnanců. Sponzorovat jednotlivce je administrativně nepohodlné. | Talentový program na klíč: matching fond, výběr talentů podle regionu a oboru, reporting, příběhy, eventy, zaměstnanecké dárcovství, daňově uznatelné dary | **Ano – hlavní příjem** |
| **Sportovní svaz, kraj, nadace, ZUŠ, AMAVET** | Mají talenty, ale ne peníze ani nástroj na fundraising. Ruční agenda stipendií. | White-label „Fond talentů svazu/kraje“, ověřování, workflow schvalování, výkazy | **Ano** (licence a implementace), případně přes sponzora |

## 2. Zdroje příjmů a ceník (návrh)

Seřazeno podle realističnosti. Ceny jsou výchozí návrh k ověření v rozhovorech se zákazníky.

### 2.1 B2B: „Talentový program“ pro firmy – jádro byznysu

| Balíček | Obsah | Cena / rok [ODHAD] |
|---|---|---|
| **Starter** | Firemní stránka programu, matching darů do regionu nebo oboru (matching fond hradí firma navíc, jde přes nadační fond), čtvrtletní report | 60–100 tis. Kč + matching fond |
| **Partner** | Starter + adopce 3–10 talentů, zaměstnanecké dárcovství (firma zdvojnásobí dar zaměstnance), PR podklady (příběhy, foto se souhlasem zástupce), ESG/CSRD výstup | 150–300 tis. Kč + fond |
| **Generální partner kategorie** | Exkluzivita v kategorii nebo kraji („Talenty Moravskoslezského kraje s XY“), event s talenty, branding | 400 tis.–1 mil. Kč + fond |

Důležité:
- **Platba za software a servis jde do s.r.o.** (faktura s DPH). **Matching fond jde jako dar do nadačního fondu**, firma si ho odečte podle § 20 odst. 8 ZDP. Tyto dva toky se nesmí míchat.
- Matching fond je zároveň nejsilnější nástroj proti „cold startu“: první kampaně dosáhnou cíle díky firemnímu zdvojení.

### 2.2 White-label a SaaS pro instituce

- **Svaz, kraj nebo nadace:** licence 50–300 tis. Kč za rok + implementace 30–150 tis. Kč (vlastní doména nebo subdoména, logo, vlastní kategorie, schvalovací role pro svaz).
- Varianta „zaplatí sponzor“: licenci svazu uhradí firemní partner a svaz dostane nástroj zdarma. To se obvykle prodává lépe.
- Technicky to vyžaduje **multi-tenancy** (organizace, role verifikátora), viz [02 – Technický plán](02-technicky-plan.md).

### 2.3 Dobrovolný příspěvek dárce (tip)

- Model Donio, GoFundMe a Zeffy: při daru se nabídne „přidejte X % na provoz platformy“ (předvyplněno např. 8 %, lze změnit na 0).
- V praxi to dává **2–5 % objemu darů** [ODHAD]. Tip náleží provozovateli. Právně a účetně je potřeba ho od daru oddělit (u fondu jako dar na provoz, nebo jako platba s.r.o.). Konkrétní variantu potvrdí daňový poradce.

### 2.4 Doplňkové (později)

- **Sponzorský marketplace (NIL-like):** firma platí talentu nebo klubu za obsah a zmínky, platforma si bere 10–15 %. Jde o **sponzoring, ne dar** (smlouva, DPH, příjem rodiny nebo klubu), proto ne v MVP. Je to dobrá diferenciace a navazuje na existující partnerský modul.
- **Affiliate** (vybavení, kempy, kurzy): marginální, ale bez námahy.
- **Prémiová viditelnost kampaní:** u dětí **nedoporučuji** („kdo zaplatí, ten je vidět“ je reputační bomba). Případně jen pro kluby.

### 2.5 Co NEdělat

- **Povinná provize z dětských sbírek 5–9 %:** konkurence má 0 %, médiím by to stačilo na titulek „platforma si bere z peněz pro děti“.
- **Interní peněženka s předplacenými zůstatky:** vyžaduje licenci ČNB (e-money / platební instituce), viz doc 05.

## 3. Struktura: neziskovka, firma, nebo obojí?

| Varianta | Pro | Proti | Verdikt |
|---|---|---|---|
| **Jen s.r.o.** | Rychlé, investovatelné, jednoduché podíly | Dar s.r.o. ani přes ni jednotlivci **nejde odečíst**. S.r.o., která přijímá a přeposílá peníze, naráží na zákon o platebním styku a vypadá „ziskově na dětech“. | ❌ samotné ne |
| **Jen nadační fond** | Důvěra, odečitatelné dary, granty pro NNO, veřejná sbírka | Nelze rozdělit zisk ani dát podíl kolegovi, investor nevstoupí, je potřeba hlídat správní náklady. Vývojáře lze platit jen jako náklad. | ⚠️ ok pro „hobby/impact“ variantu |
| **Nadační fond + s.r.o. (doporučeno)** | Fond = důvěra + daně + sbírka. S.r.o. = IP, B2B tržby, podíly, případný investor nebo exit (např. Donio/Livesport, Sazka, banka). | Dvě účetnictví, smlouva fond–s.r.o. musí být za **tržní cenu a veřejná** (jinak to vypadá jako vyvádění darů), střet zájmů ve správní radě | ✅ |
| Zapsaný ústav / spolek / o.p.s. | Mohou vedlejší činnost | Pomalé, nevhodné pro investora, bez výhody oproti fondu | ❌ |

**Doporučené uspořádání:**
- **Talent Fund, nadační fond.** Správní rada: oba zakladatelé + 1 nezávislá osobnost (sport nebo vzdělávání) + později zástupce partnera. Statut: podpora rozvoje talentované mládeže ve sportu, vědě a umění, limit správních nákladů, pravidla pro nadační příspěvky (účelové, ideálně proti fakturám nebo dokladům). Revizor.
- **Talent Fund Technologies s.r.o.** Vy dva 50/50 (nebo podle vkladu práce), **vesting 4 roky s 1letým cliffem** sepsaný v zakladatelské dohodě (co když jeden odejde?). Vlastní kód a značku.
- **Licenční smlouva:** fond platí s.r.o. např. fixní poplatek + 3–5 % z objemu zpracovaných darů. To je zároveň „provize“, ale **z pohledu dárce transparentní a vykázaná** ve výroční zprávě fondu. Případně fond neplatí nic a s.r.o. se živí jen B2B a tipy. To je čistší pro PR.
- **Ochranná známka** „Talent Fund“ (ÚPV, případně EUIPO): ověřit kolize. Název je obecný a podobné značky existují (např. investiční fondy), proto zvážit i jiné, distinktivnější jméno.

## 3a. Jak konkrétně tečou peníze (model „přímo na účet“, bez fondu)

| Tok | Odkud → kam | Čí je to příjem | Poznámka |
|---|---|---|---|
| Dar na kampaň | Dárce → účet příjemce (rodič / dítě / klub), QR platba s VS | Příjemce | Platforma jen čte a zobrazuje „vybráno“. Neúčtuje to, nedaní to, nedrží to. |
| Dobrovolný tip | Dárce → účet **s.r.o.** (zvlášť, QR nebo karta přes bránu) | **s.r.o.** (tržba) | Např. „přidejte 50 Kč na provoz“. Jediný příjem s.r.o. z B2C. |
| B2B program | Firma → **s.r.o.** (faktura) | **s.r.o.** | Software, reporting, správa programu |
| Matching firmy | Firma → přímo příjemci (klubu/rodiči), podle pravidel programu | Příjemce | Firma si odečte jen dar PO (klub). s.r.o. jen eviduje a reportuje. |
| White-label licence | Svaz/kraj → **s.r.o.** | **s.r.o.** | |
| Náklady | s.r.o. → hosting, účetní, advokát, brána (jen u tipů) | | |
| Zisk | s.r.o. → vám dvěma | | Podíl na zisku (dividenda) podle podílů, nebo později mzdy |

**Příklad 1 dar:** dárce pošle 1 000 Kč na účet rodiče plavce + 50 Kč tip na účet s.r.o. Plavci přijde celých 1 000 Kč (QR platba je bez poplatků) a s.r.o. má tržbu 50 Kč.

**Varianta s provizí místo tipu:** při přímém modelu ji nelze strhnout z daru (peníze jdou mimo vás). Šlo by to jen fakturou příjemci po kampani (nevymahatelné a nepopulární) nebo přes platební bránu se split platbou. **Proto tip.**

### Práce zadarmo za podíl – co si ošetřit
- **Zakladatelská (společnická) dohoda hned teď**, i před založením s.r.o.: podíly (např. 50/50), **vesting** (podíl se „odpracovává“ např. 4 roky, cliff 1 rok, takže když jeden po půl roce odejde, nedrží polovinu firmy), rozhodování, co když se neshodnete, zákaz konkurence, a hlavně **převod autorských práv ke kódu na s.r.o.** (kód teď patří vám jako jednotlivcům).
- **Kdy založit s.r.o.:** nejpozději před prvním příjmem (tip, B2B) a před veřejným spuštěním (podmínky musí mít provozovatele). Náklady: založení cca 5–15 tis. Kč, účetní 2–5 tis. Kč měsíčně.
- **Evidence vložené práce** (hodiny, funkce) se hodí pro případného investora i pro férové řešení při odchodu.
- Výplata: dokud není zisk, nic. Pak buď **podíl na zisku** (15 % srážková daň, bez odvodů), nebo **mzda/DPP** (náklad firmy). Na začátku je jednodušší podíl na zisku.

## 4. Finanční model (3 roky, CZK) [ODHAD]

### 4.1 Předpoklady
- Průměrná úspěšná kampaň 30 tis. Kč, průměrný dar 500 Kč, tip v průměru 3 % objemu darů.
- Náklady na platby: QR/okamžité platby téměř 0 %, karty přes bránu cca 1–2 %. **Hradí je dárce nebo fond, ne s.r.o.**
- Vývojář na plný úvazek cca 100–150 tis. Kč měsíčně včetně odvodů (1,2–1,8 mil. Kč za rok).

### 4.2 Scénáře

| | Rok 1 (pilot) | Rok 2 (svaz/kraj + firmy) | Rok 3 (škálování CZ+SK) |
|---|---|---|---|
| Objem darů (GMV) | 3–10 mil. | 15–40 mil. | 40–100 mil. |
| Tipy (3 % GMV) | 0,1–0,3 mil. | 0,45–1,2 mil. | 1,2–3 mil. |
| B2B firmy | 1–2 × 100 tis. = 0,1–0,2 mil. | 3–5 × 200 tis. = 0,6–1 mil. | 5–10 × 200 tis. = 1–2 mil. |
| White-label | 0 | 1–2 × 150 tis. = 0,15–0,3 mil. | 2–4 × 150 tis. = 0,3–0,6 mil. |
| **Tržby s.r.o. celkem** | **0,2–0,5 mil.** | **1,2–2,5 mil.** | **2,5–5,6 mil.** |
| Granty a inkubátor (mimo tržby) | 0,2–1 mil. | 0–2 mil. | – |

### 4.3 Náklady podle režimu týmu

| Režim | Roční náklady | Komentář |
|---|---|---|
| **A) Oba zadarmo za podíl** (bez mezd) – **váš aktuální plán** | **0,1–0,3 mil. Kč** (jen s.r.o., bez fondu) | Hosting 0–3 tis./měs. (free tiery), účetní 2–5 tis./měs., advokát jednorázově 30–80 tis. (posudek k tokům peněz a podmínkám), založení s.r.o. 5–15 tis., doména, případně agregátor bankovních dat, marketing 20–50 tis. S fondem navíc cca +50–100 tis./rok. |
| **B) Jeden na plný úvazek, druhý částečně** | 1,8–2,5 mil. Kč | Realistické od roku 2, pokud bude pilot úspěšný |
| **C) Oba na plný úvazek + part-time fundraiser** | 3,5–4,5 mil. Kč | Udržitelné jen v horní části scénáře roku 3 |

**Závěr:** v režimu A (oba zadarmo) stačí na pokrytí nákladů v roce 1 tipy (3 % z 3–10 mil. = 90–300 tis.) a 1 malý B2B pilot. Projekt tedy **nemusí být prodělečný**, jen zatím nikoho neuživí. Do režimu B přejít **až po podpisu 2–3 B2B smluv**. Režim C dává smysl až při expanzi (SK, white-label do zahraničí) nebo s investorem či strategickým partnerem.

### 4.4 Je to „prodělečné“?
- **Jako čistý B2C dárcovský portál ano.** Je to stejný byznys jako Donio, a ten financuje mediální skupina.
- **Jako B2B nástroj pro CSR a instituce, ke kterému patří dárcovská vrstva, ne.** Jde ale o **malý, stabilní byznys** (jednotky milionů Kč ročně v ČR), ne o startup pro rizikový kapitál. Větší potenciál vzniká, až:
  1. se white-label prodá do zahraničí (svazy a nadace v SK, PL, AT, DE), nebo
  2. se vybuduje sponzorský marketplace (NIL-like), nebo
  3. platformu koupí strategický hráč (Livesport/Donio, Sazka, banka s CSR programem, telco).

## 5. Financování rozjezdu

Pořadí podle dostupnosti pro čerstvého absolventa:
1. **Univerzitní inkubátor** (ČZU má inkubátor/technologický transfer, dál xPORT VŠE, ČVUT ICTU, JIC Brno): mentoring, kontakty a malé granty. Diplomka je dobrá vstupenka.
2. **Nadace Vodafone – Laboratoř** (tech s dopadem), **Impact First** (impact investoři), **Fórum dárců** (síť a know-how).
3. **CzechInvest – předinkubace a Technologická inkubace:** sledovat nové výzvy, poslední skončila v lednu 2026.
4. **TA ČR (program SIGMA)** ve spolupráci s univerzitou, např. výzkum „efekt ověření talentu na konverzi darů“. Tím by se rovnou splnilo doporučení z diplomky (empirická validace).
5. **Zaplacený pilot (pre-sale):** firma zaplatí program na rok dopředu. Nejcennější peníze, protože zároveň validují poptávku.
6. **Erasmus+ Sport** (projekty spolupráce) přes svaz nebo NNO partnera, delší horizont.
7. **Strategický partner nebo andělský investor** až po pilotu, do s.r.o.

## 6. Klíčové metriky (KPI)

| Oblast | Metrika | Cíl pilotu |
|---|---|---|
| Nabídka | Počet ověřených talentů s kampaní | 30–80 |
| Úspěšnost | % kampaní, které dosáhnou cíle | ≥ 60 % |
| Dárci | Průměrný dar, dárců na kampaň, % opakovaných dárců | 500 Kč / 40 / 15 % |
| Monetizace | % dárců, kteří přidají tip, a průměrná výše tipu | ≥ 30 % / 3 % GMV |
| B2B | Počet platících partnerů, prodloužení smlouvy | ≥ 2, prodloužení ≥ 1 |
| Důvěra | Počet nahlášených problémů a sporů, vratky | ~0 |
| Náklady | CAC kampaně (čas a marketing na jednu úspěšnou kampaň) | < 1 500 Kč |

## 7. Validace před dalším vývojem (doporučené pořadí)

1. **15–20 rozhovorů** (2–3 týdny): 5 svazů nebo klubů (drahé sporty: šerm, krasobruslení, jachting, lezení, tenis, triatlon), 5 rodičů talentů, 5 CSR manažerů, 2 krajské úřady (oddělení sportu/školství), 1–2 ZUŠ nebo AMAVET. Hlavní otázka pro B2B: *„Kolik byste za to zaplatili a z jakého rozpočtu?“*
2. **Landing page + waitlist** se dvěma CTA („Jsem talent/rodič“, „Jsem firma/svaz“) a měřením zájmu.
3. **Letter of Intent** od 1 svazu a 1 firmy. Pak teprve plný vývoj produkční verze (viz [06 – Release plán](06-release-plan.md)).
