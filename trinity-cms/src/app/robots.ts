import type { MetadataRoute } from "next";

/* SEO team (03/12): every search and AI crawler is named explicitly and allowed (same /admin and /api blocks). */
const CRAWLERS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "anthropic-ai", "Google-Extended", "Googlebot",
  "PerplexityBot", "Applebot-Extended", "Applebot", "Meta-ExternalAgent", "Meta-ExternalFetcher", "YouBot",
  "cohere-ai", "Diffbot", "Amazonbot", "CCBot", "Bytespider",
];

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const disallow = ["/admin", "/api"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: CRAWLERS, allow: "/", disallow },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
