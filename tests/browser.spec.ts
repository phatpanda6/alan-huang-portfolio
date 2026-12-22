import { expect, test, type Page } from "@playwright/test";
import { links as portfolio } from "../app/work";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Injected into the page from the pinned local package, never fetched at runtime.
declare const axe: typeof import("axe-core");

const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const demo = "https://contractlens-iota.vercel.app/";
const shortcuts = [
  "https://github.com/phatpanda6",
  "https://www.linkedin.com/in/alan-h-943257244/",
  "mailto:alan.huang5@gmail.com",
];
const control = (page: Page) => page.locator("#price-mode");
const label = (page: Page) => page.locator('label[for="price-mode"], label:has(#price-mode)').first();
const heroLink = (page: Page) => page.getByRole("link", { name: /try contractlens/i }).first();

async function ready(page: Page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function checkMode(page: Page, changed: boolean) {
  await expect(control(page)).toBeChecked({ checked: changed });
  const text = await page.locator("main").innerText();
  expect(text).toMatch(changed ? /\bfail\b/i : /\bpass\b/i);
  expect(text.replace(/\s+/g, "")).toContain(changed ? '"89.99"' : "89.99");
}

async function checkAnchor(page: Page, hash: string) {
  await expect(page).toHaveURL(new RegExp(hash + "$"));
  await expect
    .poll(
      () =>
        page.evaluate((id) => {
          const target = document.querySelector(id)!.getBoundingClientRect();
          const bottom = document.querySelector("header")!.getBoundingClientRect().bottom;
          return target.top >= bottom - 1 && target.top < innerHeight;
        }, hash),
      { message: hash + " should land below the header" },
    )
    .toBe(true);
}

test.beforeAll(async () => {
  await mkdir("evidence", { recursive: true });
});

for (const [size, viewport] of Object.entries({ desktop, mobile })) {
  test(size + " • both price states, accessibility and visual regressions", async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ready(page);
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const before = await page.locator(".meter").boundingBox();
    const target = await heroLink(page).boundingBox();
    for (const state of ["pass", "fail"]) {
      if (state === "fail") await label(page).click();
      await checkMode(page, state === "fail");
      await page.mouse.move(1, 1);
      expect(await page.locator(".meter").boundingBox()).toEqual(before);
      expect(await heroLink(page).boundingBox()).toEqual(target);
      const file = size + "-" + state;
      const image = file + ".png";
      await page.screenshot({ path: "evidence/after-" + size + (state === "pass" ? "" : "-fail") + ".png" });
      if (state === "pass") {
        await page.screenshot({ path: "evidence/after-full-" + size + ".png", fullPage: true });
      }
      await expect.soft(page).toHaveScreenshot(image);
      const tree = await page.locator("body").ariaSnapshot();
      await writeFile("evidence/" + file + ".yml", tree);
      expect(tree).toContain("Alan Huang");
      expect(tree).toMatch(/Try ContractLens/i);
      await expect(control(page)).toHaveAccessibleName(state === "pass" ? "Add quotes" : "Remove quotes");
      const report = await page.evaluate(async () => {
        const { violations, passes, incomplete } = await axe.run();
        return { violations, passed: passes.map((r) => r.id), manual: incomplete.map((r) => r.id) };
      });
      await writeFile("evidence/axe-" + file + ".json", JSON.stringify(report, null, 2));
      expect
        .soft(report.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
        .toEqual([]);
    }
  });
}

test("320px to ultrawide • no sideways scroll and primary actions stay on screen", async ({ page }) => {
  await ready(page);
  for (const width of [
    320, 360, 362, 365, 368, 375, 390, 414, 480, 640, 767, 768, 820, 900, 1024, 1280, 1440, 1920, 2560, 3440,
  ]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : width < 768 ? 740 : 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect.soft(overflow, width + "px").toBeLessThanOrEqual(1);
    await expect(heroLink(page), width + "px").toBeInViewport({ ratio: 0.95 });
    for (const url of shortcuts) {
      await expect(
        page.locator('header a[href="' + url + '"]').first(),
        width + "px · " + url,
      ).toBeInViewport({ ratio: 0.95 });
    }
  }
});

test("keyboard only • skip link, tab order, focus and Space", async ({ page }) => {
  await ready(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /skip to content/i })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  for (let i = 0; i < 12 && !(await control(page).evaluate((el) => el.matches(":focus"))); i++) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus-visible")).toHaveCount(1);
  }
  await expect(control(page)).toBeFocused();
  await page.keyboard.press("Space");
  await checkMode(page, true);
  await page.keyboard.press("Space");
  await checkMode(page, false);
});

