import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const html = readFileSync(".next/server/app/index.html", "utf8").split("<body")[1];
const urls = [...new Set([...html.matchAll(/<a [^>]*?href="(https:[^"]+)"/g)].map((m) => m[1]))];
assert.ok(urls.length >= 9);
const rows = [];
for (const url of urls) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(13000) });
    const result = { url, status: res.status, final: res.url };
    rows.push(result);
    console.log("Link", url, res.status);
    await res.body?.cancel();
  } catch (error) {
    rows.push({ url, error: String(error) });
    console.warn("Unverified", url, String(error));
  }
}
writeFileSync("evidence/links.json", JSON.stringify(rows, null, 2));
assert.deepEqual(
  rows.filter((r) => [404, 410].includes(r.status)),
  [],
);
