import { localizeHref } from "@/lib/site-link";
/* Cleans HTML pasted into the blog editor (from Google Docs, Word, a web page) down to the few tags the site's
   post styling understands. The editor used to paste plain text only, which silently dropped every link, heading
   and bold in a post copied from a Google Doc. Browser only (uses DOMParser). */

const KEEP = new Set(["P", "BR", "UL", "OL", "LI", "BLOCKQUOTE", "A", "STRONG", "EM", "U", "H2", "H3"]);
const DROP = new Set(["SCRIPT", "STYLE", "META", "LINK", "TITLE", "HEAD", "NOSCRIPT", "IMG", "SVG", "IFRAME", "TABLE_X"]);

/* Google wraps every outgoing link as google.com/url?q=<real address>&sa=… — take the real address. */
function realHref(raw: string): string {
  let h = (raw || "").trim();
  try {
    const u = new URL(h, "https://x.invalid");
    if (/(^|\.)google\.com$/.test(u.hostname) && u.pathname === "/url" && u.searchParams.get("q")) h = u.searchParams.get("q")!;
  } catch { /* keep h */ }
  if (!h || /^javascript:/i.test(h)) return "";
  if (/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(h)) return h;
  if (/^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(h)) return "https://" + h;
  return "";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function cleanPastedHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return esc((node.textContent || "").replace(/\s+/g, " "));
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (DROP.has(tag)) return "";
    const inner = Array.from(el.childNodes).map(walk).join("");
    const st = (el.getAttribute("style") || "").toLowerCase();

    if (tag === "A") {
      const href = localizeHref(realHref(el.getAttribute("href") || ""));
      if (!href) return inner;
      const ext = /^https?:\/\//i.test(href);
      return `<a href="${esc(href).replace(/"/g, "&quot;")}"${ext ? ' target="_blank" rel="noopener"' : ""}>${inner}</a>`;
    }
    if (tag === "H1" || tag === "H2") return `<h2>${inner.trim()}</h2>`;
    if (/^H[3-6]$/.test(tag)) return `<h3>${inner.trim()}</h3>`;
    if (tag === "B") return /font-weight:\s*normal/.test(st) ? inner : `<strong>${inner}</strong>`; // Docs' outer <b style="font-weight:normal">
    if (tag === "I") return `<em>${inner}</em>`;
    if (tag === "SPAN") {
      let out = inner;
      if (/font-weight:\s*(bold|[6-9]00)/.test(st)) out = `<strong>${out}</strong>`;
      if (/font-style:\s*italic/.test(st)) out = `<em>${out}</em>`;
      return out;
    }
    if (tag === "LI") return `<li>${inner.replace(/<\/?p>/g, "").trim()}</li>`;
    if (tag === "DIV" || tag === "SECTION" || tag === "ARTICLE") return /<(p|ul|ol|h2|h3|blockquote)\b/.test(inner) ? inner : (inner.trim() ? `<p>${inner.trim()}</p>` : "");
    if (KEEP.has(tag)) {
      const t = tag.toLowerCase();
      if (t === "br") return "<br>";
      return `<${t}>${inner}</${t}>`;
    }
    return inner; // any other tag: keep its text, lose the wrapper
  };

  let out = Array.from(doc.body.childNodes).map(walk).join("");
  out = out.replace(/<p>\s*(<br>)?\s*<\/p>/g, "").replace(/(<strong>\s*<\/strong>|<em>\s*<\/em>)/g, "");
  // loose text at the top level becomes a paragraph
  if (!/<(p|ul|ol|h2|h3|blockquote)\b/.test(out) && out.trim()) out = `<p>${out.trim()}</p>`;
  return out.trim();
}