test("mobile • deep links, history and stable sticky shortcuts", async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page);
  await page.locator('a[href="#contractlens"]').first().click();
  await checkAnchor(page, "#contractlens");
  await page.locator('header a[href="#about"]').first().click();
  await checkAnchor(page, "#about");
  await page.goBack();
  await checkAnchor(page, "#contractlens");
  for (const hash of ["#menu", "#open-source", "#contact"]) {
    await page.goto("/" + hash);
    await checkAnchor(page, hash);
  }
  for (const href of shortcuts) {
    await expect(page.locator('header a[href="' + href + '"]').first()).toBeInViewport();
  }
});

test("no JavaScript or WebGL • usable work, shortcuts, reserved résumé button, legacy anchors and native toggle", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: mobile });
  const page = await context.newPage();
  await page.goto("/");
  await expect(heroLink(page)).toHaveAttribute("href", demo);
  await expect(page.locator('a[href="https://github.com/o8-run/o8/pull/3340"]').first()).toBeVisible();
  for (const id of ["#diner", "#diner-scene", "#menu", "#contractlens", "#about", "#contact"]) {
    await expect(page.locator(id)).toHaveCount(1);
  }
  const links = await page.locator("a").evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
  for (const href of new Set(links)) {
    expect(href).toMatch(/^(https:\/\/|mailto:|\/|#.)/);
    if (href?.startsWith("#")) await expect(page.locator(href)).toHaveCount(1);
  }
  if (portfolio.resume) {
    const resume = page.getByRole("link", { name: /résumé/i });
    await expect(resume).toHaveAttribute("href", portfolio.resume);
    const response = await page.request.get(portfolio.resume);
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  } else {
    await expect(page.getByRole("button", { name: /résumé/i })).toBeDisabled();
    await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
  }
  await label(page).click();
  await checkMode(page, true);
  await context.close();
});

test("WebGL unavailable • reduced motion and repeated toggles", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return /webgl/i.test(type) ? null : Reflect.apply(get, this, [type, ...args]);
      },
    });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page);
  await label(page).click({ clickCount: 11 });
  await checkMode(page, true);
  await label(page).click();
  await checkMode(page, false);
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) => a.playState === "running" && Number(a.effect?.getComputedTiming().activeDuration) > 50,
          ).length,
    ),
  ).toBe(0);
  expect(errors).toEqual([]);
});

test("slow 3G • core link is available as the page loads", async ({ page }) => {
  await page.setViewportSize(mobile);
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 400,
    downloadThroughput: 50_000,
    uploadThroughput: 50_000,
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(heroLink(page)).toBeInViewport({ timeout: 15_000 });
  await expect(heroLink(page)).toHaveAttribute("href", demo);
});

test("record a desktop walkthrough", async ({ browser, baseURL }, info) => {
  const context = await browser.newContext({
    baseURL,
    viewport: desktop,
    recordVideo: { dir: info.outputPath("video"), size: desktop },
  });
  const page = await context.newPage();
  const video = page.video()!;
  await ready(page);
  const point = await label(page).boundingBox();
  if (!point) throw Error("Missing price control");
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2, { steps: 50 });
  await label(page).click();
  await checkMode(page, true);
  const link = page.locator('a[href="#contractlens"]').first();
  const target = await link.boundingBox();
  if (!target) throw Error("Missing case study link");
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 75 });
  await link.click();
  await checkAnchor(page, "#contractlens");
  await page.mouse.move(1000, 500, { steps: 70 });
  await context.close();
  await video.saveAs("evidence/walkthrough.webm");
});

