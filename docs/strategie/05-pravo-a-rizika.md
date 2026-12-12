# 05 – Právo, regulace a registr rizik

> ⚠️ **Nejde o právní radu.** Je to podklad pro advokáta a daňového poradce, aby konzultace byla krátká a levná. Body označené ❗ je nutné nechat potvrdit **před** spuštěním reálných plateb.
> Zdroje a míra ověření jsou v [podklady/A-reserse-trh-pravo.md](podklady/A-reserse-trh-pravo.md), kap. 2.

## TL;DR – 5 právních otázek, které je potřeba vyřešit před spuštěním

> **Upřesnění po diskusi (12/2026):** virtuální peněženka byla jen dočasná náhrada platební brány pro účely DP. Cílový model je **platba přímo z účtu dárce na účet příjemce**, platforma peníze nedrží a jen přes API ověřuje, kolik je vybráno. Tento model je právně výrazně jednodušší (viz kap. 2a). Body 1 a 3 níže proto platí hlavně pro variantu s peněženkou, případně pro situaci, kdy by peníze šly přes účet platformy.

| # | Problém | Proč | Řešení |
|---|---|---|---|
| ❗1 | **Virtuální peněženka** (předplacený zůstatek, interní převody, výplata) | Držení peněz klientů a převody mezi uživateli = platební služba / elektronické peníze podle **zákona 370/2017 Sb.** Vyžaduje licenci ČNB. Výjimka „obchodního zástupce“ neplatí, když platforma jedná za obě strany (ČNB to uvádí přímo u online tržišť). | **Peníze nedržet.** Dar jde buď (a) přímo na účet **nadačního fondu** (QR/převod/brána), nebo (b) přes **licencovaného PSP v marketplace režimu** (Stripe Connect, Adyen for Platforms, Mangopay; v ČR GoPay/Comgate je třeba ověřit). Peněženku v UI nahradit přehledem „Moje dary“ a „Rozpočet talentu“. |
| ❗2 | **Potvrzení o daru pro daňový odpočet** vystavované za dar talentovi (nebo rodiči) | Podle **§ 15 odst. 1 a § 20 odst. 8 ZDP** lze odečíst dar jen vymezeným příjemcům (právnická osoba se sídlem v ČR na sport, vzdělávání, kulturu, vědu…, obce, kraje). **Dar fyzické osobě (talentovi) odečíst nejde** (výjimky jsou jen zdravotní). Platforma by tak dárce uváděla v omyl. | Potvrzení vystavuje **jen nadační fond** jako příjemce daru. V produktu buď „dar fondu pro talent X“ (odečitatelný, fond poskytne účelový nadační příspěvek), nebo funkci vypnout. |
| 3 | **Kdo je obdarovaný: dítě, rodič, nebo klub?** | Dar **nemusí** být majetkem dítěte. Rozhoduje, komu je dar právně určen. (a) **Dar rodiči na rozvoj dítěte** (rodič je organizátor kampaně a příjemce, jako u Donia): majetek rodiče, žádná správa jmění dítěte. Jde ale o bezúplatný příjem rodiče (daňový limit, viz kap. 1) a dárce musí z kampaně jasně vidět, že příjemcem je rodič. (b) **Dar dítěti** (na účet dítěte): majetek dítěte, rodič ho jen spravuje (OZ § 896 a násl.). (c) **Dar klubu/spolku** účelově pro talenta: majetek klubu, **odečitatelný**. | V podmínkách a v UI kampaně **jednoznačně uvést příjemce** (rodič / dítě / klub) a podle toho číslo účtu. Pro nezletilé doporučuji (a) nebo (c). Zástupce musí být povinný a ověřený, protože jde o jeho účet. |
| ❗4 | **Veřejná sbírka** | Získávání peněz od neurčitého okruhu dárců na veřejně prospěšný účel = **zákon 117/2001 Sb.** MV akceptovalo model, kdy pořadatelem je provozovatel platformy s osvědčením (Donio). Sbírka „na kariéru jednotlivce“ může být sporná. | **Osvědčení veřejné sbírky pro nadační fond** s účelem „podpora rozvoje talentované mládeže“. Jednotlivé kampaně = účelové vyčlenění v rámci sbírky. Konzultovat s krajským úřadem podle sídla. |
| ❗5 | **Nezletilí: souhlasy a ochrana** | Souhlas se zpracováním údajů dítěte v ČR platí od **15 let** (zák. 110/2019 Sb. § 7, čl. 8 GDPR). **DSA čl. 28** ukládá online platformám přístupným nezletilým přiměřená opatření pro jejich bezpečnost. Diplomka má zástupce **nepovinného a neověřeného**. | Pro < 18 let **povinný ověřený zákonný zástupce** (účet zástupce + ověření identity, např. bankovní identita nebo MojeID, + prohlášení). Zástupce schvaluje publikaci kampaně, fotky a výplaty. Pro < 15 let souhlas GDPR dává zástupce. DPIA. |

