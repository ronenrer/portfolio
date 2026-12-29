"use client";

import { useIsRtl } from "@/components/Locale";
import { SectionLabel } from "@/components/SectionLabel";
import { CodeRain } from "@/components/CodeRain";

/**
 * More sites I developed (front end from a mockup, WordPress back end), shown under the project bars in the Work list: name, link and one line.
 * `he` is the Hebrew line shown on the Hebrew site.
 */
const SITES: { name: string; nameHe: string; href: string; en: string; he: string }[] = [
  {
    name: "Shenkar",
    nameHe: "שנקר",
    href: "https://www.shenkar.ac.il",
    en: "Front-end development on WordPress for a large academic site, faithful to the design down to the half pixel.",
    he: "פיתוח פרונטאנד ב-WordPress לאתר אקדמי גדול, נאמן לעיצוב עד החצי פיקסל.",
  },
  {
    name: "Zhuti",
    nameHe: "זכותי",
    href: "https://zhuti.co.il",
    en: "Design implementation and WordPress development of a content-rich site for a leading institution in the field of social rights.",
    he: "הטמעת עיצוב ופיתוח WordPress לאתר תוכן עשיר למוסד מוביל בתחום הזכויות הסוציאליות.",
  },
  {
    name: "Access Israel",
    nameHe: "נגישות ישראל",
    href: "https://aisrael.org",
    en: "UI design, clean-code development, content migration and making the site accessible at the strictest level, for a nonprofit that promotes accessibility and inclusion, in Hebrew, Arabic and English.",
    he: "עיצוב ממשק, פיתוח קוד נקי, מיגרציית תוכן והנגשת האתר ברמה המחמירה ביותר, עבור עמותה לקידום נגישות והכלה, בעברית, בערבית ובאנגלית.",
  },
];

export function BuiltSites() {
  const rtl = useIsRtl();
  return (
    <div className="built-sites border-t border-[#121212]/15 px-6 pb-16 pt-10 text-[#121212] md:px-12">
      <div className="relative mx-auto max-w-4xl">
        <CodeRain size={72} className="absolute start-0 top-1 md:hidden" />
        <CodeRain size={104} className="absolute start-0 top-0 hidden md:block xl:start-auto xl:end-full xl:me-8" />
      <SectionLabel className="ps-24 md:ps-32 xl:ps-0 font-sans text-[13px] rtl:text-[15px] font-normal tracking-[0.16em]">
        {rtl ? "מפיגמה לקוד נקי, מדויק ומהיר. גם בלי AI" : "From Figma to clean, precise, fast code. Even without AI"}
      </SectionLabel>
      <p className="mt-0 ps-24 md:ps-32 xl:ps-0 font-mono text-[12px] tracking-[0.08em] text-[#121212]/60 md:text-[13px] rtl:text-[14px] rtl:tracking-normal">
        {rtl ? "פיתוח פרונטאנד · פיתוח CMS · יישום נגישות" : "Front-End Development · CMS Development · Accessibility Implementation"}
      </p>
      <ul className="mt-6 divide-y divide-[#121212]/10">
        {SITES.map((s) => (
          <li key={s.name}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-1 py-5 md:flex-row md:items-baseline md:gap-10"
            >
              <span className="text-2xl font-semibold tracking-[-0.03em] md:w-64 md:shrink-0">
                {rtl ? s.nameHe : s.name} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1 rtl:rotate-[-90deg] rtl:group-hover:-translate-x-1">↗</span>
              </span>
              <span className="text-sm leading-relaxed text-[#121212]/70 md:text-base">{rtl ? s.he : s.en}</span>
            </a>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
