"use client";
import { useState } from "react";
import { rebuildChatIndexAction } from "@/lib/actions";
import { toast } from "@/components/admin/ui";

/* AI-FALLBACK / RAG (removable): the search index the AI answers are drawn from. */
export default function RagIndexCard({ count, updatedAt, keyOk }: { count: number; updatedAt: string | null; keyOk: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="text-[14px] font-bold text-navy">AI search index</p>
        <p className="text-[12.5px] text-ink-2">
          {count ? `${count} pieces of content indexed${updatedAt ? `, last updated ${new Date(updatedAt).toLocaleString()}` : ""}.` : "Not built yet."}{" "}
          Rebuild it after the sheet or the site content changes, so the AI answers from the latest text.
          {keyOk ? "" : " Needs GEMINI_API_KEY on the server."}
        </p>
      </div>
      <button
        className="btn-primary"
        disabled={busy || !keyOk}
        onClick={async () => {
          setBusy(true);
          const r = await rebuildChatIndexAction();
          setBusy(false);
          if (r.ok) { toast(`Index ready: ${r.total} chunks (${r.embedded} updated, ${r.removed} removed)`); location.reload(); }
          else toast(r.error, "err");
        }}
      >
        {busy ? "Building…" : "Rebuild search index"}
      </button>
    </div>
  );
}
