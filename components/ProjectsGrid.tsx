"use client";

import type { HomeSectionProps, Project } from "@/lib/portfolio-types";
import { BentoCard } from "@/components/BentoCard";

export function ProjectsGrid({ onProjectClick }: HomeSectionProps) {
  const projects: Project[] = [
    { title: "Boosty (BoostAI)", id: "boosty", tag: "Minisites & App UX", type: "technical", span: "col-span-1 md:col-span-12" },
    { title: "Regulus", id: "regulus", tag: "Design Language · WordPress", type: "technical", span: "col-span-1 md:col-span-6 row-span-1" },
    { title: "Padel Tel Aviv", id: "padel", tag: "Interactive Design", type: "organic", span: "col-span-1 md:col-span-6 row-span-1" },
    { title: "Alma", id: "alma", tag: "Community Platform", type: "organic", span: "col-span-1 md:col-span-5 row-span-1" },
    { title: "Ethereal Builder", id: "ethereal", tag: "Design Systems", type: "technical", span: "col-span-1 md:col-span-7 row-span-1" },
  ];

  const handleProjectClick = onProjectClick ?? (() => {});

  return (
    <section id="work" className="section py-32 overflow-hidden">
      <div className="mb-16 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-primary uppercase">Project Archive</h2>
        <span className="font-mono text-xs text-muted uppercase tracking-widest">Selected Works / Bento</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
        {projects.map((project, idx) => (
          <BentoCard key={idx} project={project} idx={idx} onClick={handleProjectClick} />
        ))}
      </div>
    </section>
  );
}
