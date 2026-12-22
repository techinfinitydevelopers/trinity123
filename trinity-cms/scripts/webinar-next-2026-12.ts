/* Webinars & Events, Knowledge Hub block: the "Coming up" banner still announced a finished webinar ("FROM APPLICATIONS TO VISAS (topic) (Upcoming webinar)").
   Client (2026-12-21): replace it with fresh content. Heading "Next webinar", note below, until a new date is fixed.
   Only the webinar blocks whose currentNote is exactly the old placeholder are touched; idempotent.

     DATABASE_URL="<url>" npx tsx scripts/webinar-next-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/webinar-next-2026-12.ts --apply    # write

   Then clear .next/cache/fetch-cache and restart (a direct write never reaches revalidateSite()). */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const TITLE = "Next webinar";
const NOTE = "Our next free webinar will be announced soon. Register your interest and our team will email you the date and topic.";

async function main() {
  const p = await db.page.findUnique({ where: { slug: "webinars-events" } });
  if (!p) throw new Error("webinars-events not found");
  const blocks = p.blocks as unknown as Record<string, unknown>[];
  let n = 0;
  const next = blocks.map((b) => {
    if (b.type !== "webinar" || !/FROM APPLICATIONS TO VISAS/i.test(String(b.currentNote ?? ""))) return b;
    n++;
    console.log(`title ${JSON.stringify(b.currentTitle)} -> ${JSON.stringify(TITLE)}\nnote  ${JSON.stringify(b.currentNote)}\n   -> ${JSON.stringify(NOTE)}`);
    return { ...b, currentTitle: TITLE, currentNote: NOTE };
  });
  if (!n) { console.log("no block with the old placeholder — nothing to do"); return; }
  if (!apply) { console.log("dry run — add --apply to write"); return; }
  await db.page.update({ where: { slug: "webinars-events" }, data: { blocks: next as never } });
  console.log("written");
}
main().finally(() => db.$disconnect());
