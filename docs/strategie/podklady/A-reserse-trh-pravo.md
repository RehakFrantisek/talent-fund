# Talent Fund – tržní, právní a obchodní rešerše (stav k 12/2026)

**Legenda ověření:** [OVĚŘENO] = potvrzeno ve zdroji při této rešerši (URL uvedena); [ZNALOST] = vychází ze znění zákona / obecně známé praxe, bez čerstvého ověření textu v této rešerši; [ODHAD] = vlastní kvalifikovaný odhad. Před investičními nebo právními rozhodnutími nechat body 2 a 3 potvrdit advokátem (platební styk + veřejné sbírky) a daňovým poradcem.

---

## 0. Shrnutí v 10 bodech

1. Dominantní český hráč pro dárcovské sbírky jednotlivců je **Donio** (Donio s.r.o., od 9/2024 vlastněn Nadací Livesport, tedy sportovně-mediální skupinou). Bere 0 % provizi u dobročinných sbírek a živí se dobrovolným „dýškem“ dárců. Sbírky pro mladé sportovce na Doniu už dnes běžně existují. To je hlavní konkurenční hrozba.
2. Talent Fund nekonkuruje cenou (0 % nepřebije). Může se odlišit **specializací a důvěrou**: ověřování talentu (svaz/klub/škola), schválení zákonným zástupcem, rozpočtem talentu (vybavení, soustředění, startovné), reportingem pro firmy a fungováním napojeným na svazy a kraje (B2B2C).
3. **Kritický daňový fakt:** dar přímo fyzické osobě, tedy sportovci nebo talentu, **není odečitatelný** od základu daně podle §15 odst. 1 ani §20 odst. 8 ZDP. Výjimkou jsou jen úzké zdravotní případy (poživatel invalidního důchodu, zdravotnické prostředky). Funkce „automatické potvrzení o daru pro odpočet“ funguje **jen** tehdy, když příjemcem je právnická osoba se sídlem v ČR se sportovním, vzdělávacím, kulturním nebo vědeckým účelem: klub, nadační fond. Z toho plyne doporučená hybridní struktura **nadační fond + s.r.o.**
4. Dárcovský crowdfunding **nespadá** pod EU nařízení ECSP 2020/1503, které se týká jen investičního a úvěrového crowdfundingu [OVĚŘENO]. Držení cizích peněz („virtuální peněženka“) ale téměř jistě je **platební služba** podle zákona 370/2017 Sb. Doporučení: nedržet peníze, použít licencovanou platební instituci v marketplace režimu (Stripe Connect, Adyen for Platforms, Mangopay, případně ČR brány s „split payment“).
5. Výjimka „obchodního zástupce“ podle PSD2 a ZPS **nepomůže**, pokud platforma jedná za plátce i příjemce. ČNB to výslovně uvádí u online tržišť (stanovisko RS2024-31) [OVĚŘENO].
6. Zákon o veřejných sbírkách 117/2001 Sb.: MV v roce 2020 akceptovalo model, kdy **Donio s.r.o. je pořadatelem osvědčené veřejné sbírky** [OVĚŘENO z fragmentu zápisu MV]. Talent Fund potřebuje vlastní právní strategii (viz §2.5).
7. Trh: dárcovství v ČR činí ~15,8 mld. Kč (2024) [OVĚŘENO], z toho individuální dárci ~3,6–4 mld. Kč. Online dárcovské platformy dohromady >1 mld. Kč ročně. Darujme.cz 451 mil. Kč (2024) [OVĚŘENO], Donio stovky milionů ročně.
8. Realistický GMV Talent Fundu: rok 1 3–10 mil. Kč, rok 2 15–40 mil. Kč, rok 3 40–100 mil. Kč [ODHAD]. Při 5% provizi to je 0,15–5 mil. Kč tržeb, tedy **samotná provize firmu neuživí**. Nutné je B2B: CSR balíčky, předplatné a white-label pro svazy, kluby a kraje.
9. Go-to-market: pilot s **jedním svazem nebo jedním krajem** a 1–2 firemními partnery (matching fund). Ne masový B2C launch proti Doniu.
10. Největší rizika: zneužití dětí a podvodné sbírky (reputace), regulatorní chyba v platbách, „Donio přidá kategorii Talenty za 1 sprint“ a závislost na grantech.

---

## 1. Konkurence

### 1.1 Česko a Slovensko

