/* About Us "Our Process": swaps the ten steps for the client's sixteen (2026-12-21), keeping the block's own title, lead and kicker.

     DATABASE_URL="<url>" npx tsx scripts/update-process-steps-2026-12.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/update-process-steps-2026-12.ts --apply    # write

   Only `steps` is replaced, so any edit made to the heading in /admin survives (unlike add-about-roadmap.ts --replace). Idempotent.
   A direct write never reaches revalidateSite(): clear .next/cache/fetch-cache and restart afterwards. */
import { PrismaClient } from "../src/generated/prisma/index.js";
import { seedPages } from "../src/lib/seed-content";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
type Block = Record<string, unknown>;

async function main() {
  const seed = seedPages.find((p) => p.slug === "about-us")?.blocks.find((b) => b.type === "roadmap") as unknown as { steps: unknown[] } | undefined;
  if (!seed) throw new Error("seed has no roadmap block on about-us");
  const page = await db.page.findUnique({ where: { slug: "about-us" } });
  if (!page) throw new Error("about-us page not found");
  const blocks = page.blocks as unknown as Block[];
  const at = blocks.findIndex((b) => b.type === "roadmap");
  if (at < 0) throw new Error("about-us has no roadmap block");
  if (JSON.stringify(blocks[at].steps) === JSON.stringify(seed.steps)) { console.log("about-us: process already has the 16 steps — nothing to do"); return; }
  const next = blocks.map((b, i) => (i === at ? { ...b, steps: seed.steps } : b));
  console.log(`about-us: process ${(blocks[at].steps as unknown[]).length} -> ${seed.steps.length} steps`);
  if (!apply) { console.log("dry run — add --apply to write"); return; }
  await db.page.update({ where: { slug: "about-us" }, data: { blocks: next as never } });
  console.log("written");
}
main().finally(() => db.$disconnect());