---

## 1. Přehled regulace

| Oblast | Předpis | Dopad na Talent Fund | Stav |
|---|---|---|---|
| Crowdfunding (EU) | Nařízení 2020/1503 (ECSP) | **Netýká se** dárcovského ani odměnového crowdfundingu (jen investice a půjčky) | ✅ ověřeno |
| Platební služby | Zákon 370/2017 Sb. (PSD2) | Viz bod 1 výše. Peníze nedržet. | ❗ |
| AML | Zákon 253/2008 Sb. | Pokud s.r.o. peníze nedrží, pravděpodobně není povinnou osobou. AML/KYC řeší PSP nebo banka fondu. Fond by měl mít vlastní pravidla (identifikace u velkých darů, sankční seznamy). | ❗ odhad, potvrdit |
| Veřejné sbírky | Zákon 117/2001 Sb. | Osvědčení pro fond, vyúčtování sbírky | ❗ |
| Daně – dárce | ZDP § 15, § 20 odst. 8 | Odpočet jen u darů fondu. Potvrzení vystavuje fond. | ✅ ZNALOST |
| Daně – talent / rodič | ZDP § 4a, § 10 (bezúplatné příjmy) | Nadační příspěvek z fondu (na vymezené účely) je u příjemce zpravidla **osvobozen**. Dar od nepříbuzné osoby je bezúplatný příjem FO. Osvobozen je jen do limitu (příležitostné dary od jednoho dárce, limit ověřit), nad něj podléhá dani z příjmů. U kampaní s mnoha malými dárci to obvykle nevadí, u velkého firemního daru přímo rodiči ano. **Velké firemní dary proto posílat přes klub nebo fond.** | ❗ potvrdit s DP |
| DPH | Zákon 235/2004 Sb. | Licenční poplatek s.r.o. → fond a B2B balíčky jsou zdanitelná plnění (po překročení obratu 2 mil. Kč povinná registrace). Sponzoring (protiplnění reklamou) ≠ dar. | ✅ ZNALOST |
| Občanský zákoník | § 30–37 (svéprávnost), § 858 a násl. (rodičovská odpovědnost), § 892–900 (správa jmění dítěte) | Nezletilý nemůže sám platně uzavírat neběžné smlouvy (registrace s podmínkami, přijetí větších darů) → jedná zástupce | ✅ ZNALOST |
| GDPR + zák. 110/2019 Sb. | Souhlas dítěte od 15 let, DPIA při rozsáhlém zpracování údajů dětí | Souhlasy zástupce, minimalizace, retence, export a výmaz dat (dnes chybí), cookies | ❗ |
| DSA | Nařízení 2022/2065 | Notice-and-action (nahlašování obsahu), transparentnost moderace, ochrana nezletilých (čl. 28), kontaktní místo, obchodní podmínky | ❗ |
| Spotřebitelské právo | OZ § 1810 a násl. | **Odměny za dar** (merch, zážitky) mohou být koupí. U dětských kampaní spíš omezit na symbolické poděkování. | ⚠️ |
| Podobizna dítěte | OZ § 84–90 | Zveřejnění fotky dítěte jen se souhlasem zástupce. Nastavit to jako povinný krok. | ❗ |
| Účetnictví | Zákon 563/1991 Sb. | Fond a s.r.o. jsou účetní jednotky, fond má výroční zprávu | ✅ |

## 2a. Model „přímo na účet příjemce“ (preferovaný zakladateli)

```
Dárce ──(QR platba / převod, VS = ID kampaně)──▶ účet příjemce (rodič / dítě / klub)
                                                     │
Platforma ◀── čte příchozí platby přes API (jen čtení) ──┘  → „vybráno X Kč“, seznam dárců
Dárce ──(dobrovolný tip kartou/QR)──▶ účet s.r.o. (vlastní tržba)
```

