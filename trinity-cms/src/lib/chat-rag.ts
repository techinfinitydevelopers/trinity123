/* AI-FALLBACK / RAG (removable, see BUILD-LOG "Chatbot RAG" for the removal steps).

   The retrieval half of the chatbot's RAG. Everything the assistant may talk about is cut into small chunks (the
   knowledge-base entries, each destination's sections, the pages' text, blog posts), each chunk is turned into an
   embedding (a vector that captures its meaning) by Gemini, and the vectors are kept in the ChatChunk table. A question
   is embedded the same way and the chunks whose vectors are closest (cosine similarity) are handed to the model as its
   only source material, see chat-ai.ts. There are only a few hundred chunks, so the comparison is done in memory
   and no vector extension is needed in Postgres.

   Rebuild the index after the sheet or the site content changes: Admin → Chatbot → "Rebuild search index", or
   `npm run chatbot:index`. Only new or edited chunks are sent to Gemini again. */
import { createHash } from "node:crypto";
import { db } from "./db";

const BASE = (process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com").replace(/\/$/, "");
const EMBED_MODEL = process.env.GEMINI_EMBED_MODEL ?? "gemini-embedding-001";
const DIMS = 768;
const KEY = () => process.env.GEMINI_API_KEY ?? "";

export type Chunk = { id: string; source: "kb" | "country" | "page" | "post"; ref: string; title: string; text: string };
export type Hit = { title: string; text: string; source: string; score: number };

const hash = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 16);
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const clean = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/* ---------- building the chunks ---------- */

