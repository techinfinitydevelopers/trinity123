/* Copies the production Media rows (library entries) into the local database. The files stay on Vercel Blob
   (public URLs), so nothing is downloaded. Upserts by id; never deletes local rows.
     railway run --service Postgres bash -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" npx tsx scripts/sync-media-from-production.ts --export scripts/backups/production-media.json'
     npx tsx scripts/sync-media-from-production.ts --import scripts/backups/production-media.json */
import { PrismaClient } from "../src/generated/prisma/index.js";
import { readFileSync, writeFileSync } from "node:fs";

const db = new PrismaClient();
const arg = (k: string) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : undefined; };

async function main() {
  const out = arg("--export"), inp = arg("--import");
  if (out) {
    const rows = await db.media.findMany();
    writeFileSync(out, JSON.stringify(rows, null, 2));
    console.log(`exported ${rows.length} media rows → ${out}`);
  } else if (inp) {
    const rows = JSON.parse(readFileSync(inp, "utf8")) as { id: string; createdAt: string }[];
    for (const r of rows) {
      const { id, ...rest } = r;
      const data = { ...rest, createdAt: new Date(r.createdAt) } as never;
      await db.media.upsert({ where: { id }, create: { id, ...(data as object) } as never, update: data });
    }
    console.log(`imported ${rows.length} media rows; local now has ${await db.media.count()}`);
  } else console.log("pass --export <file> or --import <file>");
}
main().finally(() => db.$disconnect());