- **Zákon o platebním styku:** platforma peníze nedrží ani nepřevádí, takže **licence na platební služby není potřeba**. ✅
- **Pozor na čtení účtů přes API:** přístup k cizímu bankovnímu účtu na základě souhlasu majitele je podle PSD2 **služba informování o platebním účtu (AIS)** a vyžaduje registraci u ČNB. Možnosti:
  1. **Transparentní účet příjemce:** data jsou veřejná, čtení veřejného výpisu je bez licence. Nejjednodušší. Ověřit, které banky nabízejí strojově čitelný výstup (Fio ano) a jaké mají podmínky použití.
  2. **Licencovaný agregátor (AISP)** jako zprostředkovatel (např. Finbricks v ČR, případně Salt Edge, Tink). Agregátor má licenci a platforma je jeho klient. Funguje napříč bankami, ale stojí peníze.
  3. **Read-only API token, který příjemce sám vygeneruje (Fio API):** technicky nejlevnější, právně šedá zóna (může jít o AIS). **Potvrdit s advokátem.**
  4. **Platební brána v režimu „peníze jdou rovnou obchodníkovi“** (Stripe Connect, případně marketplace režim Comgate/GoPay), kde příjemce je klient brány a stav platby přijde webhookem. Nejlepší UX (karty, Apple Pay), ale příjemce musí projít KYC u brány. U rodičů je to v pořádku, u klubů snadné.
- **Nevýhody přímého modelu:** platforma nezaručí účel použití, nemůže vracet peníze, a když příjemce na účet dostane i jiné platby, párovat lze jen podle VS. Důvěru je proto potřeba stavět na ověření příjemce, reportingu a hodnocení.
- **Daňový odpočet** funguje jen tehdy, když je příjemcem **klub/spolek/škola** (kap. 1). Potvrzení pak vystavuje klub, platforma mu ho může připravit jako šablonu.

## 2b. Alternativní model přes nadační fond (pokud bude potřeba odpočet pro všechny nebo účelové čerpání)

```
Dárce ──(QR / převod / karta přes bránu)──▶ Účet NADAČNÍHO FONDU (transparentní účet)
                                               │  evidence: dar → kampaň talentu X (účelově)
                                               │  potvrzení o daru (fond je příjemce)
                                               ▼
                        Kampaň uzavřena + schválení zástupcem (+ verifikátorem)
                                               │
              ┌────────────────────────────────┼───────────────────────────────┐
              ▼                                ▼                               ▼
   Úhrada faktury dodavateli       Nadační příspěvek na účet          Úhrada klubu/svazu
   (soustředění, vybavení)         dítěte spravovaný zástupcem        (startovné, trenér)

S.r.o. (technologie) ◀── licenční poplatek (veřejná smlouva) ── Fond
S.r.o. ◀── B2B balíčky (faktura s DPH) ── Firmy, svazy, kraje
S.r.o. nebo fond ◀── dobrovolný tip dárce (způsob zaúčtování určí daňový poradce)
```

- **Varianta pro MVP pilot (nejlevnější):** transparentní účet fondu + QR platba s variabilním symbolem kampaně, párování plateb přes API banky (Fio API je zdarma). Bez karetní brány a bez poplatků. Karetní bránu (Comgate/GoPay/Stripe) přidat ve fázi veřejného spuštění.
- **Nedělat refundace přes platformu.** Nevyčerpané prostředky použije fond v souladu se statutem (jiný talent ze stejné kategorie). Dárci to musí vědět předem (podmínky kampaně).

## 3. Dokumenty, které je potřeba připravit

1. Statut nadačního fondu (účel, správní rada, revizor, pravidla nadačních příspěvků, limit správních nákladů).
2. Zakladatelská dohoda s.r.o. (podíly, vesting, rozhodování, IP, odchod společníka, zákaz konkurence).
3. Licenční / servisní smlouva fond ↔ s.r.o. (tržní cena, zveřejněná).
4. Obchodní podmínky platformy (talent, zástupce, dárce, firma), pravidla kampaní (co lze financovat, co ne).
5. Zásady ochrany osobních údajů + **DPIA** + záznamy o zpracování + cookies.
6. **Kodex ochrany dětí (safeguarding policy)**, inspirace ČOV/IOC Safeguarding toolkit: komunikace jen přes zástupce, zákaz soukromých zpráv, hlášení podezření, kontaktní osoba.
7. Moderační pravidla a postup nahlašování (DSA).
8. Smluvní vzor pro B2B balíček a pro white-label (SLA, zpracovatelská smlouva GDPR – DPA).
9. Formulář souhlasu zákonného zástupce (kampaň, podobizna, zpracování údajů, výplata).

