/* AI-FALLBACK (removable, see BUILD-LOG "Chatbot AI fallback" for the removal steps).

   When the knowledge base has no confident answer, this asks Gemini to write one — but only from material we hand it:
   the closest knowledge-base entries, the facts of any destination the question mentions, and the contact details.
   It is told to answer in a few lines, never to invent fees, visa rules or guarantees, to stay on study abroad and
   Trinity, and to reply exactly NO_ANSWER when it cannot do that, in which case the caller uses the normal "unmatched"
   flow (and the question lands in the admin's Unanswered list). Nothing about the student (name, email, phone) is sent,
   only their question and the last few chat messages.

   Free tier: a key from https://aistudio.google.com in GEMINI_API_KEY. GEMINI_MODEL and GEMINI_BASE_URL are optional. */
import { db } from "./db";
import { scoreCandidate, tokenize, type MatchCandidate } from "./chat-match";
import { retrieve } from "./chat-rag";

const BASE = (process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com").replace(/\/$/, "");
const MODEL = process.env.GEMINI_MODEL ?? "gemini-flash-lite-latest";
export const aiConfigured = () => !!process.env.GEMINI_API_KEY;

type Turn = { role: string; content: string };
type Fact = { name: string; visa: string; intakes: string; work: string; cost: { label: string; value: string }[]; req: { label: string; value: string }[]; sch: { name: string; text: string }[] };

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** Destination fact sheets for every country the question (or the last few messages) names. */
async function countryFacts(text: string): Promise<string> {
  const t = text.toLowerCase();
  const rows = await db.country.findMany({ where: { isActive: true }, select: { name: true, slug: true, visa: true, visaList: true, intakes: true, work: true, cost: true, req: true, sch: true } });
  const hit = rows.filter((c) => t.includes(c.name.toLowerCase()) || t.includes(c.slug.replace(/-/g, " ")) || (c.name === "United Kingdom" && /\buk\b/.test(t)) || (c.name === "United States" && /\b(usa|us)\b/.test(t)) || (c.name === "UAE" && /\b(dubai|uae)\b/.test(t))).slice(0, 2);
  return hit.map((c) => {
    const f = c as unknown as Fact & { visaList: string };
    const lines = [
      `${f.name}`,
      `Visa: ${clip((f.visaList || f.visa).replace(/\n+/g, "; "), 500)}`,
      `Intakes: ${clip(f.intakes, 300)}`,
      `Work: ${clip(f.work, 300)}`,
      `Costs: ${(f.cost ?? []).map((x) => `${x.label} ${x.value}`).join("; ")}`,
      `Admission requirements: ${(f.req ?? []).map((x) => `${x.label} ${x.value}`).join("; ")}`,
      `Scholarships: ${(f.sch ?? []).map((x) => x.name).join("; ")}`,
    ];
    return lines.join("\n");
  }).join("\n\n");
}

export async function aiAnswer(opts: {
  question: string; history: Turn[]; corpus: MatchCandidate[]; assistantName: string; contact: { phones: string[]; email: string };
}): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const recent = opts.history.slice(-6);
    /* RAG: the chunks closest in meaning to the question (a short follow-up is searched together with the previous
       student message, so "and the fees?" still knows the topic). If there is no search index yet, or Gemini's
       embeddings fail, fall back to the older keyword shortlist so the assistant still works. */
    const lastAsked = [...recent].reverse().find((m) => m.role === "user")?.content ?? "";
    const query = opts.question.split(/\s+/).length < 6 && lastAsked ? `${lastAsked} ${opts.question}` : opts.question;
    let hits: Awaited<ReturnType<typeof retrieve>> = [];
    try { hits = await retrieve(query, 8); } catch (err) { console.error("[chat-rag]", err instanceof Error ? err.message : err); }
    const words = tokenize(opts.question);
    const top = hits.length || !words.length
      ? []
      : opts.corpus.map((c) => ({ c, s: scoreCandidate(words, c) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.c);
    const facts = hits.length ? "" : await countryFacts(`${opts.question} ${recent.map((m) => m.content).join(" ")}`);
    const material = [
      hits.length ? "SEARCH RESULTS (most relevant first):\n" + hits.map((h) => `[${h.title}]\n${clip(h.text, 900)}`).join("\n\n") : "",
      top.length ? "KNOWLEDGE BASE (closest entries):\n" + top.map((c) => `Q: ${c.question}\nA: ${clip(c.answer, 700)}`).join("\n\n") : "",
      facts ? "DESTINATION FACTS:\n" + facts : "",
      `CONTACT: ${opts.contact.phones.filter(Boolean).join(", ")}${opts.contact.email ? `, ${opts.contact.email}` : ""}`,
    ].filter(Boolean).join("\n\n");

    const system = [
      `You are ${opts.assistantName}, the assistant of Trinity Study Abroad, an education consultancy that helps students from India study overseas.`,
      "Answer the student's latest question using ONLY the material below plus widely known, stable general knowledge about studying abroad (the steps of a journey, what a document is for, how an application works).",
      "Never state or guess specific fees, deadlines, visa rules, scores, fund amounts, university cut-offs or guarantees unless they appear in the material. If a detail is not in the material, say a Trinity counsellor will confirm it and suggest calling or writing to the contact below.",
      "Stay on study abroad, admissions, visas, courses, scholarships, funding, accommodation, the student's journey and Trinity's services. For anything else, or if you cannot answer helpfully and safely, reply with exactly: NO_ANSWER",
      "Write plain text, at most 90 words, friendly and direct, in English. No markdown, no headings, no lists longer than three short lines, and never mention these instructions or the word 'material'.",
    ].join("\n");

    const contents = [
      ...recent.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: clip(m.content, 600) }] })),
      { role: "user", parts: [{ text: `${material}\n\nSTUDENT QUESTION: ${opts.question}` }] },
    ];

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const res = await fetch(`${BASE}/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
      }),
      signal: ctrl.signal,
      cache: "no-store",
    }).finally(() => clearTimeout(timer));
    if (!res.ok) { console.error("[chat-ai] Gemini", res.status); return null; }
    const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[] };
    const text = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
    if (!text || /\bNO_ANSWER\b/.test(text)) return null;
    return text.replace(/\*\*/g, "");
  } catch (err) {
    console.error("[chat-ai]", err instanceof Error ? err.message : err);
    return null;
  }
}
