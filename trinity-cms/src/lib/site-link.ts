/* A link to this site's own address (https://www.trinitystudyabroad.com/destinations/uk) is stored as the path
   (/destinations/uk): it opens in the same tab and keeps working on any host (localhost, the old Railway address). */
export function localizeHref(href: string): string {
  const m = href.match(/^https?:\/\/(?:www\.)?trinitystudyabroad\.com(\/[^\s]*)?$/i);
  return m ? (m[1] || "/") : href;
}
