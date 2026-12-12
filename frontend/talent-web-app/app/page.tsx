"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Button from "@/src/components/Button";
import ProjectCard from "@/src/components/ProjectCard";
import Section from "@/src/components/Section";
import TalentCard from "@/src/components/TalentCard";
import { formatOwnerName, getCurrentUser, listCampaigns, listPublicProfiles, toAbsoluteImageUrl } from "@/src/lib/api";
import { ApiCampaign, AuthUser, PublicProfile } from "@/src/lib/types";

const trustItems = [
  { icon: "💡", title: "Jednoduché financování" },
  { icon: "🤝", title: "Podpora mladých talentů" },
  { icon: "🔎", title: "Transparentní projekty" },
];


const steps = [
  { title: "Vytvořte projekt", text: "Popište svůj talent a stanovte cílovou částku." },
  { title: "Získejte podporu", text: "Sdílejte projekt a získejte podporu komunity." },
  { title: "Sledujte úspěch", text: "Dosáhněte cíle a realizujte svůj projekt." },
];

export default function Home() {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [projects, setProjects] = useState<ApiCampaign[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadError, setLoadError] = useState(false);

  // Only real data: completed campaigns or campaigns that actually reached their goal.
  const successfulProjects = projects.filter((project) => project.status === "COMPLETED" || (project.status === "APPROVED" && project.currentAmount >= project.goalAmount)).slice(0, 4);
  const featuredProjects = projects.filter((project) => project.status === "APPROVED").slice(0, 4);

  useEffect(() => {
    listPublicProfiles().then((items) => {
      if (!items) setLoadError(true);
      setProfiles((items ?? []).slice(0, 6));
    });
    listCampaigns({ sort: "Nejpopulárnější" }).then((items) => {
      if (!items) setLoadError(true);
      setProjects(items ?? []);
    });
    getCurrentUser().then(setUser);
  }, []);

  return (
    <div className="space-y-16 py-10">
      <section className="container-app overflow-hidden rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200 md:p-12">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="space-y-6">
            <h1 className="text-4xl font-black leading-tight md:text-6xl">Podpořte mladé talenty</h1>
            <p className="max-w-xl text-lg text-[#666]">Pomáháme mladým sportovcům, umělcům a vědcům získat podporu na jejich projekty a sny.</p>
            <div className="flex flex-wrap gap-3">
              <Button href="/projekty">Objevit projekty</Button>
              <Button href={user ? "/muj/projekty/novy" : "/login"} variant="secondary">Spustit vlastní projekt</Button>
            </div>
          </div>
          <Image src="/placeholders/hero.svg" alt="Mladý talent" width={640} height={460} className="h-full w-full rounded-2xl object-cover" unoptimized />
        </div>
      </section>

      <section className="container-app grid gap-4 md:grid-cols-3">
        {trustItems.map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <p className="text-2xl">{item.icon}</p>
            <p className="mt-3 text-lg font-semibold">{item.title}</p>
          </div>
        ))}
      </section>

      <Section title="Jak to funguje" subtitle="Ve třech jednoduchých krocích získáte podporu pro svůj projekt.">
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
              <p className="text-sm font-semibold text-[#F5A623]">Krok {index + 1}</p>
              <h3 className="mt-2 text-xl font-medium">{step.title}</h3>
              <p className="mt-2 text-sm text-[#666]">{step.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {loadError && (
        <p className="container-app rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Data se nepodařilo načíst. Backend není dostupný, zkuste to prosím později.</p>
      )}

      <Section title="Doporučené talenty">
        {!profiles.length && !loadError && <p className="text-sm text-zinc-500">Zatím zde nejsou žádné veřejné profily.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <TalentCard
              key={profile.id}
              id={profile.id}
              fullName={`${profile.firstName} ${profile.lastName}`}
              category={profile.category || "Talent"}
              bio={profile.bio || "Talentovaný mladý člověk rozvíjející svůj projekt."}
              avatarUrl={profile.profileImageUrl ?? null}
            />
          ))}
        </div>
      </Section>

      {successfulProjects.length > 0 && (
      <Section title="Úspěšné projekty" subtitle="Inspirujte se projekty, kterým se podařilo dosáhnout cíle.">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {successfulProjects.map((project) => (
            <article key={`success-${project.id}`} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200">
              <Image src={toAbsoluteImageUrl(project.coverImageUrl)} alt={project.title} width={540} height={320} className="h-44 w-full object-cover" unoptimized />
              <div className="space-y-2 p-4">
                <h3 className="text-base font-semibold">{project.title}</h3>
                <p className="text-sm text-zinc-500">Talent: {formatOwnerName(project.owner)}</p>
                <p className="text-sm font-semibold text-zinc-700">Vybráno: {project.currentAmount.toLocaleString("cs-CZ")} Kč</p>
                <p className="text-sm text-zinc-600">{project.shortDesc}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      )}

      <Section title="Doporučené projekty">
        {!featuredProjects.length && !loadError && <p className="text-sm text-zinc-500">Zatím zde nejsou žádné schválené projekty.</p>}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featuredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              id={project.id}
              imageUrl={project.coverImageUrl}
              title={project.title}
              description={project.shortDesc}
              raised={project.currentAmount}
              goal={project.goalAmount}
              rewards={project.rewards}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
