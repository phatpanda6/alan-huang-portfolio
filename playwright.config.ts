import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3401";

export default defineConfig({
  testDir: "./tests",
  testMatch: ["browser.spec.ts", "melbourne.spec.ts"],
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3401",
    url: baseURL,
    timeout: 60_000,
  },
  use: {
    baseURL,
    browserName: "chromium",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    locale: "en-AU",
    timezoneId: "Australia/Melbourne",
  },
  outputDir: "evidence/playwright",
  snapshotPathTemplate: "{testDir}/visual/{arg}{ext}",
  updateSnapshots: process.env.UPDATE_VISUALS === "1" ? "all" : "none",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001 } },
  reporter: "list",
});
