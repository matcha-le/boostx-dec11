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
// Canonical addresses only: no www/mobile/twitter aliases, no query string,
// no trailing slash, and a snowflake-sized status id without a leading zero.
// Aliases would still resolve in a browser, but the house matcher compares
// the literal address, so a non-canonical form risks an unmatched post.
const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([1-9]\d{14,19})$/;
const ids: string[] = [];
const handles = new Set<string>();
for (const p of list) {
  const m = pattern.exec(p);
  if (!m) {
    console.error(`malformed or non-canonical post address: ${p}`);
    process.exit(1);
  }
  handles.add(m[1].toLowerCase());
  ids.push(m[2]);
}
// Snowflake ids grow with time, so the list must already be chronological.
// An out-of-order list usually means a stale address crept back in.
for (let i = 1; i < ids.length; i++) {
  if (BigInt(ids[i]) <= BigInt(ids[i - 1])) {
    console.error("posts must be listed oldest first (status ids ascending)");
    process.exit(1);
  }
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
// Ids are already validated ascending, so first/last are the time bounds.
// id_span (last - first) is a rough posting-window size in snowflake units:
// a span of zero or a wild jump would flag a wrong address at a glance.
const summary = {
  count: list.length,
  account: [...handles][0],
  post_ids: ids,
  first_post_id: ids[0],
  last_post_id: ids[ids.length - 1],
  id_span: (BigInt(ids[ids.length - 1]) - BigInt(ids[0])).toString(),
};
writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`mirrored ${list.length} post address(es) for @${[...handles][0]}`);
