/* "42 years of Legacy" instead of "experience" (client, 2026-12-21). Swaps the label on the 42+ counters (home, about-us, why-study-abroad)
   and the destination CTA line in the labels setting. Exact-string replacements only, so nothing else on a page is touched. Idempotent.

     DATABASE_URL="<url>" npx tsx scripts/legacy-label-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/legacy-label-2026-12.ts --apply    # write

   A direct write never reaches revalidateSite(): clear .next/cache/fetch-cache and restart afterwards. */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const PAGE_SWAPS: [string, string][] = [
  ['"label":"Years of Experience"', '"label":"Years of Legacy"'],
  ['"label":"Years Experience"', '"label":"Years of Legacy"'],
  ['"label":"Years\' experience"', '"label":"Years of Legacy"'],
];
const SETTING_SWAPS: [string, string][] = [["42 years of experience,", "42 years of legacy,"]];
const swap = (s: string, pairs: [string, string][]) => pairs.reduce((a, [f, t]) => a.split(f).join(t), s);

async function main() {
  for (const p of await db.page.findMany()) {
    const before = JSON.stringify(p.blocks), after = swap(before, PAGE_SWAPS);
    if (before === after) continue;
    console.log(`page ${p.slug}: ${(before.length - after.length) !== 0 ? "label(s) changed" : "label(s) changed"}`);
    if (apply) await db.page.update({ where: { slug: p.slug }, data: { blocks: JSON.parse(after) } });
  }
  for (const s of await db.setting.findMany()) {
    const before = JSON.stringify(s.value), after = swap(before, SETTING_SWAPS);
    if (before === after) continue;
    console.log(`setting ${s.key}: text changed`);
    if (apply) await db.setting.update({ where: { key: s.key }, data: { value: JSON.parse(after) } });
  }
  console.log(apply ? "written" : "dry run — add --apply to write");
}
main().finally(() => db.$disconnect());
