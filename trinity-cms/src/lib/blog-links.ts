import { localizeHref } from "./site-link";
/* Links typed into a blog post in the admin editor are stored as plain HTML. Two things used to make them look
   "not clickable" on the live post: an address written without https:// (e.g. "www.site.com") is read as a
   relative link and lands on a 404, and an external link opened inside the same tab. This fixes both when the
   post is rendered, so posts that are already saved are repaired too, without editing them. */
export function fixBodyLinks(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const m = attrs.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!m) return tag;
    let href = (m[1] ?? m[2] ?? "").trim();
    if (!href) return tag;
    let next = attrs;
    if (!/^(https?:\/\/|\/|#|mailto:|tel:|javascript:)/i.test(href) && /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(href)) {
      href = "https://" + href;
      next = next.replace(m[0], ` href="${href}"`);
    }
    const local = localizeHref(href);
    if (local !== href) { next = next.replace(/\shref\s*=\s*(?:"[^"]*"|'[^']*')/i, ` href="${local}"`).replace(/\starget\s*=\s*(?:"[^"]*"|'[^']*')/i, ""); href = local; }
    if (/^https?:\/\//i.test(href) && !/\starget\s*=/i.test(next)) next += ` target="_blank" rel="noopener"`;
    return `<a${next}>`;
  });
}

/* Images saved without alt text get the post title as a fallback, so none is ever empty for search engines. */
export function fixBodyImages(html: string, fallback: string): string {
  const safe = fallback.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return html.replace(/<img\b([^>]*)>/gi, (tag, attrs: string) => {
    const m = attrs.match(/\salt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!m) return `<img alt="${safe}"${attrs}>`;
    return (m[1] ?? m[2] ?? "").trim() ? tag : tag.replace(m[0], ` alt="${safe}"`);
  });
}
