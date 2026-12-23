import Link from "next/link";
import { links, projects } from "../work";

export const stops = [
  {
    name: "Flinders Street",
    short: "Flinders",
    time: "8:00 am",
    title: "Alan Huang",
    key: "flinders",
    view: "The corner entrance of Flinders Street Station: the arch and row of clocks beneath a copper dome, with the brick wing running along Flinders Street.",
  },
  {
    name: "Southern Cross",
    short: "Southern Cross",
    time: "11:00 am",
    title: "ContractLens",
    key: "southern-cross",
    view: "From the Collins Street concourse at Southern Cross, trains line the platforms beneath the wave-shaped roof.",
  },
  {
    name: "Collins Street",
    short: "Collins",
    time: "3:00 pm",
    title: "Selected work",
    key: "collins",
    view: "The Gothic row on Collins Street: the cream arches and red clock turret of the Olderfleet, striped brick fronts and the Rialto’s round tower, with taxis at the kerb and glass towers behind.",
  },
  {
    name: "Yarra Park",
    short: "MCG",
    time: "7:00 pm",
    title: "Open source",
    key: "mcg",
    view: "From the stands at the MCG, a packed crowd watches a game of Australian rules football at sunset.",
  },
  {
    name: "Parliament",
    short: "Parliament",
    time: "9:00 pm",
    title: "Get in touch",
    key: "parliament",
    view: "Parliament House at night: a lit colonnade between two stone pavilions, above a wide flight of steps lined with globe lamps.",
  },
];
export function Still({ stop }: { stop: (typeof stops)[number] }) {
  return (
    <div
      className="still"
      role="img"
      aria-label={stop.view}
      style={{ backgroundImage: "url(/melbourne/" + stop.key + ".webp)" }}
    />
  );
}

export function Story({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <p>
            I’m a full-stack developer in Melbourne. I build tools to find out which API changes actually
            break your code.
          </p>
          <p>Australian citizen with full work rights.</p>
          <div>
            <a href={links.github}>GitHub ↗</a>
            <a href={links.linkedin}>LinkedIn ↗</a>
          </div>
        </>
      );
    case 1:
      return (
        <>
          <p>
            My Claude Code plugin checks whether an API change breaks the app using it. Claude spotted a bug
            my first version missed, so I changed it to test one field at a time.
          </p>
          <details>
            <summary>Try the price test</summary>
            <label className="priceSwitch">
              <input type="checkbox" /> Add quotes to the price
              <code>
                <span>89.99 → $89.99</span>
                <span>&quot;89.99&quot; → TypeError</span>
              </code>
            </label>
            <p>
              The app calls <code>price.toFixed(2)</code>. Adding quotes turns the number into text, so that
              call fails.
            </p>
          </details>
          <div>
            <a href={links.demo}>Live demo ↗</a>
            <Link prefetch={false} href="/#contractlens">
              Experiment
            </Link>
            <a href={links.repo}>Code ↗</a>
          </div>
        </>
      );
    case 2:
      return (
        <>
          {projects.map((p) => (
            <details key={p.name}>
              <summary>{p.name}</summary>
              <p>
                {p.intro} {p.detail}
              </p>
              {p.url && <a href={p.url}>{p.action} ↗</a>} {p.demo && <a href={p.demo}>Demo ↗</a>}
            </details>
          ))}
        </>
      );
    case 3:
      return (
        <>
          <p>
            In o8, “Copied” appeared too early. I made the button wait for success and added six regression
            tests.
          </p>

          <a href={links.pr}>Merged o8 pull request &#35;3340 ↗</a>
        </>
      );
    default:
      return (
        <>
          <p>
            I’m a self-taught developer looking for my first paid software role. I like building full-stack
            tools and testing where AI helps.
          </p>
          <a href={links.email}>{links.email.replace("mailto:", "")}</a>
          <div>
            <a href={links.github}>GitHub ↗</a>
            <a href={links.linkedin}>LinkedIn ↗</a>
            <Link prefetch={false} href="/">
              Portfolio
            </Link>
          </div>
        </>
      );
  }
}
