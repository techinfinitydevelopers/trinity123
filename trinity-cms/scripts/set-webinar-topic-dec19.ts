/* Client (02/12): the 19 December 2026 webinar's topic is "From Applications to Visas" (was "Topic to be announced").
   Walks every page's blocks (and the stored settings) and renames every webinar entry that is still the "Topic to be announced" slide.
   Nothing else is touched. Backs up what it changes to scripts/backups/ first.

     DATABASE_URL="<url>" npx tsx scripts/set-webinar-topic-dec19.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/set-webinar-topic-dec19.ts --apply    # write

   A direct DB write never reaches revalidateSite(): save a page once in /admin (or redeploy) afterwards. */
import { PrismaClient } from "../src/generated/prisma/index.js";
import { mkdirSync, writeFileSync } from "node:fs";

const TOPIC = "From Applications to Visas";
const apply = process.argv.includes("--apply");
const db = new PrismaClient();

/* Returns how many entries were renamed (mutates in place). */
function walk(node: unknown): number {
  let n = 0;
  if (Array.isArray(node)) { for (const x of node) n += walk(x); return n; }
  if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (typeof o.title === "string" && /^\s*topic to be announced\s*$/i.test(o.title)) { o.title = TOPIC; n++; }
    for (const v of Object.values(o)) n += walk(v);
  }
  return n;
}

async function main() {
  const backup: Record<string, unknown> = {};
  const work: { kind: "page" | "setting"; key: string; value: unknown; n: number }[] = [];

  for (const p of await db.page.findMany()) {
    const blocks = JSON.parse(JSON.stringify(p.blocks));
    const n = walk(blocks);
    if (n) { work.push({ kind: "page", key: p.slug, value: blocks, n }); backup[`page:${p.slug}`] = p.blocks; }
  }
  for (const s of await db.setting.findMany()) {
    if (s.key.toLowerCase().includes("instagram")) continue; // never touch tokens
    const v = JSON.parse(JSON.stringify(s.value));
    const n = walk(v);
    if (n) { work.push({ kind: "setting", key: s.key, value: v, n }); backup[`setting:${s.key}`] = s.value; }
  }

  if (!work.length) { console.log("no 'Topic to be announced' entry found — nothing to do"); return; }
  for (const w of work) console.log(`${w.kind} "${w.key}": ${w.n} entr${w.n === 1 ? "y" : "ies"} -> "${TOPIC}"`);
  if (!apply) { console.log("dry run — pass --apply to write"); return; }

  mkdirSync("scripts/backups", { recursive: true });
  const file = `scripts/backups/webinar-topic-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(backup, null, 2));
  for (const w of work) {
    if (w.kind === "page") await db.page.update({ where: { slug: w.key }, data: { blocks: w.value as never } });
    else await db.setting.update({ where: { key: w.key }, data: { value: w.value as never } });
  }
  console.log(`done — backup: ${file}. Save a page once in /admin (or redeploy) so the site refreshes.`);
}
main().finally(() => db.$disconnect());
