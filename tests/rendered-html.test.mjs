import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const raw = await readFile(".next/server/app/index.html", "utf8");
const html = raw.replace(/<script[\s\S]*?<\/script>/gi, "");

test("first paint explains the role and leads directly to ContractLens without scripts", () => {
  assert.match(html, /<html lang="en-AU"/);
  assert.match(html, /<h1[^>]*>Alan Huang/);
  assert.match(html, /Full-stack developer/);
  assert.match(html, /Melbourne/);
  assert.match(html, /Australian citizen with full work rights/);
  assert.match(html, /href="https:\/\/contractlens-iota\.vercel\.app\/"[^>]*>Try ContractLens/);
  assert.ok(html.indexOf("Try ContractLens") < html.indexOf('id="contractlens"'));
  assert.match(html, /id="price-mode"/);
  assert.match(html, /for="price-mode"/);
  assert.match(html, /Skip to content/);
  assert.doesNotMatch(html, /[—]|Stack House|165 (tests|automated)|codex-preview|Your site is taking shape/);
});

test("all evidence, legacy anchors and project destinations survive static rendering", () => {
  for (const text of [
    "Plain Claude",
    "Original plugin",
    "Revised plugin",
    "five fields",
    "createdAt",
    "Relational Workspace",
    "PHP Announcements API",
    "Guided lab",
    "NBA Player Hub",
    "ticket-eval",
    "six regression tests",
    "self-taught developer in Melbourne",
    "first paid software role",
  ])
    assert.ok(html.includes(text), text);
  for (const id of [
    "top",
    "menu",
    "contact",
    "main-content",
    "about",
    "contractlens",
    "diner",
    "diner-scene",
    "open-source",
  ])
    assert.ok(html.includes('id="' + id + '"'), id);
  for (const link of [
    "mailto:alan.huang5@gmail.com",
    "https://www.linkedin.com/in/alan-h-943257244/",
    "https://github.com/phatpanda6",
    "https://github.com/phatpanda6/contractlens/tree/main/docs/real-codebase-trial",
    "https://github.com/o8-run/o8/pull/3340",
    "https://github.com/phatpanda6/php-announcements-api",
  ])
    assert.ok(html.includes('href="' + link + '"'), link);
  assert.doesNotMatch(html, /href=""|href="#"|phatpanda6\/ticket-eval|hurttlocker/);
});

test("canonical and crawler cards use the public site and an actual 1200 by 630 image", async () => {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alan-huang-portfolio.vercel.app").origin;
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, url + "/");
  for (const tag of ["og:image", "twitter:image"])
    assert.ok(html.includes(tag + '" content="' + url + '/og.png"'), tag);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.match(html, /og:title" content="Alan Huang/);
  const png = await readFile("public/og.png");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test("prerenders the Lil World availability page with correct weekdays", async () => {
  const html = await readFile(new URL("../.next/server/app/lil-world.html", import.meta.url), "utf8");
  assert.match(html, /<title>Lil World · When are you free\?<\/title>/);
  assert.match(html, /noindex/);
  assert.match(html, /Fri 11 Dec/);
  assert.match(html, /Fri 25 Dec.*?Christmas Day/s);
  assert.match(html, /Thu 31 Dec.*?New Year&#x27;s Eve/s);
  assert.match(html, /Best days/);
  assert.match(html, /Day by day/);
});
