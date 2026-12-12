import Accordion from "@/src/components/Accordion";

const faqItems = [
  { title: "Jak mohu podpořit projekt?", content: "Online platby zatím nejsou spuštěné. Jakmile budou dostupné, vyberete projekt, zvolíte částku a podporu potvrdíte." },
  { title: "Jsou projekty kontrolované?", content: "Ano, každý projekt před zveřejněním schvaluje administrátor. Po úpravě schváleného projektu prochází projekt kontrolou znovu." },
  { title: "Kdo může vytvořit projekt?", content: "Talentovaní mladí lidé s projektem, který chtějí rozvíjet – sportovci, hudebníci, vědci i tvůrci." },
  { title: "Co když projekt nedosáhne cílové částky?", content: "Podpora zůstává projektu a talent může finance využít na klíčové kroky uvedené v popisu kampaně." },
  { title: "Mohu sledovat průběh projektu?", content: "Ano, na detailu projektu najdete popis, cílovou částku a informace o talentu." },
  { title: "Mohu projekt sdílet?", content: "Ano, každý projekt má vlastní veřejnou stránku, kterou můžete snadno sdílet na sociálních sítích." },
];

export default function FaqPage() {
  return (
    <div className="container-app space-y-6 py-10">
      <h1 className="text-4xl font-black">Často kladené otázky</h1>
      <p className="max-w-3xl text-[#666]">Odpovědi na nejčastější dotazy podporovatelů i talentů na platformě Talent Fund.</p>
      <Accordion items={faqItems} />
    </div>
  );
}
