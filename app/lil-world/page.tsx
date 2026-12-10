import type { Metadata, Viewport } from "next";
import LilWorld from "./LilWorld";
import "./lil-world.css";

const title = "Lil World · When are you free?";
const description = "Tap the days you're free, 11–31 Dec 2026. Saves live for everyone.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/lil-world" },
  openGraph: { type: "website", url: "/lil-world", title, description, siteName: "Lil World" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#faf7f2",
};

export default function Page() {
  return <LilWorld />;
}
