import type { Metadata } from "next";
import { Karantina, Noto_Sans_Hebrew } from "next/font/google";
import { Hebrew } from "@/components/Locale";
import "./hebrew.css";

// the Latin faces have no Hebrew letters: this takes over their font variables on this route
const title = Noto_Sans_Hebrew({ variable: "--font-title", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700", "800"] });
const paragraph = Noto_Sans_Hebrew({ variable: "--font-paragraph", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700"] });
const condensed = Noto_Sans_Hebrew({ variable: "--font-condensed", subsets: ["hebrew", "latin"], weight: ["400", "500", "600", "700"] });
// a tall, tight display face with Hebrew letters, for the project titles in the work list
const karantina = Karantina({ variable: "--font-karantina", subsets: ["hebrew", "latin"], weight: ["700"] });

export const metadata: Metadata = {
  title: "RER - עיצוב ופיתוח אפליקציות ואתרים",
  description: "תיק עבודות — אתרים, דפי נחיתה ואפליקציות, מעיצוב ועד פיתוח.",
  openGraph: {
    title: "RER - עיצוב ופיתוח אפליקציות ואתרים",
    description: "תיק עבודות — אתרים, דפי נחיתה ואפליקציות, מעיצוב ועד פיתוח.",
    locale: "he_IL",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
  },
};

export default function HebrewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Hebrew className={`${title.variable} ${paragraph.variable} ${condensed.variable} ${karantina.variable}`}>{children}</Hebrew>
  );
}
