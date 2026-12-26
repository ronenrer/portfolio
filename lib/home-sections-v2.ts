import type { HomeSectionEntry } from "@/lib/portfolio-types";
import { Strategy } from "@/components/Strategy";
import { WhatIDo } from "@/components/WhatIDo";
import { Services } from "@/components/Services";
import { ProjectsStack } from "@/components/ProjectsStack";
import { ProcessCanvas } from "@/components/ProcessCanvas";
import { ApproachSection } from "@/components/ApproachV2";
import { Contact } from "@/components/Contact";

export const HOME_SECTIONS_V2: HomeSectionEntry[] = [
  { id: "strategy", Component: Strategy },
  { id: "what-i-do", Component: WhatIDo },
  { id: "services", Component: Services },
  { id: "process", Component: ProcessCanvas },
  { id: "work", Component: ProjectsStack },
  { id: "approach", Component: ApproachSection },
  { id: "contact", Component: Contact },
];