test("two crawler requests receive the complete share card and artwork", async ({ playwright, baseURL }) => {
  for (const [network, userAgent] of [
    ["linkedin", "LinkedInBot/1.0"],
    ["x", "Twitterbot/1.0"],
  ]) {
    const crawler = await playwright.request.newContext({ userAgent, baseURL });
    const page = await crawler.get("/");
    expect(page.ok()).toBe(true);
    const head = (await page.text()).split("</head>")[0];
    const key = network === "linkedin" ? "og" : "twitter";
    const metadata = (field: string) =>
      head.match(new RegExp(key + ":" + field + '" content="([^"]+)"'))?.[1];
    expect(metadata("title")).toContain("Alan Huang");
    expect(metadata("description")).toContain("ContractLens");
    const image = new URL(metadata("image")!);
    expect(image.protocol).toBe("https:");
    expect(image.pathname).toBe("/og.png");
    const art = await crawler.get(image.pathname);
    expect(art.headers()["content-type"]).toContain("image/png");
    const bytes = await art.body();
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    await writeFile("evidence/" + network + "-head.html", head + "</head>");
    await crawler.dispose();
  }
});

test("every CSS pixel from 320 through 3440 keeps the hero and header inside the viewport", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await ready(page);
  const failures = await page.evaluate(async () => {
    const viewport = document.createElement("iframe");
    viewport.style.cssText = "position:fixed;left:0;top:0;height:900px;visibility:hidden;border:none";
    const loaded = new Promise<void>((resolve) => (viewport.onload = () => resolve()));
    viewport.src = "/";
    document.body.appendChild(viewport);
    await loaded;
    const doc = viewport.contentDocument!;
    await doc.fonts.ready;
    const result = [];
    const important = Array.from(doc.querySelectorAll("header nav a, header .resume, .primary, .meter, h1"));
    for (let width = 320; width <= 3440; width++) {
      viewport.style.width = width + "px";
      const overflow = doc.documentElement.scrollWidth - width;
      const clipped = important.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.left < -1 || rect.right > width + 1;
      });
      if (overflow > 0 || clipped) result.push([width, overflow, clipped?.className]);
    }
    viewport.remove();
    return result;
  });
  await writeFile("evidence/widths.json", JSON.stringify({ first: 320, last: 3440, step: 1, failures }));
  expect(failures.slice(0, 10)).toEqual([]);
});

test("all project notes open from the keyboard and keep their links visible", async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page);
  const notes = page.locator("details");
  await expect(notes).toHaveCount(5);
  for (const note of await notes.all()) {
    await note.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(note.locator("p").first()).toBeVisible();
    for (const link of await note.locator("a").all()) await expect(link).toBeVisible();
    await page.keyboard.press("Space");
    await expect(note.locator("p").first()).toBeHidden();
  }
});

