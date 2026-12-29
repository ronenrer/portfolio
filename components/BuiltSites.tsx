"use client";

import { useIsRtl } from "@/components/Locale";

/**
 * Sites built front and back end, shown under the project bars in the Work list: name, link and one line.
 * `he` is the Hebrew line shown on the Hebrew site.
 */
const SITES: { name: string; href: string; en: string; he: string }[] = [
  {
    name: "Zhuti",
    href: "https://zhuti.co.il",
    en: "A Hebrew site that helps people claim medical-related benefits: topic pages, calculators, forms and a callback request. Built front and back end.",
    he: "אתר בעברית שעוזר למצות זכויות רפואיות: עמודי נושא, מחשבונים, טפסים ובקשת שיחה חוזרת. פיתוח צד לקוח וצד שרת.",
  },
  {
    name: "Shenkar",
    href: "https://www.shenkar.ac.il",
    en: "The website of Shenkar, a public college of engineering, design and art in Ramat Gan. Built front and back end.",
    he: "האתר של שנקר, מכללה ציבורית להנדסה, עיצוב ואמנות ברמת גן. פיתוח צד לקוח וצד שרת.",
  },
  {
    name: "Access Israel",
    href: "https://aisrael.org",
    en: "The website of Access Israel, a nonprofit for accessibility and inclusion, in Hebrew, Arabic and English: guides, an accessibility courses campus, emergency support and donations. Built front and back end.",
    he: "האתר של נגישות ישראל, עמותה לקידום נגישות והכלה, בעברית, בערבית ובאנגלית: מדריכים, קמפוס קורסי נגישות, סיוע בחירום ותרומות. פיתוח צד לקוח וצד שרת.",
  },
];

export function BuiltSites() {
  const rtl = useIsRtl();
  return (
    <div className="built-sites border-t border-[#121212]/15 px-6 pb-16 pt-10 text-[#121212] md:px-12">
      <p className="font-mono text-[13px] font-normal tracking-[0.16em] text-[#121212]/60 rtl:text-[15px]">
        {rtl ? "נבנו מקצה לקצה" : "also built, front and back end"}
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
                {s.name} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1 rtl:rotate-[-90deg] rtl:group-hover:-translate-x-1">↗</span>
              </span>
              <span className="text-sm leading-relaxed text-[#121212]/70 md:text-base">{rtl ? s.he : s.en}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
