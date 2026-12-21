/* Germany destination page, FAQ "Is German necessary?": the answer said B1 German "significantly improves part-time work and hiring
   prospects". Client (2026-12-21): B1 out, A1 in, as A1 is all a part-time job needs. Only that answer is touched (the "A1–B1 for some
   courses" line under Requirements is about admission, not part-time work, and stays).

     DATABASE_URL="<url>" npx tsx scripts/germany-faq-a1-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/germany-faq-a1-2026-12.ts --apply    # write

   Idempotent. Then clear .next/cache/fetch-cache and restart (a direct write never reaches revalidateSite()). */
import { PrismaClient } from "../src/generated/prisma/index.js";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
const NEW = "Not for English-taught master's, but A1 German is needed for part-time work.";

async function main() {
  const c = await db.country.findUnique({ where: { slug: "germany" } });
  if (!c) throw new Error("germany not found");
  const faq = c.faq as unknown as { q: string; a: string }[];
  const i = faq.findIndex((f) => /is german necessary/i.test(f.q));
  if (i < 0) throw new Error("FAQ 'Is German necessary?' not found");
  if (faq[i].a === NEW) { console.log("already updated — nothing to do"); return; }
  console.log(`before: ${faq[i].a}\nafter:  ${NEW}`);
  if (!apply) { console.log("dry run — add --apply to write"); return; }
  const next = faq.map((f, k) => (k === i ? { ...f, a: NEW } : f));
  await db.country.update({ where: { slug: "germany" }, data: { faq: next as never } });
  console.log("written");
}
main().finally(() => db.$disconnect());
