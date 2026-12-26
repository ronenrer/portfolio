"use client";

import { useT } from "@/components/Locale";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="h-32 border-t border-arch flex items-center justify-center text-xs text-muted uppercase tracking-widest">
      <span>
        © 2026 <bdi dir="ltr">RER</bdi> — {t("Design & Structure")}
      </span>
    </footer>
  );
}
