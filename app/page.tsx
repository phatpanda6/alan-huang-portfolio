import Image from "next/image";
import { Instrument } from "./components/Instrument";
import { Mark, Monogram } from "./components/Marks";
import { links, projects } from "./work";
import grid from "../public/projects/workspace-grid.webp";
import check from "../public/projects/contractlens-check.webp";

function Header() {
  const resume = (
    <>
      Résumé <Mark name="outbound" />
    </>
  );
  return (
    <header>
      <div className="wrap bar flex items-center">
        <a href="#top" aria-label="Alan Huang, back to top">
          <Monogram />
        </a>
        <nav className="flex items-center" aria-label="Sections">
          <a href="#menu">Work</a>
          <a href="#about">About</a>
        </nav>
        <nav className="connect flex items-center" aria-label="Contact and profiles">
          <a href={links.github} aria-label="GitHub" title="GitHub">
            <Mark name="github" />
          </a>
          <a href={links.linkedin} aria-label="LinkedIn" title="LinkedIn">
            <Mark name="linkedin" />
          </a>
          <a href={links.email} aria-label="Email Alan" title="Email Alan">
            <Mark name="email" />
          </a>
          {links.resume ? (
            <a className="resume" href={links.resume}>
              {resume}
            </a>
          ) : (
            <button type="button" className="resume" disabled title="Résumé coming soon">
              {resume}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

function Intro() {
  return (
    <section className="hero wrap" aria-labelledby="name">
      <div className="intro">
        <p className="kicker available">
          <i aria-hidden="true" />
          Open to work <span>/</span> Melbourne, AU
        </p>
        <h1 id="name">
          Alan Huang<span>.</span>
        </h1>
        <p className="role">Full-stack developer</p>
        <p className="pitch">
          I built <strong>ContractLens</strong> to find out which API changes actually break your code.
        </p>
        <div className="actions flex items-center">
          <a href={links.demo} className="primary">
            Try ContractLens <Mark name="outbound" />
          </a>
          <a href="#contractlens" className="inline">
            Case study <Mark name="down" />
          </a>
        </div>
        <p className="rights">Australian citizen with full work rights</p>
      </div>
      <Instrument />
    </section>
  );
}

function Experiment() {
  const trial = links.repo + "/tree/main/docs/real-codebase-trial";
  return (
    <section id="menu" className="wrap" aria-labelledby="feature">
      <article className="feature" id="contractlens">
        <div className="section-label kicker">
          <i aria-hidden="true" />
          Featured project <span>01 / 04</span>
        </div>
        <div className="split">
          <div>
            <h2 id="feature">ContractLens</h2>
            <p className="tech">TypeScript · Next.js · PostgreSQL · Prisma</p>
            <div className="pair">
              <a className="inline" href={links.repo}>
                Source code <Mark name="outbound" />
              </a>
              <a className="inline" href={links.demo}>
                Live demo <Mark name="outbound" />
              </a>
            </div>
          </div>
          <div className="story">
            <h3>Claude caught a bug my plugin missed.</h3>
            <p>
              I made five changes to a response from my own app, then asked Claude Code to find what broke,
              with and without my plugin.
            </p>
            <p>
              My test stopped at the first error. Claude read past it and spotted a second break in{" "}
              <code>createdAt</code>. My plugin gave that field the same warning as a harmless change.
            </p>
            <p>
              So I changed the plugin to test one field at a time. Now it can show the failing test for each
              break.
            </p>
            <figure className="trials">
              <figcaption>Runs that got all five fields right</figcaption>
              {["Plain Claude", "Original plugin", "Revised plugin"].map((name, index) => (
                <div className="trial" key={name}>
                  <span>{name}</span>
                  <span aria-hidden="true" className="track">
                    {[0, 1, 2].map((n) => (
                      <i key={n} />
                    ))}
                  </span>
                  <strong>{index === 1 ? "0" : "3"} / 3</strong>
                </div>
              ))}
            </figure>
            <p className="fine">
              I reused the same example to check the fix. That tells me it worked here. I’d need a fresh set
              of changes to test how well it generalises.
            </p>
            <a className="inline" href={trial}>
              Read the experiment and raw results <Mark name="outbound" />
            </a>
            <details>
              <summary>
                How the checker works <Mark name="plus" />
              </summary>
              <p>
                One TypeScript checker compares a saved API response with a new one. The web app keeps the
                history in PostgreSQL. The CLI returns 0 for a pass, 1 for a breaking change and 2 for invalid
                input.
              </p>
              <p>
                The Claude Code plugin traces each change to the code reading it. It only calls a break
                confirmed when the original passes and the isolated change fails a test.
              </p>
              <Image
                src={check}
                alt="ContractLens reports two breaking changes. The price changed type and the title disappeared."
                unoptimized
              />
              <p className="fine">
                The public demo uses shared sample data. The plugin runs separately in Claude Code.
              </p>
            </details>
          </div>
        </div>
      </article>
    </section>
  );
}

function OtherWork() {
  return (
    <>
      <section className="wrap band" id="open-source" aria-labelledby="opensource-title">
        <div className="section-label kicker">
          <i aria-hidden="true" />
          Open source <span>02 / 04</span>
        </div>
        <div className="split">
          <div>
            <h2 id="opensource-title">
              o8 <span>#3340</span>
            </h2>
            <p className="tech">React · TypeScript · Vitest</p>
          </div>
          <div className="story">
            <h3>When “Copied” didn’t mean copied.</h3>
            <p>
              The button said “Copied” before the browser had finished writing to the clipboard. I made it
              wait for success and added six regression tests covering timing, failure and feedback. The
              maintainers merged the fix.
            </p>
            <a className="inline" href={links.pr}>
              View merged pull request <Mark name="outbound" />
            </a>
          </div>
        </div>
      </section>
      <section className="wrap band" id="projects" aria-labelledby="more">
        <div className="section-label kicker">
          <i aria-hidden="true" />
          Selected work <span>03 / 04</span>
        </div>
        <div className="split">
          <h2 id="more">More projects</h2>
          <div className="index-list">
            {projects.map((project) => (
              <details key={project.name}>
                <summary>
                  <span>
                    {project.name}
                    <small>{project.category}</small>
                  </span>
                  <Mark name="plus" />
                </summary>
                <p>
                  {project.intro} {project.detail}
                </p>
                {project.image && (
                  <Image
                    src={grid}
                    alt="Workspace with editable columns and a live sum of the price column"
                    unoptimized
                  />
                )}
                {project.url && (
                  <div className="pair">
                    <a className="inline" href={project.url}>
                      {project.action} <Mark name="outbound" />
                    </a>
                    {project.demo && (
                      <a href={project.demo} className="inline">
                        Open demo <Mark name="outbound" />
                      </a>
                    )}
                  </div>
                )}
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function Home() {
  return (
    <div className="portfolio" id="top">
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Intro />
        <Experiment />
        <OtherWork />
        <section className="wrap band" id="about" aria-labelledby="about-title">
          <div className="section-label kicker">
            <i aria-hidden="true" />
            About <span>04 / 04</span>
          </div>
          <div className="split">
            <h2 id="about-title">A bit about me</h2>
            <div className="story">
              <p>
                I’m Alan, a self-taught developer in Melbourne. I’m looking for my first paid software role. I
                like building full-stack tools and testing where AI helps.
              </p>
              <p>
                I studied software engineering and commerce at Monash from 2020 to 2022 and left before
                completing either degree. I’ve worked in online fulfilment at Myer since October 2022. I build
                my own projects outside work.
              </p>
              <p>I’m an Australian citizen with full work rights.</p>
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <p className="kicker">Get in touch</p>
          <a className="mail" href={links.email}>
            alan.huang5@gmail.com <Mark name="outbound" />
          </a>
          <div className="lower flex items-center">
            <a href={links.github}>
              GitHub <Mark name="outbound" />
            </a>
            <a href={links.linkedin}>
              LinkedIn <Mark name="outbound" />
            </a>
            <a href="#top">
              Back to top <Mark name="up" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