/** Every readable sentence inside a page block (titles, leads, list items…), skipping urls, icon classes and ids. */
function blockText(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") {
    const t = clean(v);
    if (t.length >= 18 && /\s/.test(t) && !/^(https?:|\/|fa[srb]? |#)/.test(t)) out.push(t);
  } else if (Array.isArray(v)) v.forEach((x) => blockText(x, out));
  else if (v && typeof v === "object") Object.values(v as Record<string, unknown>).forEach((x) => blockText(x, out));
  return out;
}

export async function buildChunks(): Promise<Chunk[]> {
  const [items, countries, pages, posts] = await Promise.all([
    db.knowledgeItem.findMany({ where: { isActive: true }, select: { id: true, question: true, answer: true, relatedQuestions: true, category: true } }),
    db.country.findMany({ where: { isActive: true }, select: { slug: true, name: true, intro: true, visa: true, visaList: true, intakes: true, work: true, workPoints: true, cost: true, req: true, sch: true, steps: true, faq: true } }),
    db.page.findMany({ select: { slug: true, title: true, blocks: true } }),
    db.post.findMany({ select: { slug: true, title: true, excerpt: true, body: true } }).catch(() => []),
  ]);
  const out: Chunk[] = [];

  for (const i of items) {
    out.push({ id: `kb:${i.id}`, source: "kb", ref: i.id, title: i.question, text: clip(`Q: ${i.question}${i.relatedQuestions.length ? ` (also asked as: ${i.relatedQuestions.slice(0, 4).join("; ")})` : ""}\nA: ${i.answer}`, 1400) });
  }

  for (const c of countries) {
    const pairs = (xs: unknown, a: string, b: string) => ((xs as Record<string, string>[]) ?? []).map((x) => `${x[a]}: ${x[b]}`).join("; ");
    const add = (key: string, title: string, text: string) => { if (text.trim()) out.push({ id: `country:${c.slug}:${key}`, source: "country", ref: c.slug, title: `${c.name}: ${title}`, text: clip(`${c.name} — ${title}. ${text}`, 1400) }); };
    add("intro", "overview", c.intro);
    add("visa", "student visa", (c.visaList || c.visa).replace(/\n+/g, "; "));
    add("intakes", "intakes and timeline", c.intakes);
    add("cost", "costs", pairs(c.cost, "label", "value"));
    add("req", "admission requirements", pairs(c.req, "label", "value"));
    add("sch", "scholarships", pairs(c.sch, "name", "text"));
    add("work", "work and stay-back", `${c.work} ${((c.workPoints as string[]) ?? []).join("; ")}`);
    add("steps", "visa and arrival steps", pairs(c.steps, "title", "text"));
    ((c.faq as { q: string; a: string }[]) ?? []).forEach((f, n) => add(`faq${n}`, f.q, f.a));
  }

  for (const p of pages) {
    const blocks = (p.blocks as unknown[]) ?? [];
    blocks.forEach((b, n) => {
      const t = blockText(b).join(" ");
      if (t.length >= 60) out.push({ id: `page:${p.slug}:${n}`, source: "page", ref: p.slug, title: p.title, text: clip(`${p.title}. ${t}`, 1400) });
    });
  }

  for (const p of posts) {
    const t = clean(`${p.excerpt} ${p.body}`);
    if (t.length >= 60) out.push({ id: `post:${p.slug}`, source: "post", ref: p.slug, title: p.title, text: clip(`${p.title}. ${t}`, 1400) });
  }
  return out;
}

/* ---------- Gemini embeddings ---------- */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Gemini's free tier allows only so many embedding tokens a minute; on 429/503 wait and try again. */
async function embed(texts: string[], taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const body = JSON.stringify({
    requests: texts.map((t) => ({ model: `models/${EMBED_MODEL}`, content: { parts: [{ text: t }] }, taskType, outputDimensionality: DIMS })),
  });
  const tries = taskType === "RETRIEVAL_QUERY" ? 2 : 8;
  let last = 0;
  for (let n = 1; n <= tries; n++) {
    const res = await fetch(`${BASE}/v1beta/models/${EMBED_MODEL}:batchEmbedContents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY() },
      body,
      cache: "no-store",
    });
    if (res.ok) {
      const j = (await res.json()) as { embeddings?: { values: number[] }[] };
      if (!j.embeddings || j.embeddings.length !== texts.length) throw new Error("Gemini sent no embeddings");
      return j.embeddings.map((e) => unit(e.values));
    }
    last = res.status;
    if ((res.status === 429 || res.status === 503) && n < tries) { await sleep(Math.min(65000, 15000 * n)); continue; }
    break;
  }
  throw new Error(`Gemini embeddings ${last}`);
}

function unit(v: number[]): number[] {
  const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
  return v.map((x) => x / n);
}

/* ---------- the index ---------- */

type Row = { id: string; source: string; title: string; text: string; v: number[] };
let mem: { at: number; rows: Row[] } | null = null;
const TTL = 5 * 60 * 1000;

export async function indexStatus() {
  const [count, last] = await Promise.all([db.chatChunk.count(), db.chatChunk.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } })]);
  return { count, updatedAt: last?.updatedAt ?? null };
}

/** Bring the ChatChunk table in line with the current content. Only new or changed chunks are embedded. */
export async function reindex(): Promise<{ total: number; embedded: number; removed: number }> {
  if (!KEY()) throw new Error("GEMINI_API_KEY is not set on the server.");
  const chunks = await buildChunks();
  const existing = await db.chatChunk.findMany({ select: { id: true, hash: true } });
  const have = new Map(existing.map((e) => [e.id, e.hash]));
  const todo = chunks.filter((c) => have.get(c.id) !== hash(`${c.title}\n${c.text}`));
  const BATCH = 20;
  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH);
    if (i) await sleep(3000);
    if (process.env.CHAT_INDEX_VERBOSE) console.log(`embedding ${i + batch.length}/${todo.length}`);
    const vecs = await embed(batch.map((c) => `${c.title}\n${c.text}`), "RETRIEVAL_DOCUMENT");
    await Promise.all(batch.map((c, k) => db.chatChunk.upsert({
      where: { id: c.id },
      create: { id: c.id, source: c.source, ref: c.ref, title: c.title, text: c.text, hash: hash(`${c.title}\n${c.text}`), embedding: vecs[k] },
      update: { source: c.source, ref: c.ref, title: c.title, text: c.text, hash: hash(`${c.title}\n${c.text}`), embedding: vecs[k] },
    })));
  }
  const keep = new Set(chunks.map((c) => c.id));
  const stale = existing.filter((e) => !keep.has(e.id)).map((e) => e.id);
  if (stale.length) await db.chatChunk.deleteMany({ where: { id: { in: stale } } });
  mem = null;
  return { total: chunks.length, embedded: todo.length, removed: stale.length };
}

async function load(): Promise<Row[]> {
  if (mem && Date.now() - mem.at < TTL) return mem.rows;
  const rows = (await db.chatChunk.findMany({ select: { id: true, source: true, title: true, text: true, embedding: true } }))
    .map((r) => ({ id: r.id, source: r.source, title: r.title, text: r.text, v: r.embedding as number[] }));
  mem = { at: Date.now(), rows };
  return rows;
}

/** The chunks closest in meaning to the question. Empty when there is no index yet (callers then fall back). */
export async function retrieve(question: string, k = 8): Promise<Hit[]> {
  if (!KEY()) return [];
  const rows = await load();
  if (!rows.length) return [];
  const [q] = await embed([question], "RETRIEVAL_QUERY");
  return rows
    .map((r) => ({ r, s: r.v.reduce((a, x, i) => a + x * q[i], 0) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, k)
    .map(({ r, s }) => ({ title: r.title, text: r.text, source: r.source, score: s }));
}
