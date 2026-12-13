// Capture the actual homepage artwork at social card dimensions.
import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(process.env.PREVIEW_URL || "http://127.0.0.1:3402", { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
    .portfolio header,.actions,.rights,.scribble,.portfolio main > :not(.hero),footer {display:none}
    .hero {height:630px;padding-block:0;width:91%}
    .portfolio h1 {font-size:5.9rem}
    .pitch {font-size:1.5rem}
    .meter {width:95%}
  `,
  });
  const png = await page.screenshot();
  await sharp(png)
    .png({ palette: true, colours: 184, quality: 95 })
    .toFile(process.argv[2] || "public/og.png");
} finally {
  await browser.close();
}
