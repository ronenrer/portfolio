"use client";

import { useT } from "@/components/Locale";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { MenuSections } from "@/components/useMenuSections";
import { goToSection } from "@/lib/window-to";

/** The bar of links on wider screens (phones get MobileMenu). `expanded` shows it. Styles are in site-menu.css. */
export function Navbar({ items, current, expanded, onNavigate }: MenuSections & { expanded: boolean; onNavigate: () => void }) {
  const t = useT();
  // The red dot marks the section being read, and visits whichever link is hovered or focused.
  // It rests after the last link while no section with a link is on screen.
  const linksRef = useRef<HTMLDivElement>(null);
  const dotHome = useRef<HTMLDivElement>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  // null while the dot is at rest
  const [dotShift, setDotShift] = useState<{ x: number; y: number } | null>(null);
  const marked = pointed ?? current;
  // true while the dot rides along with the cursor
  const [following, setFollowing] = useState(false);
  const dotBack = () => {
    setPointed(null);
    setFollowing(false);
  };

  // the dot trails the cursor along the links, then glides back to its section when the cursor leaves
  const follow = (e: MouseEvent<HTMLElement>) => {
    const home = dotHome.current;
    const links = linksRef.current;
    if (!home || !links) return;
    const box = links.getBoundingClientRect();
    setFollowing(true);
    setDotShift({
      x: e.clientX - box.left - (home.offsetLeft + home.offsetWidth / 2),
      y: e.clientY - box.top - (home.offsetTop + home.offsetHeight / 2),
    });
  };

  // put the dot beside the marked link
  useEffect(() => {
    if (following) return;
    const place = () => {
      const home = dotHome.current;
      const link = marked ? linksRef.current?.querySelector<HTMLElement>(`a[href="#${marked}"]`) : null;
      // no link to mark, or the bar is not shown at this width
      if (!home || !link || !link.offsetWidth) return setDotShift(null);
      // the dot sits in the middle of the label
      const at = link.offsetLeft + link.offsetWidth / 2;
      setDotShift({
        x: at - (home.offsetLeft + home.offsetWidth / 2),
        y: link.offsetTop + link.offsetHeight / 2 - (home.offsetTop + home.offsetHeight / 2),
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [marked, current, items, expanded, following]);

  const openSection = (e: MouseEvent<HTMLElement>, id: string) => {
    e.preventDefault();
    // the link of the section already on screen does nothing
    if (id === current) return;
    dotBack();
    onNavigate();
    goToSection(id);
  };

  return (
    <nav data-open={expanded || undefined} onMouseMove={follow} onMouseLeave={dotBack}>
      <div ref={linksRef} className="links" onBlur={dotBack}>
        {items.map(({ label, id }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => openSection(e, id)}
            onFocus={() => setPointed(id)}
            onMouseEnter={() => setPointed(id)}
            onMouseLeave={() => setPointed(null)}
            aria-current={id === current ? "location" : undefined}
            aria-disabled={id === current || undefined}
          >
            {t(label)}
          </a>
        ))}

        <div ref={dotHome} className="dot">
          <i data-active={dotShift ? true : undefined} data-following={following || undefined} data-over-link={(dotShift && marked) ? true : undefined} style={{ translate: dotShift ? `${dotShift.x}px ${dotShift.y}px` : "0 0" }} />
        </div>
      </div>
    </nav>
  );
}