| Platforma | Provozovatel / forma | Model a poplatky | Fokus | Stav ověření |
|---|---|---|---|---|
| **Donio** (donio.cz, donio.sk) | Donio s.r.o.; založeno 2019 (David Procházka + Miton); 2023 převzal Livesport; od 9/2024 vlastní **Nadace Livesport** | Dobročinné sbírky: **0 % provize**, Donio hradí i bankovní poplatky; příjem z **dobrovolného příspěvku dárce** („dýšek“). Komerční (autorské) projekty: **9 %** do 200 tis. Kč, **8 %** pro 200–400 tis. Kč + DPH | Sbírky jednotlivců (zdraví, sociální, sport, zvířata), komerční projekty | [OVĚŘENO] https://www.lupa.cz/clanky/david-prochazka-donio-mame-350-aktivnich-sbirek-kolem-vanoc-je-daru-vic/ ; https://quasa.io/cs/media/donio-nebo-hithit-nulova-provize-neznamena-stejna-pravidla-kampane ; https://forbes.cz/darcovskou-platformu-donio-od-skupiny-miton-prebira-livesport/ ; https://donio.cz/podminky |
| **Darujme.cz** | **Nadace Via** (nadace) | Portál pro **registrované neziskovky** (ne pro jednotlivce), ověřování transparentnosti NNO. Poplatek: ve veřejných zdrojích jsem aktuální ceník nedohledal; historicky platilo procento z transakce hrazené NNO nebo dárcem. | NNO, firemní a zaměstnanecké sbírky. 2024: **217 tis. dárců, >451 mil. Kč** | Provozovatel a objem [OVĚŘENO] https://www.darujme.cz/o-darujme?lang=en ; poplatek [NEOVĚŘENO] |
| **Znesnáze21** | **Nadační fond pomoci** (Karel Janeček) | Při startu 0 % poplatků, fond ověřuje příběh. Sbírky jsou vedeny jako veřejná sbírka fondu, což dává daňovou výhodu. >100 mil. Kč vybráno | Lidé v nouzi (sociální, zdraví) | [OVĚŘENO] https://www.znesnaze21.cz/en/about-us ; https://cc.cz/projekt-znesnaze21-uz-na-pomoc-lidem-v-nouzi-vybral-pres-100-milionu-hlavni-sezona-prispevku-se-ale-nedostavila/ |
| **Hithit** | s.r.o.; 1/2025 prodán A. Bělíkovi (Keynes Money) | Odměnový crowdfunding typu „vše, nebo nic“. **9 %** do 200 tis. Kč, větší projekty individuálně. Celkem s bankovními poplatky ~10 % | Kreativní a produktové projekty; ~100 mil. Kč/rok | [OVĚŘENO] https://www.hithit.com/en/article/howMuchDoesItCost ; https://forbes.cz/hithit-meni-majitele-lidra-ceskeho-crowdfundingu-prebira-investicni-skupina-keynes-money/ |
| **Startovač** | s.r.o. | Odměnový, **5–9 %** (sekundární zdroj) | Kreativní projekty, kultura | [ČÁSTEČNĚ] https://www.fakturoid.cz/almanach/zacatky-podnikani/crowdfunding |
| **„Pomáhej pro…“ / další** | různé | Ve vyhledávání jsem nenašel relevantní aktivní platformu tohoto jména. Pravděpodobně jde o kampaňový název nebo okrajového hráče. | – | [NEOVĚŘENO] |
| **Slovensko** | Donio.sk (dominantní), projekt „Ukáž sa!“ (talenty k olympionikům) | Donio stejný model | Ukáž sa! je talent-scoutingový program, ne platforma | https://www.startitup.sk/mas-superschopnost-projekt-ukaz-sa-pomaha-mladym-talentom-vyrast-aj-na-olympionikov/ |

