import Link from "next/link";
import type { Metadata } from "next";
import { Journey } from "./Journey";
import { stops, Still, Story } from "./stops";
import "./journey.css";

const title = "Melbourne by rail | Alan Huang";
const description =
  "Explore my work in five stops, from the clocks at Flinders Street to Parliament House after dark.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/melbourne" },
  openGraph: { title, description, url: "/melbourne", type: "website" },
  twitter: { title, description, card: "summary" },
};

export default function Melbourne() {
  return (
    <main className="journey">
      <Journey />
      <noscript>
        <article className="plainRide">
          <h1>Melbourne by rail</h1>
          <Link prefetch={false} href="/">
            Back to portfolio
          </Link>
          {stops.map((s, i) => (
            <section key={s.key} id={s.key}>
              <Still stop={s} />
              <small>
                {s.name} · {s.time}
              </small>
              <h2>{s.title}</h2>
              <div className="stopStory">
                <Story index={i} />
              </div>
            </section>
          ))}
        </article>
      </noscript>
    </main>
  );
}
