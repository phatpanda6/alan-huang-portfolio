import { readFile, writeFile, mkdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import assert from "node:assert/strict";

// Count only assets the prerendered home page references, not other routes.
const [base = ".", label = "home"] = process.argv.slice(2);
const html = await readFile(join(base, ".next/server/app/index.html"), "utf8");
const requests = [
  ...new Set(
    Array.from(html.matchAll(/(?:href|src)="\/_next\/(static\/[^"?#]+\.(?:js|css))["?]/g), (m) => m[1]),
  ),
];
const totals = { js: 0, css: 0, html: gzipSync(html).length };
for (const file of requests) {
  const data = await readFile(join(base, ".next", file));
  totals[file.split(".").at(-1)] += gzipSync(data).length;
}
console.log(label, "prerender and referenced assets, gzip bytes", totals);
await mkdir("evidence", { recursive: true });
await writeFile("evidence/" + label + "-bundle.json", JSON.stringify(totals, null, 2));
assert.ok(totals.js > 0 && totals.css > 0, "Missing assets in the build manifest");
if (label === "home") {
  assert.ok(totals.js < 190 * 1024, "Homepage JS exceeds 190 KiB compressed");
  assert.ok(totals.css < 18 * 1024, "Homepage CSS exceeds 18 KiB compressed");
  assert.ok(totals.html < 22 * 1024, "Homepage HTML exceeds 22 KiB compressed");
}
