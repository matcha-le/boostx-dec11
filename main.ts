// Entry vehicle for boost-x-daily-20261211-2000.
// Reads POSTS.json, validates the list shape, mirrors it to the output
// directory, and writes a deterministic summary. Template state exits 0.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const doc: unknown = JSON.parse(raw);
const posts = (doc as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.some((p) => typeof p !== "string")) {
  console.error("POSTS.json must hold {\"posts\": [\"https://x.com/<handle>/status/<id>\", ...]}");
  process.exit(1);
}
const list = posts as string[];
if (list.length === 0 || list.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, found ${list.length}`);
  process.exit(1);
}
const template = list.filter((p) => p.includes("TO_BE_FILLED"));
if (template.length === list.length) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: list }, null, 2) + "\n");
  console.log("template: post addresses still to come");
  process.exit(0);
}
if (template.length > 0) {
  console.error("template marker mixed with real addresses");
  process.exit(1);
}
const pattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const ids: string[] = [];
const handles = new Set<string>();
for (const p of list) {
  const m = pattern.exec(p);
  if (!m) {
    console.error(`malformed post address: ${p}`);
    process.exit(1);
  }
  handles.add(m[3].toLowerCase());
  ids.push(m[4]);
}
if (new Set(ids).size !== ids.length) {
  console.error("a post is named twice");
  process.exit(1);
}
if (handles.size !== 1) {
  console.error("all posts must come from one X account");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: list }, null, 2) + "\n");
const sorted = [...ids].sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
writeFileSync(
  join(outDir, "summary.json"),
  JSON.stringify({ count: list.length, account: [...handles][0], post_ids: sorted }, null, 2) + "\n",
);
console.log(`mirrored ${list.length} post address(es) for @${[...handles][0]}`);
