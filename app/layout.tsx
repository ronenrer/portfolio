import type { Metadata } from "next";
import {
  Inter,
  Manrope,
  Instrument_Serif,
  Sofia_Sans_Condensed,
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

const condensed = Sofia_Sans_Condensed({
  variable: "--font-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
});

// the logotype
const logo = Space_Grotesk({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const splineMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
  weight: ["300", "400"],
});

// the project names
const heading = Anton({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Ronen Rashty — Technical Consultant",
  description: "Portfolio — systems architecture, design, and engineering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${title.variable} ${paragraph.variable} ${display.variable} ${condensed.variable} ${splineMono.variable} ${logo.variable} ${heading.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