**Odhad nákladů na právní služby:** 50–150 tis. Kč jednorázově (advokát fintech + NNO), daňový poradce 10–30 tis. Kč [ODHAD]. Levnější cesta: pro-bono programy advokátních kanceláří pro NNO (např. přes Pro bono alianci), právní kliniky fakult.

## 4. Registr rizik

Hodnocení: P = pravděpodobnost, D = dopad (1–5). Skóre = P × D.

| # | Riziko | Kategorie | P | D | Skóre | Mitigace | Vlastník |
|---|---|---|---|---|---|---|---|
| R1 | Peníze by šly přes účet platformy (peněženka) → licence ČNB | Regulace | 1 (při modelu „přímo na účet“) | 5 | 5 | Držet se modelu kap. 2a, peněženku nepouštět do produkce | Zakladatel A |
| R1b | Čtení cizích účtů přes API bez registrace AIS | Regulace | 3 | 4 | **12** | Transparentní účty nebo licencovaný agregátor, posudek advokáta | Zakladatel A |
| R2 | Zneužití dětí (grooming, sexualizace, vykořisťování rodičem) | Safeguarding / reputace | 2 | 5 | **10** | Povinný ověřený zástupce, žádné DM, moderace fotek a textů, nahlašování, kodex, partnerské žádosti jen přes zástupce nebo klub | Oba |
| R3 | Konkurenční reakce Donia/Livesport | Trh | 4 | 4 | **16** | Exkluzivní partnerství se svazy a kraji, B2B, rychlost; případně partnerství nebo exit | Zakladatel B |
| R4 | Cold start: málo dárců i kampaní | Trh | 4 | 4 | **16** | Pilot s matching fondem, kampaně přivede svaz, nespouštět „naprázdno“ veřejně | Oba |
| R5 | Chybná potvrzení o daru → doměření daně dárcům | Daně | 3 (dnes) | 4 | **12** | Potvrzení jen fond, daňový poradce | A |
| R6 | Podvodná nebo nadsazená kampaň | Důvěra | 3 | 4 | **12** | Ověření verifikátorem, rozpočet po položkách, proplácení faktur, reporting | Moderátor |
| R7 | Reputace „sbírky na děti bohatých rodičů“ / „provize z dětí“ | Reputace | 3 | 3 | 9 | 0 % povinná provize, transparentnost, sociální kritérium (např. stipendijní kvóta), veřejné výroční zprávy | B |
| R8 | Únik dat dětí | Bezpečnost / GDPR | 2 | 5 | **10** | Bezpečnostní opravy (doc 02), minimalizace, šifrování, pentest před spuštěním, DPIA | A |
| R9 | Nedostatek financí na vývoj / vyhoření týmu při zaměstnání | Tým | 4 | 4 | **16** | Úzký rozsah MVP, pre-sale pilot, granty, jasné milníky go/no-go | Oba |
| R10 | Spor mezi zakladateli (podíly, odchod) | Tým | 2 | 5 | **10** | Zakladatelská dohoda s vestingem **před** začátkem vývoje | Oba |
| R11 | Závislost na 1 partnerovi nebo grantu | Finance | 3 | 3 | 9 | Diverzifikace, víceleté smlouvy | B |
| R12 | Střet zájmů fond ↔ s.r.o. | Governance | 2 | 4 | 8 | Nezávislý člen správní rady, zveřejněná smlouva, tržní cena | Oba |
| R13 | Veřejná sbírka bez osvědčení / zamítnutí účelu | Regulace | 2 | 4 | 8 | Konzultace s krajem předem, obecný účel sbírky | A |
| R14 | Výpadek nebo ztráta dat (SQLite, bez záloh) | Technika | 3 | 4 | **12** | PostgreSQL + zálohy, monitoring (doc 02) | A |
| R15 | Kolize ochranné známky „Talent Fund“ | Právo | 2 | 3 | 6 | Rešerše ÚPV/EUIPO, případně distinktivnější název | B |

**Top 5 k řešení hned:** R1, R3/R4 (validace a partner), R9/R10 (tým a dohoda), R5, R14.
