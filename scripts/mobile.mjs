import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, mkdirSync } from "node:fs";
const origin = process.env.PREVIEW_URL || "http://127.0.0.1:3402";
mkdirSync("evidence", { recursive: true });
const runs = [];
for (let i = 1; i <= 3; i++) {
  const file = "./evidence/run-" + i;
  execFileSync(
    "npx",
    [
      "--yes",
      "lighthouse@13.8.0",
      origin,
      "--quiet",
      "--chrome-flags=--headless --no-sandbox",
      "--output=html",
      "--output=json",
      "--output-path=" + file,
    ],
    { stdio: "inherit" },
  );
  const { categories, audits } = JSON.parse(readFileSync(file + ".report.json"));
  const score = categories.performance.score;
  runs.push({ file, score });
  console.log(
    file,
    score,
    Object.fromEntries(
      [
        "first-contentful-paint",
        "largest-contentful-paint",
        "total-blocking-time",
        "speed-index",
        "cumulative-layout-shift",
      ].map((key) => [key, audits[key].numericValue]),
    ),
  );
}
const median = runs.sort((a, b) => a.score - b.score)[1];
for (const ext of ["html", "json"])
  copyFileSync(median.file + ".report." + ext, "evidence/mobile.report." + ext);
await import("./lighthouse.mjs");
