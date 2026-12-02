/* Success Stories page: Kamran's card (thumb-4) showed "Video coming soon" because the page's saved video section had the thumbnail but no video file.
   This gives that card its video (/tw/voices/voice-4.mp4). Everything else in the page (stories, other edits) is left as it is.

     DATABASE_URL="<url>" npx tsx scripts/fix-success-kamran-video.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/fix-success-kamran-video.ts --apply    # write

   The old blocks are saved to scripts/backups/ first. A direct database write never reaches `revalidateSite()`, so redeploy (or save the page once in /admin) afterwards. */
import { PrismaClient } from "../src/generated/prisma/index.js";
import { mkdirSync, writeFileSync } from "node:fs";

const apply = process.argv.includes("--apply");
const db = new PrismaClient();
type Item = { src?: string; poster?: string; caption?: string };
type Block = Record<string, unknown> & { type?: string; items?: Item[] };

async function main() {
  const page = await db.page.findUnique({ where: { slug: "success-stories" } });
  if (!page) throw new Error("success-stories page not found");
  const blocks = page.blocks as unknown as Block[];
  let changed = 0;
  const next = blocks.map((b) => {
    if (b.type !== "videos" || !Array.isArray(b.items)) return b;
    const items = b.items.map((it) => {
      if (it.poster === "/tw/voices/thumb-4.jpg" && it.src !== "/tw/voices/voice-4.mp4") { changed++; return { ...it, src: "/tw/voices/voice-4.mp4" }; }
      return it;
    });
    return { ...b, items };
  });
  const v = blocks.find((b) => b.type === "videos");
  console.log("videos block:", v ? JSON.stringify((v.items ?? []).map((i) => ({ src: i.src ?? null, poster: i.poster }))) : "none");
  if (!changed) { console.log("nothing to change (no card with thumb-4 lacking its video)"); return; }
  console.log(`will set the video on ${changed} card(s)`);
  if (!apply) { console.log("dry run — pass --apply to write"); return; }
  mkdirSync("scripts/backups", { recursive: true });
  const file = `scripts/backups/success-kamran-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(blocks, null, 2));
  await db.page.update({ where: { slug: "success-stories" }, data: { blocks: next as never } });
  console.log(`done — backup: ${file}. Redeploy or save the page once in /admin so the site refreshes.`);
}
main().finally(() => db.$disconnect());
