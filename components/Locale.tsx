"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { HE } from "@/lib/he";

type Locale = "en" | "he";

const LocaleContext = createContext<Locale>("en");

/** `t(english)` gives the copy in the page's language, or the English itself where there is none. */
export function useT() {
  const locale = useContext(LocaleContext);
  return useCallback((english: string) => (locale === "he" ? (HE[english] ?? english) : english), [locale]);
}

export function useIsRtl() {
  return useContext(LocaleContext) === "he";
}

/** A right-to-left Hebrew page: the wrapper covers the server render, the document follows once mounted. */
export function Hebrew({ children, className }: { children: ReactNode; className: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const before = { lang: root.lang, dir: root.dir };
    root.lang = "he";
    root.dir = "rtl";
    return () => {
      root.lang = before.lang;
      root.dir = before.dir;
    };
  }, []);

  return (
    <LocaleContext.Provider value="he">
      <div lang="he" dir="rtl" className={className}>
        {children}
      </div>
    </LocaleContext.Provider>
  );
}