// Put the production HTML, styles, fonts and images in one portable, script-free file.
test("downloadable homepage works offline, including the price test and case study", async ({
  browser, request, baseURL,
}) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const source = await response.text();
  const resource = async (path: string) => {
    const url = new URL(path, baseURL);
    expect(url.origin).toBe(baseURL);
    const asset = await request.get(url.href);
    expect(asset.ok(), path).toBe(true);
    return asset;
  };
  const asData = async (path: string) => {
    const asset = await resource(path);
    const type = asset.headers()["content-type"].split(";")[0];
    return "data:" + type + ";base64," + (await asset.body()).toString("base64");
  };
  let css = "";
  for (const [, path] of source.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) {
    css += (await (await resource(path.replaceAll("&amp;", "&"))).text()) + "\n";
  }
  expect(css).toContain("#price-mode");
  for (const [match, path] of css.matchAll(/url\(["']?(\/[^)"']+)["']?\)/g)) {
    css = css.replaceAll(match, "url(" + (await asData(path)) + ")");
  }
  let body = source.split("<body>")[1].split("</body>")[0].replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  for (const [, path] of body.matchAll(/<img\b[^>]*\bsrc="(\/[^"]+)"/g)) {
    body = body.replaceAll('src="' + path + '"', 'src="' + (await asData(path)) + '"');
  }
  body = body.replace('href="/melbourne"', 'href="https://alan-huang-portfolio.vercel.app/melbourne"');
  const file = "evidence/Alan-Huang-Portfolio.html";
  const html = '<!doctype html><html lang="en-AU"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>Alan Huang | Full-stack developer in Melbourne</title><style>" +
    css + "</style></head><body>" + body + "</body></html>";
  expect(html).not.toMatch(/<script\b|\/_next\/static\/|url\(["']?\//);
  await mkdir("evidence", { recursive: true });
  await writeFile(file, html);
  const page = await browser.newPage({ javaScriptEnabled: false, offline: true, viewport: mobile });
  try {
    await ready(page, pathToFileURL(file).href);
    await expect(heroLink(page)).toBeInViewport();
    await checkMode(page, false);
    await label(page).click();
    await checkMode(page, true);
    await page.getByRole("link", { name: /case study/i }).click();
    await expect(page).toHaveURL(/#contractlens$/);
    await expect(page.locator("img")).toHaveCount(2);
    for (const img of await page.locator("img").all()) {
      await expect(img).toHaveAttribute("src", /^data:image\/webp;base64,/);
    }
  } finally {
    await page.close();
  }
});

test.describe("Melbourne by rail", () => {
  test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] } });

  async function capture(page: Page, name: string) {
    const data = await page.screenshot({ path: "evidence/rail-" + name + ".jpg", type: "jpeg", quality: 70 });
    console.log("JOURNEY:" + name + ":" + data.toString("base64") + ":END");
  }

  test("visitors can ride, pause, skip, browse every station and recover from context loss", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize(desktop);
    await ready(page, "/melbourne");
    const app = page.locator(".railApp");
    await expect(app).toHaveAttribute("data-render", "live", { timeout: 15000 });
    await capture(page, "cover");
    await page.setViewportSize(mobile);
    await capture(page, "phone");
    await page.getByRole("button", { name: "Start journey" }).click();
    await page.getByRole("button", { name: "Pause ride" }).click();
    await capture(page, "tram");
    await page.getByRole("button", { name: "Resume ride" }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("h1")).toHaveText("Alan Huang");
    await capture(page, "intro");
    await page.getByRole("button", { name: "Ride to Southern Cross" }).click();
    await page.getByRole("button", { name: "Skip ride" }).click();
    await expect(page.locator("h1")).toHaveText("ContractLens");
    await page.getByText("Try the price test").click();
    await page.getByRole("checkbox").check();
    await expect(page.getByText(/TypeError/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Live demo/ })).toHaveAttribute("href", demo);
    await page.setViewportSize({ width: 1100, height: 740 });
    for (const [i, title] of [
      "Alan Huang",
      "ContractLens",
      "Selected work",
      "Open source",
      "Get in touch",
    ].entries()) {
      await page.locator(".railMap button").nth(i).click();
      await expect(page.locator("h1")).toHaveText(title);
      await expect(app).toHaveAttribute("data-render", "live");
      await capture(page, "stop" + i);
    }
    await page.getByRole("button", { name: "Start over" }).click();
    await page.locator("canvas").evaluate((el) => el.dispatchEvent(new Event("webglcontextlost")));
    await expect(app).toHaveAttribute("data-render", "static");
    await page.getByRole("button", { name: /Yarra Park/ }).click();
    await expect(page.getByRole("link", { name: /pull request/ })).toHaveAttribute("href", portfolio.pr);
    expect(errors).toEqual([]);
  });

  test("reduced motion opens the requested story immediately, even without WebGL", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await ready(page, "/melbourne#collins");
    await expect(page.locator(".railApp")).toHaveAttribute("data-render", "static");
    await page.getByText("Relational Workspace").click();
    await expect(page.getByRole("link", { name: /Open workspace/ })).toBeVisible();
    await page.locator(".depart").click();
    await expect(page.locator("h1")).toHaveText("Open source");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("Selected work");
  });

  test("every stop is readable without scripts", async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: mobile });
    try {
      await ready(page, "/");
      await page.getByRole("link", { name: "Explore Melbourne" }).click();
      await expect(page.locator(".railApp")).toBeHidden();
      await expect(page.locator(".plainRide section")).toHaveCount(5);
      await expect(page.getByRole("link", { name: /pull request/ })).toBeVisible();
      await expect(page.getByRole("link", { name: /alan.huang5/ })).toHaveAttribute("href", portfolio.email);
    } finally {
      await page.close();
    }
  });
});
