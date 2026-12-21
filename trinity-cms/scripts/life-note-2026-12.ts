/* Home page, Student Life block: the note under the list read "Rules change we confirm the latest before you apply." (no punctuation, a run-on).
   Client (2026-12-21): fix the grammar. This block's note wins over Settings > Home page > "Student life — note", so it is changed here.
   Exact old-value match only, so a note edited in /admin since is left alone. Idempotent.

     DATABASE_URL="<url>" npx tsx scripts/life-note-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/life-note-2026-12.ts --apply    # write

   Then clear .next/cache/fetch-cache and restart (a direct write never reaches revalidateSite()). */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const OLD = "Rules change we confirm the latest before you apply.";
const NEW = "Rules change, so we confirm the latest before you apply.";

async function main() {
  const p = await db.page.findUnique({ where: { slug: "home" } });
  if (!p) throw new Error("home page not found");
  const blocks = p.blocks as unknown as Record<string, unknown>[];
  const i = blocks.findIndex((b) => b.type === "life");
  if (i < 0) throw new Error("home has no life block");
  console.log(`current note: ${JSON.stringify(blocks[i].note)}`);
  if (blocks[i].note !== OLD) { console.log("note is not the old text — nothing to do"); return; }
  if (!apply) { console.log(`would set: ${JSON.stringify(NEW)}\ndry run — add --apply to write`); return; }
  const next = blocks.map((b, k) => (k === i ? { ...b, note: NEW } : b));
  await db.page.update({ where: { slug: "home" }, data: { blocks: next as never } });
  console.log("written");
}
main().finally(() => db.$disconnect());