**Doklad, že talenty už jsou na Doniu** [OVĚŘENO]: sbírky typu „Kuba, 15letý plavec z Ostravy, reprezentant“ (https://donio.cz/podporakubovi), „Pomozte Patrikovi na mistrovství světa do Japonska“ (https://donio.cz/pomozte-patrikovi-na-mistrovstvi-sveta-do-japonska), „Podpořme malou skladatelku Zoiku“ (https://donio.cz/podporme-malou-skladatelku-zoiku), „Dostaňme Sebastiána z Luníka IX do Brazílie“ (https://donio.sk/dostanme-sebastiana-z-lunika-ix-do-brazilie) nebo profil TJ Sokol (https://donio.cz/tjsokolvelkyosekprofil). **Poptávka tedy existuje a Donio ji dnes obsluhuje bez specializace.**

### 1.2 Firemní nadace a granty (nepřímá konkurence, zároveň potenciální partneři)

- **Nadace ČEZ**: 2 354 projektů v roce 2025 [OVĚŘENO] https://www.cez.cz/cs/pro-media/tiskove-zpravy/v-roce-2025-nadace-cez-podporila-rekordnich-2-354-projektu-231907 . Grant Podpora regionů (celoroční, i aktivity dětí a mládeže), Oranžové hřiště, zaměstnanecké granty. Podporuje **organizace a kluby, ne jednotlivce** (např. 250 tis. Kč házenkářské akademii v Plzni) https://www.cez.cz/cs/pro-media/tiskove-zpravy/nadace-cez-podporila-mladeznicke-tymy-hazenkaru-v-plzni-240325 . Zajímavá je mechanika „vyšlapali mladí sportovci pro organizace“ (aplikace EPP – Pomáhej pohybem), tedy firemní matching, ze kterého se lze inspirovat.
- **Nadace Kooperativy, Nadace O2, Nadace Vodafone, Sazka (Sazka Champs), Nadace Agrofert, Nadace Livesport**: CSR programy pro sport a mládež. Konkrétní „talentový“ program Nadace Kooperativy jsem neověřil. Sazka Champs je přímo program podpory mladých sportovců (https://www.denik.cz/spolecnost/sazka-champs/), tedy relevantní konkurent i partner.
- **Státní podpora**: NSA – **Můj klub** (dotace na sportující děti a mládež přes kluby; v roce 2026 posun soutěžní úrovně na věk 12–18) https://czechdance.org/wp-content/uploads/2025/11/Svazy-seminar-30_10_2025_mujklub.pdf ; programy sportovních center mládeže a svazů; kraje mají vlastní dotace pro talenty. Univerzity dávají sportovní stipendia.
- **Fond ohrožených dětí** je sociálně-právní NNO, se sportovními talenty nesouvisí. Nepovažuji ho za konkurenci [ZNALOST].

### 1.3 Svět – platformy pro sportovce a talenty

| Platforma | Model | Poplatky | Pozn. |
|---|---|---|---|
| **GoFundMe** | Obecný crowdfunding, kategorie Sports | **0 % platforma** + transakční poplatek (US 2,9 % + 0,30 USD, AU 2,2 % + 0,30) + dobrovolný tip | [OVĚŘENO] https://www.gofundme.com/c/blog/gofundme-fees . V ČR lze darovat, organizátoři z ČR podle mých znalostí podporováni nejsou [ZNALOST]. |
| **Pledge Sports** (UK/IE) | Specializovaný crowdfunding pro sportovce, kluby a akce | **5–8 %** z vybraného | [OVĚŘENO] https://www.pledgesports.org/faq/does-pledgesports-charge-a-fee-for-this-service/ . Nejbližší analog Talent Fundu. Byl dlouho malý, což ukazuje limity čistě B2C niche. |
| **RallyMe** (US) | Crowdfunding pro sportovce a týmy (olympijské sporty) | neověřeno | https://bouncewatch.com/company/rallyme . Spolupracoval s US svazy (USA Swimming apod.) [ZNALOST]. To je model „platforma pro svaz“. |
| **MakeAChamp** | Crowdfunding sportovců | neověřeno | https://www.capterra.com/p/275669/MAKEACHAMP/ |
| **Givebutter / Zeffy / 99Pledges / RallyUp** (US) | Fundraising pro týmy a kluby | Givebutter 0 % s tipy nebo 3 % bez tipů + 2,9 % + 0,30; 99Pledges 0 % + 3,49 % + 0,49; Zeffy 0 % (jen tipy) | [OVĚŘENO] https://givebutter.com/blog/fundraising-platforms-for-sports-teams . **Trend: platformní fee tlačený k nule, monetizace přes tipy a SaaS.** |
| **Patreon** | Předplatné fanoušků tvůrcům | **10 %** pro nové tvůrce od 8/2025 + zpracování plateb | [OVĚŘENO] https://support.patreon.com/hc/en-us/articles/36426991446797 . Model „pravidelný podporovatel“ je relevantní pro talenty. |
| **Kickstarter** | Odměnový | 5 % + platby (3–5 %) | Tvůrci z ČR podle mých znalostí nejsou podporováni [ZNALOST]. |
| **Pursu, „I Am Athlete“, „Fund my athlete“** | – | Ve vyhledávání jsem nic relevantního nenašel. Jde o malé nebo zaniklé projekty, případně jinak pojmenované. | [NEOVĚŘENO] |
| **US NIL platformy** (Opendorse, NIL Store, INFLCR) | Marketplace sponzorských dealů pro univerzitní (a v ~40 státech i středoškolské) sportovce | provize z dealů, SaaS pro školy | Trh NIL 2026/27 až **4,5 mld. USD** (Opendorse) https://www.footballscoop.com/2026/06/25/opendorse-tabs-nil-market-more-than-4-billion-50-percent-increase . V Evropě analog NIL neexistuje. Inspirace pro **modul firemních partnerů**: firma „sponzoruje“ talent výměnou za obsah a zmínky. |

### 1.4 Skutečná konkurenční výhoda a hrozby

**Co Donio nemá a Talent Fund může mít** (obhajitelné, ale ne napořád):
- **Ověření talentu** třetí stranou (svaz, klub, trenér, škola, ZUŠ, AMAVET), tedy „verified talent“ odznak. Donio ověřuje příběh, ne výkonnost.
- **Workflow pro nezletilé**: souhlas a schválení výplaty zákonným zástupcem, účelové čerpání (faktury za soustředění a vybavení místo hotovosti). To snižuje riziko zneužití a zvyšuje důvěru firem.
- **Struktura s daňovým odpočtem** přes nadační fond (Donio u sbírek jednotlivců odpočet negarantuje; Znesnáze21 ano díky nadačnímu fondu). Pro firmy je to zásadní argument.
- **B2B modul**: CSR reporting, matching fondy, zaměstnanecké dárcovství pro sport a talenty, white-label pro svaz nebo kraj.
- **Datová vrstva**: profil talentu v čase (výsledky, rozpočet, milníky), na který lze navázat sponzoring à la NIL.

**Hrozby:**
- **Donio + Nadace Livesport** jsou vlastněné sportovně-mediální skupinou s obrovským dosahem (Livesport, Flashscore). Přidat kategorii „Mladé talenty“ je pro ně otázka **týdnů**. Ověřování svazem nebo nadační fond je otázka **měsíců**. Pravděpodobnost, že to udělají, pokud Talent Fund ukáže trakci, je vysoká [ODHAD]. Strategická poznámka: Donio/Livesport je zároveň **nejpravděpodobnější kupec** (exit) nebo partner.
- Sazka Champs, ČOV a NSA mohou spustit vlastní programy.
- Svazy si mohou postavit vlastní řešení na Darujme.cz (NNO model).
- Cenová kotva je **0 %**, takže povinná 5% provize bude u B2C vnímána negativně.

---

## 2. Právní a regulační rámec ČR/EU

### 2.1 Regulace crowdfundingu
- **Nařízení (EU) 2020/1503 (ECSP)** se týká jen investičního a úvěrového crowdfundingu pro podniky. Na dárcovský ani odměnový se **nevztahuje** [OVĚŘENO] https://finance.ec.europa.eu/crowdfunding ; https://epravo.cz/top/clanky/skupinove-financovani-crowdfunding-116318.html . Licence ČNB pro poskytovatele skupinového financování tedy potřeba není.
- Dárcovský crowdfunding v ČR nemá speciální zákon. Uplatní se ale **ZPS, AML, zákon o veřejných sbírkách, OZ (darovací smlouva), ZDP, GDPR, DSA, zákon o ochraně spotřebitele** (u odměn).

### 2.2 Zákon o platebním styku 370/2017 Sb. (PSD2)
- ČNB: pokud třetí osoba vstoupí mezi plátce a příjemce a podnikatelsky pro ně převádí peněžní prostředky, jde o **platební službu** [OVĚŘENO] https://www.epravo.cz/top/clanky/je-crowdfunding-platebni-sluzba-102126.html . **„Virtuální peněženka“, kde platforma drží dary a vyplácí je talentům, je tedy typická platební služba.** Vyžaduje povolení ČNB: platební instituce, nebo **poskytovatel platebních služeb malého rozsahu (PPSMR)** s limitem průměrně 3 mil. EUR měsíčně a s nutností registrace https://portal.gov.cz/sluzby-vs/povoleni-k-cinnosti-poskytovatele-platebnich-sluzeb-maleho-rozsahu-S50382 .
- Starší komentář (2016) připouští, že nepodnikatelský (neziskový) provozovatel licenci nepotřebuje. To je argument pro roli nadačního fondu, ale **není to jisté**. ČNB pokutovala platformy bez licence (Investown 1 mil. Kč) https://cc.cz/cnb-cisti-trh-od-sede-zony-pokutu-milion-korun-udelila-crowdfundingu-investown-fungovani-jiz-zmenil/ .
- **Výjimka obchodního zástupce** (§3 odst. 1 písm. b) ZPS; PSD2 čl. 3 písm. b)) se vztahuje jen na zástupce jednajícího **jen za plátce nebo jen za příjemce**. ČNB ve stanovisku RS2024-31 k online tržištím uvádí, že výjimku nelze použít, pokud zprostředkovatel zastupuje obě strany [OVĚŘENO] https://www.cnb.cz/cs/dohled-financni-trh/legislativni-zakladna/stanoviska-k-regulaci-financniho-trhu/RS2024-31 . **Na výjimku nestavět.**
- **Doporučené řešení:** peníze nikdy nesmí projít účtem s.r.o. Varianty:
  - (a) **Stripe Connect / Adyen for Platforms / Mangopay**: licencovaná instituce drží prostředky a provádí KYC příjemců. Platforma si strhává „application fee“. U nezletilých je nutné řešit, kdo je „connected account“: Stripe vyžaduje zletilého reprezentanta (rodič nebo klub) [ZNALOST]. Ceník Stripe Connect pro ČR (poplatek za aktivní účet a výplatu) jsem v CZK neověřil https://stripe.com/en-cz/payments/pricing .
  - (b) **Příjemcem je vždy nadační fond** (vlastní platební brána, např. Comgate), který peníze přijímá jako vlastní dar a následně je účelově poskytuje talentům jako **nadační příspěvek** (platí za faktury nebo vyplácí zákonnému zástupci). Platforma tak neposkytuje platební službu (fond přijímá dar sám pro sebe). Tento model používá Znesnáze21 i Darujme (NNO). **Pro Talent Fund ho považuji za nejrobustnější** [ODHAD, ověřit advokátem].
  - Poplatky bran: Comgate Easy **1 % + 0 Kč** za EU spotřebitelské karty, Profi 0,62 % za CZ karty, firemní karty 2 % + 1 Kč, ceny garantovány do 31. 12. 2026 [OVĚŘENO] https://www.comgate.cz/files/comgate-eczk26pbcz.pdf . GoPay a ThePay mají roční tarify kolem 2,3–2,4 tis. Kč https://www.arecenze.cz/platebni-brany/ . Stripe v EU ~1,5 % + 0,25 EUR za EU karty [ZNALOST]. **Realisticky 1–2,5 % efektivně.**

