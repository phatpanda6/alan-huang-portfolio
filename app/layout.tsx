import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Alan Huang | Full-stack developer in Melbourne";
const description =
  "I built ContractLens to catch breaking API changes. See what Claude found when I put my plugin to the test.";
const image = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Alan Huang, full-stack developer in Melbourne. Try the ContractLens price test.",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alan-huang-portfolio.vercel.app"),
  title,
  description,
  authors: [{ name: "Alan Huang" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Alan Huang",
    locale: "en_AU",
    url: "/",
    title,
    description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <head>
        <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/mono.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
