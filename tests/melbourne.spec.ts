import { expect, test, type Page } from "@playwright/test";
declare const axe: typeof import("axe-core");
import sharp from "sharp";
import { links as portfolio } from "../app/work";

const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const demo = portfolio.demo;

async function ready(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] } });

test.describe("Melbourne by rail", () => {
  async function capture(page: Page, name: string) {
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    const result = await page.screenshot({
      path: "evidence/rail-" + name + ".jpg",
      type: "jpeg",
      quality: 78,
    });
    if (["stop0", "stop1", "stop3"].includes(name)) {
      const view = await page
        .locator(".vista")
        .screenshot({ style: ".railPanel, .railTop {visibility:hidden}" });
      console.log(
        "STILL:" +
          name +
          ":" +
          (await sharp(view).webp({ quality: 85 }).toBuffer()).toString("base64") +
          ":END",
      );
    }
    if (["stop0", "stop1", "stop3", "tram", "arrival"].includes(name))
      console.log("JOURNEY:" + name + ":" + result.toString("base64") + ":END");
  }

  test("visitors can ride, pause, skip, browse every station and recover from context loss", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize(desktop);
    await ready(page, "/melbourne");
    const app = page.locator(".railApp");
    await expect(app).toHaveAttribute("data-render", "live", { timeout: 15000 });
    await capture(page, "cover");
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const violations = await page.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    expect.soft(violations).toEqual([]);
    await page.getByRole("button", { name: "Ride sound" }).click();
    await expect(page.locator(".bell")).toHaveAttribute("aria-pressed", "true");
    await page.locator(".bell").click();
    await page.setViewportSize(mobile);
    await capture(page, "phone");
    await page.getByRole("button", { name: "Start journey" }).click();
    await page.getByRole("button", { name: "Pause ride" }).click();
    await capture(page, "tram");
    await page.getByRole("button", { name: "Resume ride" }).click();
    await expect(app).toHaveAttribute("data-mode", "stop", { timeout: 90000 });
    await expect(page.locator("h1")).toHaveText("Alan Huang");
    await capture(page, "intro");
    // People keep walking at a stop until the visitor pauses them.
    await page.getByRole("button", { name: "Pause street" }).click();
    await expect(page.getByRole("button", { name: "Resume street" })).toBeVisible();
    await page.getByRole("button", { name: "Ride to Southern Cross" }).click();
    await expect(page.locator(".vista")).toHaveClass(/flinders/);
    await expect(page.locator(".vista")).toHaveClass(/southern-cross/, { timeout: 90000 });
    await page.getByRole("button", { name: "Pause ride" }).click();
    await capture(page, "arrival");
    await page.keyboard.press("Escape");
    await expect(page.locator("h1")).toHaveText("ContractLens");
    await page.getByText("Try the price test").click();
    await page.getByRole("checkbox").check();
    await expect(page.getByText(/TypeError/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Live demo/ })).toHaveAttribute("href", demo);
    await page.setViewportSize({ width: 1280, height: 865 });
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
      if (i === 3) {
        await page.getByRole("button", { name: "Pause match" }).click();
        await expect(page.getByRole("button", { name: "Resume match" })).toBeVisible();
      }
      await capture(page, "stop" + i);
    }
    await page.getByRole("button", { name: "Start over" }).click();
    await page.getByRole("button", { name: "Start journey" }).click();
    await page.getByRole("button", { name: "Skip ride" }).click();
    await expect(page.locator("h1")).toHaveText("Alan Huang");
    await page.locator("canvas").evaluate((el) => el.dispatchEvent(new Event("webglcontextlost")));
    await expect(app).toHaveAttribute("data-render", "static");
    await page.getByRole("button", { name: /Yarra Park/ }).click();
    await expect(page.getByRole("link", { name: /pull request/ })).toHaveAttribute("href", portfolio.pr);
    expect(errors).toEqual([]);
  });

  test("reduced motion loads the still and deep link without starting WebGL", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const poster = page.waitForResponse((res) => res.url().endsWith("/melbourne/collins.webp"));
    await ready(page, "/melbourne#collins");
    await expect(page.locator(".railApp")).toHaveAttribute("data-render", "static");
    expect((await poster).ok()).toBe(true);
    await page.getByText("Relational Workspace").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page.getByRole("link", { name: /Open workspace/ })).toBeVisible();
    await page.locator(".depart").click();
    await expect(page.locator("h1")).toHaveText("Open source");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("Selected work");
  });

  test("no WebGL still exposes working map and contact links", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await ready(page, "/melbourne");
    await expect(page.locator(".railApp")).toHaveAttribute("data-render", "static");
    await page.getByRole("button", { name: /Parliament/ }).click();
    await expect(page.getByRole("link", { name: /alan.huang5/ })).toHaveAttribute("href", portfolio.email);
    await expect(page.locator(".still")).toHaveAccessibleName(/Parliament House/);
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