### 2.3 AML zákon 253/2008 Sb.
- Povinnými osobami jsou mj. platební instituce, PPSMR, poskytovatelé služeb skupinového financování. Pokud se Talent Fund (s.r.o.) vyhne držení peněz, **pravděpodobně nebude povinnou osobou**. AML/KYC pak nese platební instituce [ZNALOST/ODHAD]. Nadační fond povinnou osobou obecně není, ale jako „neziskovka“ je v hledáčku FATF (riziko zneužití NNO). Doporučuji dobrovolnou KYC politiku: ověření identity zákonného zástupce a příjemce a limity na anonymní dary. Aktuální znění AML (novela 280/2024 Sb.) https://www.epravo.cz/top/zakony/sbirka-zakonu/sb/2024/280 .

### 2.4 Daně
- **Odpočet daru FO (§15 odst. 1 ZDP)**: dar obcím, krajům, organizačním složkám státu a **právnickým osobám se sídlem v ČR**, pokud je dar použit na financování vědy a vzdělávání, kultury, školství, **tělovýchovy a sportu** atd. **Fyzickým osobám** jen ve specifických zdravotních případech: poživatel invalidního důchodu, nezletilé dítě závislé na péči, na zdravotnické prostředky a rehabilitační pomůcky [OVĚŘENO v principu] https://www.dauc.cz/clanky/3229/odpocet-daru-v-danovem-priznani-shodne-a-rozdilne-podminky-pro-uplatneni-u-fyzickych-a-pravnickych-osob ; https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/informace-stanoviska-a-sdeleni/2006/dar-pozivateli-castecneho-nebo-plneho-invalidniho-duchodu-na-rehabilitacni-a-proteticke-pomucky . Minimum 2 % základu daně nebo 1 000 Kč, maximum **30 % základu daně pro roky 2025 a 2026** (dočasně zvýšeno) https://www.finance.cz/clanky/552853-budte-stedri-zvysene-odpocty-daru-od-zakladu-dane-plati-i-pro-roky-2025-a-2026 .
- **Závěr [ZNALOST, vysoká jistota]: dar přímo zdravému talentu (FO) NENÍ odečitatelný.** Je odečitatelný, pokud jde na klub, spolek nebo nadační fond se sídlem v ČR na sportovní, vzdělávací či kulturní účel. Platí i pro PO podle §20 odst. 8 (2–10 %, dočasně 30 %). **Funkce „automatické potvrzení pro odpočet“ smí potvrzení vystavovat jen jménem PO-příjemce (fondu nebo klubu), nikdy jménem talentu.** Jinak hrozí, že platforma navede dárce k neoprávněnému odpočtu.
- **Daň u obdarovaného**: dar FO od FO je od daně z příjmů osvobozen, pokud jde o příležitostný dar nebo dar v rámci rodiny. Bezúplatný příjem od neznámých dárců přes platformu je u FO osvobozen typicky do **50 tis. Kč ročně** z příležitostných bezúplatných příjmů (§4a písm. j) ZDP), případně podle §4a písm. f) (nadační příspěvek) [ZNALOST, ověřit]. **Nadační příspěvek z nadačního fondu je pro FO osvobozen** (§4a ZDP), což je další argument pro fond. Dar od firmy talentu výměnou za reklamu není dar, ale **sponzoring**: zdanitelný příjem talentu a u firmy daňově uznatelný náklad na reklamu https://arws.cz/novinky-v-arrows/sponzoring-versus-dary-z-pohledu-dani .
- **DPH na provizi** platformy (s.r.o.) je standardních 21 %, jakmile s.r.o. překročí registrační limit (od 2025 2 mil. Kč obratu) [ZNALOST]. Dobrovolný „tip“ dárce platformě s.r.o. se nejspíš považuje za úplatu za službu, tedy za příjem s.r.o. (nikoli dar s odpočtem), případně za plnění podléhající DPH. Ověřit s daňovým poradcem.

