import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const report = JSON.parse(await readFile("evidence/mobile.report.json", "utf8"));
const { audits, categories } = report;
const values = {
  lcpMs: audits["largest-contentful-paint"].numericValue,
  cls: audits["cumulative-layout-shift"].numericValue,
  bytes: audits["total-byte-weight"].numericValue,
};
console.log("Mobile Lighthouse", report.lighthouseVersion, values);
const cats = ["performance", "accessibility", "best-practices", "seo"];
for (const id of cats) console.log(id, categories[id].score);
for (const id of cats) assert.ok(categories[id].score >= 0.95, id + " is below 95");
assert.ok(values.lcpMs <= 2500, "LCP exceeds 2.5 s");
assert.ok(values.cls <= 0.1, "CLS exceeds 0.1");
assert.ok(values.bytes <= 450 * 1024, "Initial page exceeds 450 KiB");
