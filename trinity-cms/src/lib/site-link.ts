/* A link to this site's own address (https://www.trinitystudyabroad.com/destinations/uk) is stored as the path
   (/destinations/uk): it opens in the same tab and keeps working on any host (localhost, the old Railway address). */
export function localizeHref(href: string): string {
  const m = href.match(/^https?:\/\/(?:www\.)?trinitystudyabroad\.com(\/[^\s]*)?$/i);
  return m ? (m[1] || "/") : href;
}

/* Absolute address for an image/file path: a full https://… address (e.g. an uploaded image on blob storage) is kept
   as is; only a relative path (/assets/x.png) gets the site domain in front. Plain `${base}${path}` doubled the
   domain ("…comhttps://…") for uploaded images in the schema and social-share tags. */
export function absUrl(path: string, base: string): string {
  try { return new URL(path, base.endsWith("/") ? base : base + "/").href; } catch { return path; }
}