### 2.5 Zákon o veřejných sbírkách 117/2001 Sb.
- Veřejná sbírka = získávání příspěvků od předem neurčeného okruhu osob na veřejně prospěšný účel. Pořadatel (PO) ji musí **oznámit krajskému úřadu** a získat **osvědčení**. U online formy (portál) je nutné schválit „jiný způsob konání“ podle §9 odst. 2 a kraj posuzuje transparentnost [OVĚŘENO] https://mvcr.cz/soubor/verejne-sbirky-zapis-z-konzultacniho-dne-z-10-12-2019.aspx . Sbírku pořádanou FO zákon **neumožňuje** (pořadatel musí být PO).
- **Donio**: podle zápisu z konzultačního dne MV (10/2020) je pořadatelem veřejné sbírky Donio s.r.o. s osvědčením. MV to nepovažovalo za obcházení zákona [OVĚŘENO z fragmentu] https://mv.gov.cz/soubor/verejne-sbirky-zapis-z-konzultacniho-dne-v-rijnu-2020.aspx . Znesnáze21 deklaruje splnění požadavků veřejné sbírky přes Nadační fond pomoci.
- Probíhá dlouhodobá diskuse o novele zákona a o tom, zda je crowdfunding vůbec veřejnou sbírkou https://vlada.gov.cz/assets/ppov/rnno/usneseni-vlady/novela_VS_a_duvodova_zprava_pro_eKLEP.pdf . Stav novely k 12/2026 jsem neověřil.
- Důležité: **sbírka ve prospěch konkrétní fyzické osoby je veřejně prospěšným účelem jen omezeně** (typicky humanitární nebo zdravotní pomoc). Podpora sportovní kariéry jednotlivce může být sporná. Bezpečnější je formulovat účel jako „podpora talentované mládeže v oblasti sportu, vědy a umění“ na úrovni fondu a jednotlivé kampaně řešit jako jeho účelové projekty [ODHAD].
- Doporučení: nadační fond Talent Fund získá **osvědčení veřejné sbírky** u příslušného krajského úřadu s účelem „podpora talentů“ a schválenou online formou. Kampaně talentů pak běží jako podúčty této sbírky. Alternativa: kampaň formálně pořádá klub nebo svaz (PO) s vlastním osvědčením.

### 2.6 Nezletilí – občanský zákoník, GDPR, ochrana dětí
- **OZ §31**: nezletilý je způsobilý k právním jednáním přiměřeným rozumové a volní vyspělosti jeho věku. Přijetí daru lze u drobných částek považovat za přiměřené. **Hospodaření s jměním dítěte** (vyšší částky) však náleží rodičům (§896 a násl. OZ: správa jmění dítěte; významné záležitosti vyžadují souhlas soudu) [ZNALOST]. Pro platformu z toho plyne: **smluvní stranou a příjemcem výplaty je zákonný zástupce** (nebo klub či fond), dítě je „beneficient“. Navržený „guardian approval“ je správně, ideálně s ověřením identity zástupce (BankID) a vztahu k dítěti (čestné prohlášení, případně rodný list).
- **GDPR čl. 8 + zákon 110/2019 Sb. §7**: věková hranice pro souhlas se službami informační společnosti je v ČR **15 let** [ZNALOST]. Pod 15 let je nutný souhlas rodiče. Zpracování fotek, výsledků a příběhů dětí je citlivé: DPIA doporučeno, minimalizace (žádné adresy, škola jen obecně), možnost výmazu po dosažení zletilosti.
- **DSA (nařízení 2022/2065)**: platforma zveřejňující kampaně třetích osob je „online platformou“. Mikro a malé podniky (<50 zaměstnanců, <10 mil. EUR) jsou osvobozeny od části povinností (čl. 19), ale **základní povinnosti platí**: kontaktní místo, podmínky, mechanismus „notice & action“, odůvodnění moderace, a podle **čl. 28 přiměřená opatření k ochraně nezletilých** [ZNALOST]. Moderace kampaní, kterou prototyp má, je tedy nutnost, ne bonus.
- **Trestněprávní a etická rizika**: grooming přes „podporovatele“, zneužití fotek dětí. Nutné jsou zákaz přímých zpráv dárce–dítě, komunikace jen přes zástupce, kontrola dárců velkých částek a pravidla pro obsah (žádné plavky a podobně).

---

## 3. Právní forma

| Forma | + | – |
|---|---|---|
| **s.r.o.** | Investovatelná, rychlá, provize a SaaS, ESOP | Dar s.r.o. není odečitatelný; s.r.o. jako pořadatel sbírky je možný (Donio), ale daňový benefit pro dárce ne; riziko platební služby |
| **Nadační fond** | Přijímá dary → **odečitatelné**; nadační příspěvky FO osvobozené; snadné založení (min. vklad není stanoven, jen fond); důvěra | Nelze vyplácet zisk; rozdělování musí odpovídat statutu; správní náklady vhodné limitovat ve statutu |
| **Zapsaný ústav** | Může provozovat služby a podnikat vedlejší činností | Pomalejší a těžkopádný, nevhodný pro investory |
| **Spolek** | Levný, členská základna | Nevhodný pro grantování a pro investory |
| **Sociální podnik** | Marketingově zajímavé, některé dotace | V ČR je zákon o sociálním podnikání účinný od 2025 a cílí hlavně na integraci znevýhodněných osob; Talent Fund kritéria pravděpodobně nesplní [ZNALOST/ODHAD] |

**Doporučení: hybrid.**
- **Talent Fund, nadační fond** (správní rada: zakladatelé + nezávislá osobnost ze sportu nebo vzdělávání + zástupce partnera): přijímá dary, pořádá veřejnou sbírku, vystavuje potvrzení o daru, vyplácí účelové nadační příspěvky (ideálně proti fakturám) a nese důvěru.
- **Talent Fund Technologies s.r.o.** (zakladatelé, budoucí investoři): vlastní IP a platformu. Fondu poskytuje software za **licenční nebo servisní poplatek** (fixní + % z objemu, tržní cena, aby nešlo o skryté vyvádění darů). Prodává B2B (CSR balíčky, white-label svazům a krajům) a bere dobrovolné „tipy“.
- Tento model fakticky kombinuje **Darujme (nadace Via + technologie)**, **Znesnáze21 (nadační fond)** a **Donio (s.r.o. vlastněná nadací)**. Pozor na **střet zájmů a vnímání**: transparentně publikovat smlouvu fond–s.r.o. a výši poplatku.

