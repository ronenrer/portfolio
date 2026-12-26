import type { Metadata } from "next";
import "./titles.css";

// a try-out of the home page, so it stays out of search results
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return <div className="titles-anton">{children}</div>;
}
