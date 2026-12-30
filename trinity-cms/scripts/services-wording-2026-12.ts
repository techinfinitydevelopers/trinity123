/* Our Services copy: client's Word list (Saima, 2026-12-29). Exact-substring replacements inside every string of every page block; idempotent.

     DATABASE_URL="<url>" npx tsx scripts/services-wording-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/services-wording-2026-12.ts --apply    # write

   Then clear .next/cache/fetch-cache and restart (a direct write never reaches revalidateSite()). */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const R: [string, string][] = [
  ["pathway that is both ambitious and realistic.", "pathway that is ambitious yet realistic."],
  ["we help identify suitable courses, universities and countries where you have realistic admission prospects.", "we guide you towards the right country, course and university for your profile."],
  ["we create a balanced university shortlist covering ambitious, target and safer options, helping students build", "we share a bird\u2019s-eye view table so you can choose from ambitious, moderate and safer options, helping students build"],
  ["preparing appropriate Letters of Recommendation", "preparing suitable Letters of Recommendation"],
  ["Our education loan guidance for international education helps", "Our education loan guidance for studying abroad helps"],
  ["depending on the destination, course, university and student's circumstances.", "depending on the destination, course and university."],
  ["Our pre-departure guidance for international students helps students prepare", "Our pre-departure guidance for international students helps them prepare"],
];
let hits = 0;
function walk(v: unknown, slug: string): unknown {
  if (typeof v === "string") {
    let s = v;
    for (const [a, b] of R) if (s.includes(a)) { s = s.replace(a, b); hits++; console.log(`[${slug}] ${a.slice(0, 60)}… -> ok`); }
    return s;
  }
  if (Array.isArray(v)) return v.map((x) => walk(x, slug));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, slug)]));
  return v;
}
async function main() {
  for (const p of await db.page.findMany()) {
    const before = JSON.stringify(p.blocks);
    const next = walk(p.blocks, p.slug);
    if (JSON.stringify(next) !== before && apply) await db.page.update({ where: { slug: p.slug }, data: { blocks: next as never } });
  }
  console.log(hits ? `${hits} replacement(s)${apply ? " written" : " — dry run, add --apply"}` : "nothing to change");
}
main().finally(() => db.$disconnect());
