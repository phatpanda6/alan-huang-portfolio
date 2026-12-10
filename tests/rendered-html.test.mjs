import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  return readFile(
    new URL("../.next/server/app/index.html", import.meta.url),
    "utf8",
  );
}

test("prerenders Alan Huang's portfolio", async () => {
  const html = await render();
  assert.match(html, /<title>Alan Huang \| Full-Stack Developer<\/title>/i);
  assert.match(html, /Software that<br\s*\/?><em>holds up\./);
  assert.match(html, /ContractLens/);
  assert.match(html, /PHP Announcements API/);
  assert.match(html, /Relational Workspace/);
  assert.match(html, /NBA Player Hub/);
  assert.match(html, /mailto:alan\.huang5@gmail\.com/);
  assert.match(html, /Skip to content/);
  assert.match(
    html,
    /rel="canonical" href="https:\/\/alan-huang-portfolio\.vercel\.app\/?"/,
  );
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/);
});

test("exposes project evidence without requiring the 3D scene", async () => {
  const html = await render();
  assert.match(html, /href="https:\/\/contractlens-iota\.vercel\.app\/"/);
  assert.match(
    html,
    /href="https:\/\/github.com\/phatpanda6\/php-announcements-api"/,
  );
  assert.match(html, /id="menu"/);
  assert.match(html, /id="about"/);
  assert.match(html, /SQLite/);
  assert.match(html, /Verified workflow/);
  assert.match(html, /Validation and persistence/);
  assert.match(html, /id="diner"/);
});

test("removes starter assets and keeps accessibility safeguards", async () => {
  const [page, component, css, layout, packageJson] = await Promise.all([
    readFile(
      new URL("../app/components/StackHouse.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../app/components/DriftLens.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<main id="main-content">/);
  assert.match(page, /aria-labelledby="menu-title"/);
  assert.match(component, /type="range"/);
  assert.match(component, /aria-valuetext/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.case-heading-copy\s*>\s*\.button\s*{[^}]*margin:/s);
  assert.match(css, /\.status-grid\s*{[^}]*scroll-margin-top:/s);
  assert.match(css, /\.status-grid article\s*{[^}]*padding-bottom:\s*2rem/s);
  assert.match(layout, /export const metadata/);
  assert.match(layout, /\/og\.png/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  await assert.rejects(access(new URL("../app/_sites-preview", root)));
});

test("prerenders the Lil World availability page with correct weekdays", async () => {
  const html = await readFile(
    new URL("../.next/server/app/lil-world.html", import.meta.url),
    "utf8",
  );
  assert.match(html, /<title>Lil World · When are you free\?<\/title>/);
  assert.match(html, /noindex/);
  assert.match(html, /Fri 11 Dec/);
  assert.match(html, /Fri 25 Dec.*?Christmas Day/s);
  assert.match(html, /Thu 31 Dec.*?New Year&#x27;s Eve/s);
  assert.match(html, /Best days/);
  assert.match(html, /Day by day/);
});
