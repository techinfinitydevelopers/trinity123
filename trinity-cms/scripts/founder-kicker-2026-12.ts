/* About Us: the founder video's small heading read "From our Founder" right above the title "A word from our Founder." (repetitive).
   Client (2026-12-21): use "Founder's Desk". Exact old-value match on the videos block only; idempotent.

     DATABASE_URL="<url>" npx tsx scripts/founder-kicker-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/founder-kicker-2026-12.ts --apply    # write

   Then clear .next/cache/fetch-cache and restart (a direct write never reaches revalidateSite()). */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const OLD = "From our Founder";
const NEW = "Founder\u2019s Desk";

async function main() {
  const p = await db.page.findUnique({ where: { slug: "about-us" } });
  if (!p) throw new Error("about-us not found");
  const blocks = p.blocks as unknown as Record<string, unknown>[];
  const i = blocks.findIndex((b) => b.type === "videos" && b.kicker === OLD);
  if (i < 0) { console.log("no videos block with the old kicker — nothing to do"); return; }
  console.log(`block ${i}: ${JSON.stringify(blocks[i].kicker)} -> ${JSON.stringify(NEW)}`);
  if (!apply) { console.log("dry run — add --apply to write"); return; }
  await db.page.update({ where: { slug: "about-us" }, data: { blocks: blocks.map((b, k) => (k === i ? { ...b, kicker: NEW } : b)) as never } });
  console.log("written");
}
main().finally(() => db.$disconnect());
