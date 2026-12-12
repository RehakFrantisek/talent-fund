"use client";

import { useEffect, useMemo, useState } from "react";
import FilterPanel from "@/src/components/FilterPanel";
import ProjectCard from "@/src/components/ProjectCard";
import { formatOwnerName, getCampaignGoalBounds, listCampaigns } from "@/src/lib/api";
import { ApiCampaign, CampaignFilters } from "@/src/lib/types";

export default function ProjektyPage() {
  const [filters, setFilters] = useState<CampaignFilters>({ sort: "Nejpopulárnější", categories: [] });
  const [searchText, setSearchText] = useState("");
  const [projects, setProjects] = useState<ApiCampaign[]>([]);
  const [goalBounds, setGoalBounds] = useState({ minGoal: 0, maxGoal: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const nextFilters = { ...filters, q: searchText || undefined };
    getCampaignGoalBounds(nextFilters).then((bounds) => bounds && setGoalBounds(bounds));
    listCampaigns(nextFilters).then((items) => {
      setLoadError(!items);
      setProjects(items ?? []);
      setLoading(false);
    });
  }, [filters, searchText]);

  const visibleProjects = useMemo(() => projects.filter((project) => {
    const categoryMatch = !filters.categories?.length || filters.categories.includes(project.category);
    return categoryMatch;
  }), [filters.categories, projects]);

  return (
    <div className="container-app space-y-8 py-10">
      <div className="space-y-4">
        <h1 className="text-4xl font-black">Objevte projekty mladých talentů</h1>
        <p className="text-[#666]">Vyberte si projekt, který vám dává smysl, a pomozte talentům na cestě za jejich cílem.</p>
        <input
          className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623]"
          placeholder="Hledat projekty nebo talenty"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <FilterPanel filters={filters} onChange={setFilters} minGoalBound={goalBounds.minGoal} maxGoalBound={goalBounds.maxGoal} />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              id={project.id}
              imageUrl={project.coverImageUrl}
              title={project.title}
              talentName={formatOwnerName(project.owner)}
              description={project.shortDesc}
              raised={project.currentAmount}
              goal={project.goalAmount}
              rewards={project.rewards}
            />
          ))}
          {loading && <p className="text-sm text-zinc-500">Načítání projektů…</p>}
          {!loading && loadError && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Projekty se nepodařilo načíst. Backend není dostupný.</p>}
          {!loading && !loadError && !visibleProjects.length && <p className="text-sm text-zinc-500">Pro zadané filtry jsme nenašli žádné projekty.</p>}
        </div>
      </div>
    </div>
  );
}