**Granty a financování (stav, který jsem ověřil):**
- **CzechInvest Technologická inkubace**: poslední (7.) výzva 11/2025–1/2026, Inkubace PLUS do 5 mil. Kč, celkem ~680 mil. Kč; o nové výzvě v roce 2026 jsem nenašel zprávu [OVĚŘENO] https://www.businessinfo.cz/clanky/czechinvest-otevira-sedmou-vyzvu-technologicke-inkubace/ . Sledovat předinkubaci.
- **TA ČR** (program SIGMA, dříve ÉTA pro společenské inovace) se hodí spíš ve spolupráci s univerzitou (např. výzkum talentů a dárcovství).
- **OP TAK** (MPO, Technologie, ICT a sdílené služby) je pro začínající s.r.o. obtížný (spolufinancování, de minimis).
- **Nadace Vodafone Laboratoř** (akcelerátor pro tech s dopadem), **Impact First** (impact investoři), **Nadace Via a Fórum dárců** (know-how dárcovství), **Nadace Livesport** (ironicky vlastník Donia), **EU Erasmus+ Sport** (projekty spolupráce, cesta přes svaz nebo NNO).
- **Univerzitní inkubátory** (UCT, JIC, xPORT VŠE, Inovační centrum ČVUT), které jsou pro čerstvé absolventy nejrealističtější první krok.

---

## 4. Monetizace a unit economics

**Možné zdroje příjmů** (seřazeno podle realističnosti pro CZ):
1. **B2B CSR balíčky** (nejsilnější): firma předplatí „Talent program“, např. 100–500 tis. Kč/rok. Obsahuje matching fond (firma zdvojnásobí dary do kategorie nebo regionu), adopci talentů, reporting (ESG/CSRD, výstupy, fotky, příběhy), zaměstnanecké dárcovství a eventy s talenty. Marže je vysoká (software + servis). Benchmark: Darujme a Nadace Via dělají zaměstnanecké sbírky https://nadacevia.cz/employee-collections/?lang=en .
2. **White-label / SaaS pro svazy, kraje a nadace**: „talentová sbírka svazu X“, „Krajský fond talentů“. Licence 50–300 tis. Kč/rok + implementace [ODHAD].
3. **Dobrovolný tip dárce** (model Donio a GoFundMe): typicky 5–15 % dárců něco přidá. Efektivně **2–5 % GMV** [ODHAD; GoFundMe a Donio na tom stojí, ale přesná čísla nezveřejňují].
4. **Provize z darů**: na trhu 0 % (Donio, GoFundMe, Znesnáze21) až 5–9 % (Pledge Sports, Hithit). Pro talenty doporučuji **0 % povinná + tip**, nebo nízkou provizi 3–5 % hrazenou *dárcem*, nikoli talentem. Vysoká provize z dětských sbírek je reputační riziko.
5. **Sponzorský marketplace (NIL-like)**: firma platí talentu za obsah, platforma bere 10–15 %. Daňově jde o sponzoring (podnikatelský příjem rodiny nebo klubu), takže je to komplikovanější, ale bez konkurence.
6. **Zvýraznění kampaní a prémiové profily**: u dětí eticky citlivé („placená viditelnost“), doporučuji spíš ne, nebo jen pro kluby.
7. **Affiliate** (sportovní vybavení, kempy): malé, ale bezbolestné.

**Unit economics [ODHAD]:**
- Průměrná kampaň talentu: cíl 20–80 tis. Kč (soustředění, vybavení, závody v zahraničí). Na Doniu bývají sportovní sbírky v řádu desítek tisíc Kč. Průměrný dar 400–700 Kč.
- GMV: **rok 1: 3–10 mil. Kč** (100–200 kampaní × ~30 tis. Kč úspěšně vybraných + firemní matching); **rok 2: 15–40 mil. Kč** (pilotní svaz nebo kraj + 3–5 firem); **rok 3: 40–100 mil. Kč** (CZ + SK, více svazů). Pro srovnání Darujme 451 mil. Kč a Donio ~0,5 mld. Kč ročně, takže rok 3 = ~10–20 % Darujme, což je ambiciózní.
- Příjem z 5 % provize: rok 1 0,15–0,5 mil. Kč; rok 3 2–5 mil. Kč. **Nepokryje ani 2 vývojáře** (2× ~1,2–1,8 mil. Kč/rok včetně odvodů).
- Platební náklady 1–2,5 % GMV (Comgate 1 %, Stripe ~1,5 % + fix, firemní karty 2 %). U převodů a QR plateb téměř 0 %. **Doporučuji maximalizovat QR platby / okamžité platby** (v ČR levné).
- Realistický mix v roce 3: provize a tip 1,5–4 mil. Kč + B2B 5–10 firem × 200 tis. Kč = 1–2 mil. Kč + 2–4 white-label × 150 tis. Kč = 0,3–0,6 mil. Kč, celkem **~3–6,5 mil. Kč tržeb**. Break-even pro tým 3–4 lidí jen ve vyšší části rozpětí [ODHAD].

---

## 5. Velikost trhu

