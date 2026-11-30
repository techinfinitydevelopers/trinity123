/* Rebuilds the chatbot's search index (the RAG chunks and their Gemini embeddings). Needs GEMINI_API_KEY.
     npm run chatbot:index                                   # local database
     railway run --service Postgres bash -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" GEMINI_API_KEY=... npx tsx scripts/chat-reindex.ts'   # production */
import { reindex } from "../src/lib/chat-rag";

reindex()
  .then((r) => { console.log(`index ready: ${r.total} chunks (${r.embedded} embedded, ${r.removed} removed)`); process.exit(0); })
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
