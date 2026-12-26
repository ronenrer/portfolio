"use client";

import { useState } from "react";
import type { Project } from "@/lib/portfolio-types";
import { HOME_SECTIONS_V4 } from "@/lib/home-sections-v4";
import { HomeSections } from "@/components/HomeSections";
import { StructuralGrid } from "@/components/StructuralGrid";
import { CustomCursor } from "@/components/CustomCursor";
import { Hero } from "@/components/Hero";
import { SiteMenu } from "@/components/SiteMenu";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectModal } from "@/components/ProjectModal";

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <div className="min-h-screen bg-surface text-primary selection:bg-primary selection:text-surface flex flex-col relative cursor-none md:cursor-auto font-sans font-medium overflow-x-clip">
      <StructuralGrid />
      <CustomCursor />
      <SiteMenu flat tagline />
      <Hero dots />

      <main className="flex-1 w-full">
        <div className="page-width">
          <HomeSections sections={HOME_SECTIONS_V4} onProjectClick={setSelectedProject} />
          <SiteFooter />
        </div>
      </main>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
