/* Applies the SEO team's meta titles and descriptions (scripts/data/seo-meta-2026-11-30.json, from their
   "Trinity Study Abroad SEO Worksheet" → Meta Tags sheet) to the page, destination and blog-post records.
   Idempotent; backs up the old values first; dry run unless --apply.
     DATABASE_URL="<url>" npx tsx scripts/apply-seo-meta.ts            # dry run
     DATABASE_URL="<url>" npx tsx scripts/apply-seo-meta.ts --apply    # write

   The sheet has 14 more rows (Free Counselling and the 13 service names) that have no page of their own on the
   site, only sections inside /our-service; they are not applied. */
import { PrismaClient } from "../src/generated/prisma/index.js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Row = { target: "page" | "country" | "post"; slug: string; sheetName: string; title: string; description: string };
const rows = JSON.parse(readFileSync("scripts/data/seo-meta-2026-11-30.json", "utf8")) as Row[];
const apply = process.argv.includes("--apply");
const db = new PrismaClient();

async function main() {
  const backup: unknown[] = [];
  let changed = 0, same = 0, missing = 0;
  for (const r of rows) {
    const data = { seoTitle: r.title, seoDesc: r.description };
    const cur = r.target === "page" ? await db.page.findUnique({ where: { slug: r.slug }, select: { seoTitle: true, seoDesc: true } })
      : r.target === "country" ? await db.country.findUnique({ where: { slug: r.slug }, select: { seoTitle: true, seoDesc: true } })
      : await db.post.findUnique({ where: { slug: r.slug }, select: { seoTitle: true, seoDesc: true } });
    if (!cur) { missing++; console.log(`MISSING  ${r.target}/${r.slug}  (${r.sheetName})`); continue; }
    if (cur.seoTitle === data.seoTitle && cur.seoDesc === data.seoDesc) { same++; continue; }
    changed++;
    console.log(`${apply ? "set     " : "would set"} ${r.target}/${r.slug}: "${cur.seoTitle ?? ""}" -> "${data.seoTitle}"`);
    backup.push({ target: r.target, slug: r.slug, old: cur });
    if (!apply) continue;
    if (r.target === "page") await db.page.update({ where: { slug: r.slug }, data });
    else if (r.target === "country") await db.country.update({ where: { slug: r.slug }, data });
    else await db.post.update({ where: { slug: r.slug }, data });
  }
  console.log(`${apply ? "applied" : "dry run"}: ${changed} to change, ${same} already up to date, ${missing} missing`);
  if (apply && backup.length) {
    mkdirSync("scripts/backups", { recursive: true });
    const file = `scripts/backups/seo-meta-before-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    writeFileSync(file, JSON.stringify(backup, null, 2));
    console.log("backup:", file);
  }
}
main().finally(() => db.$disconnect());
