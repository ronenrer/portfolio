import type { Metadata, Viewport } from "next";
import {
  Inter,
  Inter_Tight,
  Manrope,
  Instrument_Serif,
  Spline_Sans_Mono,
  Space_Grotesk,
  Anton,
} from "next/font/google";
import "./globals.css";

// titles, menu and buttons
const title = Inter({
  variable: "--font-title",
  subsets: ["latin"],
});

// the headings: Inter with tighter spacing, so titles look more condensed
const titleTight = Inter_Tight({
  variable: "--font-title-tight",
  subsets: ["latin"],
});

// body copy and small labels
const paragraph = Manrope({
  variable: "--font-paragraph",
  subsets: ["latin"],
});

const display = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

// the logotype
const logo = Space_Grotesk({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["600", "700"],
});

// variable font: one file for every weight, so Turbopack has a single font query to resolve
const splineMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
});

// the project names
const heading = Anton({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: "400",
});

// the phone's status bar keeps one dark colour, whatever section is behind it
export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: "RER - Design . Websites . Apps . Development",
  description: "Portfolio — websites, landing pages and apps, designed and built end to end.",
  metadataBase: new URL("https://ronenrashty.com"),
  openGraph: {
    type: "website",
    siteName: "Ronen Rashty",
    title: "RER - Design . Websites . Apps . Development",
    description: "Portfolio — websites, landing pages and apps, designed and built end to end.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${title.variable} ${titleTight.variable} ${paragraph.variable} ${display.variable} ${splineMono.variable} ${logo.variable} ${heading.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
