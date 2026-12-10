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
  manifest: "/lil-world/manifest.webmanifest",
  icons: {
    icon: [{ url: "/lil-world/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/lil-world/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: "Lil World", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    url: "/lil-world",
    title,
    description,
    siteName: "Lil World",
    images: [{ url: "/lil-world/icon-512.png", width: 512, height: 512, alt: "Lil World" }],
  },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#faf7f2",
  viewportFit: "cover",
};

export default function Page() {
  return <LilWorld />;
}
