import type { HomeSectionEntry } from "@/lib/portfolio-types";
import { Strategy } from "@/components/Strategy";
import { SystemsArchitecture } from "@/components/SystemsArchitecture";
import { Services } from "@/components/Services";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { Approach } from "@/components/Approach";
import { Methodology } from "@/components/Methodology";
import { Contact } from "@/components/Contact";

export const HOME_SECTIONS: HomeSectionEntry[] = [
  { id: "strategy", Component: Strategy },
  { id: "systems", Component: SystemsArchitecture },
  { id: "services", Component: Services },
  { id: "work", Component: ProjectsGrid },
  { id: "approach", Component: Approach },
  { id: "methodology", Component: Methodology },
  { id: "contact", Component: Contact },
];
