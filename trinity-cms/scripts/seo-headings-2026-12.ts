/* SEO team's heading and title-tag changes that live in the database (page sections and blog SEO titles).

     DATABASE_URL="<url>" npx tsx scripts/seo-headings-2026-12.ts

   - our-service / success-stories: the first section's title (it is drawn as the page's <h1> by the code).
   - why-study-abroad / contact-us / webinars-events: the hero headline; the old headline moves into the line below it.
   - two blog posts: shorter <title> (SEO title) only; the on-page H1 is untouched.
   Idempotent — running it twice changes nothing the second time. Anything the owner already edited to a different
   text is still replaced, so run it once. A direct database write does not clear the site cache: redeploy or restart afterwards. */
import { PrismaClient } from "../src/generated/prisma/index.js";

const db = new PrismaClient();
type Blk = Record<string, any>;

const accent = (text: string, gold: number): { t: string; s?: string; br?: boolean }[] => {
  const w = text.split(" ");
  return w.map((t, i) => (i >= w.length - gold ? { t, s: "gold" } : { t }));
};
const wordsText = (w: any[]) => (Array.isArray(w) ? w.map((x) => x.t).join(" ") : "");

const TITLES: Record<string, { type: string; title: string }> = {
  "our-service": { type: "services", title: "Study Abroad [Services]: Admissions, Visa and Loans" },
  "success-stories": { type: "testimonials", title: "Study Abroad [Success Stories] of Our Students" },
};
const HEROES: Record<string, { h1: string; gold: number }> = {
  "why-study-abroad": { h1: "Why Study Abroad: Benefits for Indian Students", gold: 3 },
  "contact-us": { h1: "Contact Our Study Abroad Counsellors in Mumbai", gold: 2 },
  "webinars-events": { h1: "Study Abroad Webinars and Events", gold: 2 },
};
const POST_TITLES: Record<string, string> = {
  "hidden-costs-of-studying-abroad": "Hidden Costs of Studying Abroad Students Often Overlook",
  "planning-to-study-abroad-watch-out-for-these-red-flags": "Study Abroad Red Flags Every Student Should Watch For",
};

async function main() {
  for (const [slug, t] of Object.entries(TITLES)) {
    const page = await db.page.findUnique({ where: { slug } });
    if (!page) { console.log(`skip ${slug}: no such page`); continue; }
    const blocks = page.blocks as Blk[];
    const b = blocks[0];
    if (!b || b.type !== t.type) { console.log(`skip ${slug}: first section is not "${t.type}"`); continue; }
    if (b.title === t.title) { console.log(`ok   ${slug}: already set`); continue; }
    b.title = t.title;
    await db.page.update({ where: { slug }, data: { blocks } });
    console.log(`set  ${slug}: "${t.title}"`);
  }
  for (const [slug, h] of Object.entries(HEROES)) {
    const page = await db.page.findUnique({ where: { slug } });
    if (!page) { console.log(`skip ${slug}: no such page`); continue; }
    const blocks = page.blocks as Blk[];
    const b = blocks.find((x) => x.type === "pageHero");
    if (!b) { console.log(`skip ${slug}: no pageHero`); continue; }
    const old = wordsText(b.words);
    if (old === h.h1) { console.log(`ok   ${slug}: already set`); continue; }
    b.words = accent(h.h1, h.gold);
    b.sub = `${old}. ${b.sub ?? ""}`.trim();
    await db.page.update({ where: { slug }, data: { blocks } });
    console.log(`set  ${slug}: "${h.h1}" (old line kept below: "${old}")`);
  }
  for (const [slug, seoTitle] of Object.entries(POST_TITLES)) {
    const p = await db.post.findUnique({ where: { slug } });
    if (!p) { console.log(`skip post ${slug}: not in this database`); continue; }
    if (p.seoTitle === seoTitle) { console.log(`ok   post ${slug}: already set`); continue; }
    await db.post.update({ where: { slug }, data: { seoTitle } });
    console.log(`set  post ${slug}: "${seoTitle}"`);
  }
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
