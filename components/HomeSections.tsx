"use client";

import { useEffect, useState } from "react";
import type { HomeSectionEntry, Project } from "@/lib/portfolio-types";

/**
 * The page's sections. After a jump from the menu, the section that was jumped to is mounted afresh once the
 * wipe is over (`section-replay`), so its entrance animations play then, as they would on a normal scroll.
 */
export function HomeSections({
  sections,
  onProjectClick,
}: {
  sections: HomeSectionEntry[];
  onProjectClick: (project: Project) => void;
}) {
  const [generation, setGeneration] = useState<Record<string, number>>({});

  useEffect(() => {
    const onReplay = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; handled: boolean }>).detail;
      if (!detail || !sections.some((s) => s.id === detail.id)) return;
      detail.handled = true;
      setGeneration((g) => ({ ...g, [detail.id]: (g[detail.id] ?? 0) + 1 }));
    };
    window.addEventListener("section-replay", onReplay);
    return () => window.removeEventListener("section-replay", onReplay);
  }, [sections]);

  return (
    <>
      {sections.map(({ id, Component }) => (
        <Component key={`${id}-${generation[id] ?? 0}`} onProjectClick={onProjectClick} />
      ))}
    </>
  );
}
