"use client";

import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "What I Do", id: "what-i-do" },
  { label: "Systems", id: "systems" },
  { label: "Craft", id: "services" },
  { label: "Process", id: "process" },
  { label: "Work", id: "work" },
  { label: "Philosophy", id: "approach" },
  { label: "Capabilities", id: "capabilities" },
  { label: "Contact", id: "contact" },
];

/** The menu's links for this page, and which of their sections is being read. */
export function useMenuSections(menuOpen: boolean) {
  const [items, setItems] = useState(NAV_ITEMS);
  const [current, setCurrent] = useState<string | null>(null);

  // Keep only links whose section exists on this page, in page order.
  useEffect(() => {
    const update = () => {
      const found = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        return el ? { item, top: el.getBoundingClientRect().top + window.scrollY } : null;
      }).filter((x): x is { item: (typeof NAV_ITEMS)[number]; top: number } => x !== null);
      found.sort((a, b) => a.top - b.top);
      setItems(found.map((x) => x.item));
    };
    update();
    const t = window.setTimeout(update, 600);
    return () => window.clearTimeout(t);
  }, []);

  // the section being read is the last one whose top has passed the middle of the screen
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let found: string | null = null;
      for (const { id } of items) {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (!box) continue;
        const top = box.top;
        if (top <= window.innerHeight / 2) found = id;
      }
      setCurrent(found);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items, menuOpen]);

  return { items, current };
}

export type MenuSections = ReturnType<typeof useMenuSections>;
