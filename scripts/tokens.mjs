import { readFile, readdir } from "node:fs/promises";
import postcss from "postcss";

const read = (file) => readFile(file, "utf8");
const tokens = await read("app/tokens.css");
const files = (await readdir("app", { recursive: true })).filter(
  (f) =>
    /\.(css|tsx|ts)$/.test(f) && !f.startsWith("lil-world/") && !f.startsWith("api/") && f !== "tokens.css",
);
const issues = [];
const definitions = new Set();
postcss.parse(tokens).walkDecls((d) => definitions.add(d.prop));
for (const file of files) {
  const source = await read("app/" + file);
  if (/(?:["\x27:\s,(])#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})\b/i.test(source))
    issues.push(file + " contains literal colour");
  if (!file.endsWith(".css")) continue;
  postcss.parse(source).walkDecls((d) => {
    for (const [, name] of d.value.matchAll(/var\((--[\w-]+)/g))
      if (!definitions.has(name)) issues.push(file + " missing " + name);
    if (
      /^(?:margin|padding|gap|row-gap|column-gap|scroll-margin|inset)(?:-|$)/.test(d.prop) &&
      /-?(?:\d+\.?\d*|\.\d+)(?:px|em|rem|vw|vh|cqi|cqw|%)/.test(d.value)
    )
      issues.push(file + ":" + d.source.start.line + " use spacing tokens for " + d.prop + " " + d.value);
  });
}
const notes = (await read("AGENTS.md")).trimEnd().split("\n");
if (notes.length > 20) issues.push("AGENTS.md exceeds 20 lines");
if (issues.length) {
  console.error(issues.join("\n"));
  process.exitCode = 1;
}
