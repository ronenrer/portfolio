import type { Metadata } from "next";
import { Noto_Sans_Hebrew } from "next/font/google";
import { Hebrew } from "@/components/Locale";
import "./hebrew.css";

// the Latin faces have no Hebrew letters: this takes over their font variables on this route
const title = Noto_Sans_Hebrew({ variable: "--font-title", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700"] });
const paragraph = Noto_Sans_Hebrew({ variable: "--font-paragraph", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700"] });
const condensed = Noto_Sans_Hebrew({ variable: "--font-condensed", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "RER - עיצוב ופיתוח אפליקציות ואתרים",
  description: "תיק עבודות — ארכיטקטורת מערכות, עיצוב ופיתוח.",
};

export default function HebrewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Hebrew className={`${title.variable} ${paragraph.variable} ${condensed.variable}`}>{children}</Hebrew>
  );
}