- **Dárcovství ČR celkem**: **15,8 mld. Kč v roce 2024** (+1,7 mld. meziročně). V roce 2023 14,1 mld. Kč, z toho **individuální dárci 3,6 mld.**, firmy 6,7 mld., nadace a fondy 3,8 mld. [OVĚŘENO] https://www.donorsforum.cz/downloads/mapy/mapa2024.pdf ; https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-forum-darcu-darci-firmy-a-nadace-loni-darovali-skoro-16-miliard-mezirocne-vic-292559 . Data za rok 2025 (zveřejňuje se obvykle na konci roku) jsem nedohledal.
- **Online dárcovské platformy**: dohromady přes 1 mld. Kč ročně [OVĚŘENO, rok článku nejasný] https://cc.cz/lidi-si-zvykli-darovat-pres-crowdfundingove-portaly-na-ty-nejznamejsi-poslali-letos-vic-nez-miliardu/ ; Darujme 451 mil. Kč (2024); Donio „letos 560 mil. Kč“ (rok nejasný); Hithit ~100 mil. Kč/rok.
- **Sport a talenty**: sport je mezi top účely firemního dárcovství [ZNALOST, Fórum dárců]. Odhad podílu sportu a talentů na online darech jednotlivcům je **2–5 %, tedy 20–50 mil. Kč/rok** v ČR. To je reálná adresovatelná B2C niche [ODHAD]. Firemní sponzoring mládežnického sportu je o řád vyšší (stovky mil. Kč, převážně přímo klubům).
- **Počet mladých sportovců**: Rejstřík sportu je neveřejný. Program Můj klub 2019 vykázal **718 212 dětí a mládeže do 23 let v 5 951 klubech** [OVĚŘENO] https://msmt.gov.cz/ministerstvo/novinar/ceskou-mladez-rozhybou-stamiliony-z-programu-muj-klub-2019 . Odhad je **0,7–1 mil. registrovaných sportovců do 23 let**, z toho „výkonnostních“ (reprezentace, SCM, krajské výběry) řádově **20–50 tis.** [ODHAD]. K tomu ~250 tis. žáků ZUŠ [ZNALOST] a tisíce účastníků vědeckých olympiád a soutěží (AMAVET, SOČ, Česká hlava – Junior).
- **Cílová skupina, která reálně potřebuje „fundraising“** (drahé sporty, cesty na MS, hudební nástroje, mezinárodní soutěže): **5–15 tis. jednotlivců** v ČR. Při 5–10% penetraci za 3 roky to dává 500–1 500 kampaní ročně, tedy 15–60 mil. Kč GMV. To je konzistentní s odhadem v §4.
- **SK** ≈ 1/2 ČR (Donio.sk tam už je). **DACH/EU**: Německo (betterplace.org, GoFundMe), Rakousko (Sporthilfe-modely). Expanze je možná až s white-label B2B modelem, ne B2C.
- **US NIL**: 2,3–4,5 mld. USD ročně podle metodiky [OVĚŘENO] https://www.footballscoop.com/2026/06/25/opendorse-tabs-nil-market-more-than-4-billion-50-percent-increase ; https://www.occstrategy.com/cn/article/scoring-big-unlocking-the-nil-opportunity-in-college-sports/ . Strukturálně nepřenositelné (univerzitní sport v Evropě takovou ekonomiku nemá), ale ukazuje hodnotu „sponzorských dealů pro mladé sportovce“.
- Kontext: investiční crowdfunding v ČR 5+ mld. Kč ročně https://www.newstream.cz/money/crowdfunding-je-v-cesku-stale-oblibenejsi-loni-se-v-nem-protocilo-pres-pet-miliard . To je jiný trh, ukazuje ale digitální vyspělost dárců a investorů.

---

## 6. Go-to-market

**Princip: B2B2C, ne B2C.** Sami nemůžete přeplatit dosah Donia (Livesport). Distribuci musí přinést partner, který má talenty i důvěru.

**Fáze 0 (0–3 měsíce): právní a platební základ**
- Založit nadační fond a s.r.o., smlouva mezi nimi, osvědčení veřejné sbírky (kraj podle sídla), napojení na bránu (Comgate nebo Stripe), právní posudek ZPS a VS (rozpočet 50–150 tis. Kč na advokáta [ODHAD]).

**Fáze 1 (3–9 měsíců): pilot 1 svaz NEBO 1 kraj + 1–2 firmy**
- Ideální pilot: **menší olympijský svaz s drahými náklady na mládež** (šerm, krasobruslení, jachting, sportovní lezení, triatlon, moderní gymnastika, tenis), kde svaz ověřuje talenty a firma dá matching fond 200–500 tis. Kč. Nebo **kraj** (krajské programy talentované mládeže, krajská sportovní centra mládeže) s krajským fondem talentů na vaší technologii.
- Cíl pilotu: 30–80 kampaní, 1–3 mil. Kč, měřit konverzi, průměrný dar, podíl tipů a NPS rodičů a firem.

**Fáze 2 (9–24 měsíců): škálování přes instituce**
- **NSA** (Národní sportovní agentura: Rejstřík sportu, programy mládeže; potenciál integrace a ověření sportovce přes rejstřík), **ČOV** (Olympijské naděje, Česká olympijská nadace, program Sportovní talent), **ČUS**, svazy.
- Věda: **AMAVET**, **Česká hlava** (Junior), SOČ, olympiády (MŠMT, NPI). Umění: **ZUŠ** (asociace ZUŠ), konzervatoře.
- Firmy s CSR a sportem: ČEZ (Nadace ČEZ), Kooperativa, O2, Škoda Auto, Sazka (Champs), Livesport (pozor, konkurent a vlastník Donia), Raiffeisen, ČSOB, Tipsport, Fortuna, Kofola. **Argument: odečitatelný dar + měřitelný reporting + PR příběhy talentů + zaměstnanecké zapojení.**
- Média a influenceři: ambasadoři (olympionici, kteří sami crowdfundovali). Regionální média milují příběhy místních talentů.

**Metriky úspěchu pilotu** [ODHAD]: ≥60 % kampaní dosáhne cíle; průměrná kampaň ≥25 tis. Kč; ≥1 firma prodlouží; CAC kampaně <1 500 Kč.

---

## 7. Rizika

