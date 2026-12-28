"use client";

import { useT } from "@/components/Locale";
import type { MouseEvent } from "react";
import type { MenuSections } from "@/components/useMenuSections";
import { goToSection } from "@/lib/window-to";

/** The menu on phones: a full screen of large links, with the contact details at its foot. */
export function MobileMenu({ open, items, current, onNavigate }: MenuSections & { open: boolean; onNavigate: () => void }) {
  const t = useT();
  const openSection = (e: MouseEvent, id: string) => {
    e.preventDefault();
    // the link of the section already on screen only closes the sheet
    if (id === current) return onNavigate();
    // the sheet stays up until the page is swapped under the wipe (SiteMenu closes it on "section-jump"), so only the next page animates
    if (!goToSection(id)) onNavigate();
  };

  return (
    <nav className="sheet" aria-label={t("Sections")} data-open={open || undefined}>
      <ol>
        {items.map(({ label, id }, i) => (
          <li key={id}>
            <a href={`#${id}`} onClick={(e) => openSection(e, id)} aria-current={id === current ? "location" : undefined} aria-disabled={id === current || undefined}>
              <span>{t(label)}</span>
              <small aria-hidden>{String(i + 1).padStart(2, "0")}</small>
            </a>
          </li>
        ))}
      </ol>
      <footer>
        <p>
          <span>{t("Email")}</span>
          <a href="mailto:hello@ronen.com">hello@ronen.com</a>
        </p>
        <p>
          <span>LinkedIn</span>
          {/* no profile address on the site yet, as in the contact section */}
          <a href="#" onClick={(e) => e.preventDefault()}>
            {t("Profile ↗")}
          </a>
        </p>
      </footer>
    </nav>
  );
}
