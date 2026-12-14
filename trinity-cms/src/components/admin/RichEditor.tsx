"use client";
import { useEffect, useRef, useState } from "react";
import { MediaModal } from "./ImagePicker";
import { cleanPastedHtml } from "./paste";
import { localizeHref } from "@/lib/site-link";

const B = ({ on, title, children, active }: { on: () => void; title: string; children: React.ReactNode; active?: boolean }) => (
  <button type="button" title={title} onMouseDown={(e) => { e.preventDefault(); on(); }} className={`grid h-8 min-w-8 place-items-center rounded-lg px-1.5 text-[13px] font-semibold transition hover:bg-brand-soft hover:text-brand ${active ? "bg-brand-soft text-brand" : "text-ink-2"}`}>{children}</button>
);

export default function RichEditor({ value, onChange, compact }: { value: string; onChange: (html: string) => void; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(false);
  const [pick, setPick] = useState(false);
  const last = useRef(value);

  useEffect(() => { if (ref.current && !src && value !== last.current) { ref.current.innerHTML = value; last.current = value; } }, [value, src]);
  useEffect(() => { if (ref.current && !src) ref.current.innerHTML = value; }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const emit = () => { if (!ref.current) return; last.current = ref.current.innerHTML; onChange(last.current); };
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand(c, false, v); emit(); };
  const block = (tag: string) => cmd("formatBlock", tag);
  /* The prompt steals the selection, so remember it and put it back. Without a selection createLink does
     nothing at all, so a collapsed cursor gets the address itself as the link text. A bare "www.site.com" would
     become a relative link to a page that does not exist, so it gets https:// in front. */
  const link = () => {
    const sel = window.getSelection();
    const saved = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    let u = (prompt("Link URL (https://…)") || "").trim();
    if (!u) return;
    if (!/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(u)) u = "https://" + u;
    u = localizeHref(u);
    ref.current?.focus();
    if (saved && sel) { sel.removeAllRanges(); sel.addRange(saved); }
    const external = /^https?:\/\//i.test(u);
    const attrs = external ? ` target="_blank" rel="noopener"` : "";
    if (!saved || saved.collapsed) {
      const safe = u.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      document.execCommand("insertHTML", false, `<a href="${safe}"${attrs}>${safe}</a>&nbsp;`);
    } else {
      document.execCommand("createLink", false, u);
      if (external) ref.current?.querySelectorAll("a").forEach((a) => { if (!a.target) { a.target = "_blank"; a.rel = "noopener"; } });
    }
    emit();
  };

  return (
    <div>
      {/* Sticky: stays in view under the page's Save bar while a long post scrolls. */}
      <div className="sticky top-[72px] z-20 mb-2 flex flex-wrap items-center gap-0.5 rounded-xl border border-line bg-white p-1 shadow-sm lg:top-[76px]">
        <B on={() => block("p")} title="Paragraph">¶</B>
        <B on={() => block("h2")} title="Heading 2">H2</B>
        <B on={() => block("h3")} title="Heading 3">H3</B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B on={() => cmd("bold")} title="Bold"><b>B</b></B>
        <B on={() => cmd("italic")} title="Italic"><i>I</i></B>
        <B on={() => cmd("underline")} title="Underline"><u>U</u></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B on={() => cmd("insertUnorderedList")} title="Bullet list">• List</B>
        <B on={() => cmd("insertOrderedList")} title="Numbered list">1. List</B>
        <B on={() => block("blockquote")} title="Quote">❝</B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B on={link} title="Insert link">🔗</B>
        <B on={() => setPick(true)} title="Insert image (double-click an image in the post to edit its alt text)">🖼</B>
        <B on={() => cmd("removeFormat")} title="Clear formatting">Tx</B>
        <span className="ml-auto" />
        <B on={() => setSrc((s) => !s)} title="Toggle HTML source" active={src}>{"</>"}</B>
      </div>
      {src ? (
        <textarea className="inp min-h-[320px] font-mono text-[12px] leading-5" value={value} onChange={(e) => { last.current = e.target.value; onChange(e.target.value); }} />
      ) : (
        <div ref={ref} className={`rte nice-scroll ${compact ? "min-h-[180px]" : ""}`} contentEditable suppressContentEditableWarning onInput={emit} onBlur={emit}
          onDoubleClick={(e) => { /* double-click an image in the post to edit its alt text */
            const im = e.target as HTMLElement;
            if (im.tagName !== "IMG") return;
            const a = prompt("Alt text for this image", im.getAttribute("alt") || "");
            if (a !== null) { im.setAttribute("alt", a.trim()); emit(); }
          }}
          onPaste={(e) => {
            e.preventDefault();
            /* Keep links, headings, bold and lists from a Google Doc / Word / web page (cleaned to the tags the post
               style knows). Plain text only when the clipboard has no HTML. */
            const html = e.clipboardData.getData("text/html");
            const clean = html ? cleanPastedHtml(html) : "";
            if (clean) document.execCommand("insertHTML", false, clean);
            else document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
            emit();
          }} />
      )}
      {pick ? <MediaModal onPick={(u, mediaAlt) => {
        setPick(false);
        /* Alt text describes the picture for Google and screen readers; the media library's alt is the default. */
        const alt = prompt("Alt text for this image (describe it in a few words — important for SEO)", mediaAlt || "");
        if (alt === null) return;
        const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
        ref.current?.focus();
        document.execCommand("insertHTML", false, `<img src="${esc(u)}" alt="${esc(alt.trim())}">`);
        emit();
      }} onClose={() => setPick(false)} /> : null}
    </div>
  );
}

/** Ensure every <h2> has an id so the post table-of-contents works. */
export function ensureHeadingIds(html: string) {
  const seen = new Set<string>();
  return html.replace(/<h2(?![^>]*\sid=)([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    let id = inner.replace(/<[^>]+>/g, "").toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "section";
    let n = 1; const base = id; while (seen.has(id)) id = `${base}-${++n}`; seen.add(id);
    return `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
}
