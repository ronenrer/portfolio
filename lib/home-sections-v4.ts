import type { HomeSectionEntry } from "@/lib/portfolio-types";
import { HOME_SECTIONS_V2 } from "@/lib/home-sections-v2";
import { WorkAccordion } from "@/components/WorkAccordion";

/** The home page: the v2 page with the Work section as an accordion of projects (an experiment). */
export const HOME_SECTIONS_V4: HomeSectionEntry[] = HOME_SECTIONS_V2.map((s) => (s.id === "work" ? { id: "work", Component: WorkAccordion } : s));