| Riziko | Pravděpodobnost / dopad | Mitigace |
|---|---|---|
| **Regulatorní – platební služba bez licence** (virtuální peněženka) | Vysoká, pokud se ponechá design; dopad vysoký (pokuta ČNB, zastavení) | Nedržet peníze; fond jako příjemce nebo licencovaný PSP v marketplace režimu; právní posudek |
| **Veřejné sbírky** – sbírka pro jednotlivce bez osvědčení | Střední / střední | Osvědčení VS pro fond; jasný veřejně prospěšný účel |
| **Daňová chyba** – potvrzení o daru pro dar FO | Vysoká, pokud se funkce ponechá v současné podobě / střední | Potvrzení jen za PO; jasná komunikace dárcům |
| **Zneužití dětí** (grooming, sexualizace, vykořisťování rodiči, „talent“ jako zástěrka) | Nízká až střední / **katastrofický reputační dopad** | Ověření zástupce, komunikace jen přes zástupce, moderace obsahu, zákaz DM, účelové čerpání proti fakturám, kodex ochrany dětí (safeguarding policy, inspirace ČOV/IOC) |
| **Podvodné kampaně** (falešný talent, přehnaný rozpočet) | Střední / vysoký | Ověření svazem, klubem nebo školou; rozpočet s položkami; reporting po kampani; vratky |
| **Reputační** – „vybírání peněz na děti bohatých rodičů“, provize z dětí | Střední / střední | 0 % povinná provize, sociální kritérium nebo kvóta, transparentnost |
| **Konkurenční** – Donio/Livesport přidá kategorii talentů | Vysoká při úspěchu / vysoký | Rychle zamknout exkluzivní partnerství se svazy a kraji; B2B datová vrstva; zvážit partnerství nebo exit |
| **Likvidita** – nízký počet dárců a kampaní (cold start) | Vysoká / vysoký | Pilot s matching fondem (firemní peníze garantují úspěch prvních kampaní) |
| **Závislost na grantech a CSR** | Střední / střední | Diverzifikovat B2B SaaS; víceleté smlouvy |
| **GDPR a DSA** u dětí | Střední / střední | DPIA, minimalizace, souhlasy rodičů, práva na výmaz |
| **Klíčové osoby** (2 zakladatelé bez praxe ve fundraisingu) | Střední / vysoký | Advisory board (osobnost z NNO nebo dárcovství, ze sportovního svazu, právník fintech) |

---

## 8. Doporučené další kroky (pro zakladatele)
1. Konzultace s advokátem (fintech + NNO) ke 3 otázkám: ZPS (model toku peněz), VS (osvědčení a účel), ZDP (potvrzení o daru, osvobození u talentu).
2. Přepsat produkt: „virtuální peněženka“ → „účelový rozpočet talentu financovaný z fondu“; potvrzení o daru jen za PO.
3. 15–20 rozhovorů: 5 svazů nebo klubů, 5 rodičů talentů, 5 CSR manažerů, 2 kraje. Ověřit ochotu platit (B2B).
4. Podat do univerzitního inkubátoru nebo předinkubace CzechInvestu; oslovit Nadaci Vodafone Laboratoř a Fórum dárců.
5. Pilot s jedním svazem nebo krajem a jednou firmou s matching fondem.

---

## Zdroje (výběr)
- Donio: https://www.lupa.cz/clanky/david-prochazka-donio-mame-350-aktivnich-sbirek-kolem-vanoc-je-daru-vic/ ; https://quasa.io/cs/media/donio-nebo-hithit-nulova-provize-neznamena-stejna-pravidla-kampane ; https://forbes.cz/darcovskou-platformu-donio-od-skupiny-miton-prebira-livesport/ ; https://cc.cz/darcovskou-platformu-donio-prebira-livesport-letos-zrejme-dosahne-vysbirane-miliardy/ ; https://donio.cz/podminky
- Darujme: https://www.darujme.cz/o-darujme?lang=en ; https://darujme.cz/podminky-uzivani/?lang=en
- Znesnáze21: https://www.znesnaze21.cz/en/about-us ; https://www.znesnaze21.cz/files/vyrocni-zprava-2025-nadacni-fond-pomoci.pdf
- Hithit: https://www.hithit.com/en/article/howMuchDoesItCost
- GoFundMe: https://www.gofundme.com/c/blog/gofundme-fees ; Patreon: https://support.patreon.com/hc/en-us/articles/36426991446797 ; Pledge Sports: https://www.pledgesports.org/faq/does-pledgesports-charge-a-fee-for-this-service/ ; Givebutter přehled: https://givebutter.com/blog/fundraising-platforms-for-sports-teams
- NIL: https://www.footballscoop.com/2026/06/25/opendorse-tabs-nil-market-more-than-4-billion-50-percent-increase
- ECSP: https://finance.ec.europa.eu/crowdfunding ; https://eur-lex.europa.eu/eli/reg/2020/1503/oj
- ZPS/ČNB: https://www.epravo.cz/top/clanky/je-crowdfunding-platebni-sluzba-102126.html ; https://www.cnb.cz/cs/dohled-financni-trh/legislativni-zakladna/stanoviska-k-regulaci-financniho-trhu/RS2024-31 ; https://cnb.cz/export/sites/cnb/cs/legislativa/.galleries/zakony/zakon_370_2017.pdf
- Veřejné sbírky: https://mv.gov.cz/soubor/verejne-sbirky-zapis-z-konzultacniho-dne-v-rijnu-2020.aspx ; https://mvcr.cz/soubor/verejne-sbirky-zapis-z-konzultacniho-dne-z-10-12-2019.aspx ; https://www.vlada.cz/assets/ppov/rnno/aktuality/Prirucka_2023.pdf
- Daně: https://www.dauc.cz/clanky/3229/odpocet-daru-v-danovem-priznani-shodne-a-rozdilne-podminky-pro-uplatneni-u-fyzickych-a-pravnickych-osob ; https://www.finance.cz/clanky/552853-budte-stedri-zvysene-odpocty-daru-od-zakladu-dane-plati-i-pro-roky-2025-a-2026
- Platby: https://www.comgate.cz/files/comgate-eczk26pbcz.pdf ; https://stripe.com/en-cz/payments/pricing
- Trh: https://www.donorsforum.cz/downloads/mapy/mapa2024.pdf ; https://cc.cz/lidi-si-zvykli-darovat-pres-crowdfundingove-portaly-na-ty-nejznamejsi-poslali-letos-vic-nez-miliardu/ ; https://msmt.gov.cz/ministerstvo/novinar/ceskou-mladez-rozhybou-stamiliony-z-programu-muj-klub-2019
- Granty: https://www.businessinfo.cz/clanky/czechinvest-otevira-sedmou-vyzvu-technologicke-inkubace/ ; Nadace ČEZ: https://www.cez.cz/cs/pro-media/tiskove-zpravy/v-roce-2025-nadace-cez-podporila-rekordnich-2-354-projektu-231907
