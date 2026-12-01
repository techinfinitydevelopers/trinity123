import { db } from "@/lib/db";

/* The "Real Stories" feed: the Instagram account's latest reels, read through Meta's Instagram Graph API.

   Connected from Admin → Instagram ("Connect Instagram"): Facebook Login for Business with a login configuration
   (the "Unified login" of newer Meta apps). The admin logs in on Meta's own page and picks the Instagram account; Meta
   sends the site back with a one-time code, which is swapped for a system-user token (it never expires, nothing to
   renew). The site never sees any password. The token and the Instagram account's id are kept in the Setting row
   `instagramToken`. Setup: docs/Instagram-Connect-Setup.md.

   No connection (or any API failure) returns [] and the home page falls back to the reel list in real-stories-reels.ts. */

export type Reel = { id: string; kind: "video" | "image" | "embed"; src: string; poster: string; permalink: string; caption: string };

const BASE = (process.env.INSTAGRAM_GRAPH_BASE ?? "https://graph.facebook.com").replace(/\/$/, "");
const V = process.env.INSTAGRAM_GRAPH_VERSION ?? "v23.0";
const GRAPH = `${BASE}/${V}`;
const KEY = "instagramToken";

type Stored = { token: string; igUserId: string; username?: string; connectedAt: number };

async function loadConnection(): Promise<{ token: string; igUserId: string } | null> {
  try {
    const row = await db.setting.findUnique({ where: { key: KEY } });
    const v = row?.value as Stored | null | undefined;
    if (v?.token && v?.igUserId) return { token: v.token, igUserId: v.igUserId };
  } catch { /* fall through to the env vars */ }
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim(), igUserId = process.env.INSTAGRAM_USER_ID?.trim();
  return token && igUserId ? { token, igUserId } : null;
}

/** The newest reels (video posts) of the connected account. */
export async function getReels(limit = 5): Promise<Reel[]> {
  const c = await loadConnection();
  if (!c) return [];
  try {
    const fields = "id,media_type,media_product_type,media_url,thumbnail_url,permalink";
    const res = await fetch(`${GRAPH}/${c.igUserId}/media?fields=${fields}&limit=30&access_token=${encodeURIComponent(c.token)}`, { next: { revalidate: 3600 } });
    if (!res.ok) { console.error("[instagram] media", res.status); return []; }
    const j = (await res.json()) as { data?: { id: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string }[] };
    return (j.data ?? [])
      .filter((m) => m.media_type === "VIDEO" && !!m.media_url)
      .slice(0, limit)
      .map((m) => ({ id: m.id, kind: "video" as const, src: m.media_url!, poster: m.thumbnail_url ?? "", permalink: m.permalink, caption: "" }));
  } catch { return []; }
}

/* ---------- "Connect Instagram" (admin) ---------- */
export const igConfigured = () => !!(process.env.INSTAGRAM_APP_ID && process.env.INSTAGRAM_APP_SECRET && process.env.INSTAGRAM_CONFIG_ID);
export const igRedirectUri = () => `${(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api/instagram/callback`;

/** Meta's login page for this app's login configuration. */
export function igAuthorizeUrl(state: string): string {
  const u = new URL(`https://www.facebook.com/${V}/dialog/oauth`);
  u.searchParams.set("client_id", process.env.INSTAGRAM_APP_ID!);
  u.searchParams.set("redirect_uri", igRedirectUri());
  u.searchParams.set("state", state);
  u.searchParams.set("config_id", process.env.INSTAGRAM_CONFIG_ID!);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("override_default_response_type", "true");
  return u.toString();
}

export async function igStatus(): Promise<{ configured: boolean; connected: boolean; username?: string; since?: number; source?: "admin" | "env" }> {
  const configured = igConfigured();
  try {
    const row = await db.setting.findUnique({ where: { key: KEY } });
    const v = row?.value as Stored | null | undefined;
    if (v?.token && v?.igUserId) return { configured, connected: true, username: v.username, since: v.connectedAt, source: "admin" };
  } catch { /* ignore */ }
  return process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_USER_ID ? { configured, connected: true, source: "env" } : { configured, connected: false };
}

export async function igDisconnect() {
  await db.setting.deleteMany({ where: { key: KEY } });
}

/** Failure reasons the admin page can show. */
export class IgError extends Error { constructor(public why: "code" | "asset", message: string) { super(message); } }

/** Swap the one-time code from Meta's redirect for the token, find which Instagram account was chosen, keep both. */
export async function igConnectWithCode(code: string): Promise<string> {
  const id = process.env.INSTAGRAM_APP_ID!, secret = process.env.INSTAGRAM_APP_SECRET!;
  const tok = await fetch(`${GRAPH}/oauth/access_token?${new URLSearchParams({ client_id: id, client_secret: secret, redirect_uri: igRedirectUri(), code })}`, { cache: "no-store" });
  if (!tok.ok) throw new IgError("code", `token exchange ${tok.status}`);
  const token = ((await tok.json()) as { access_token?: string }).access_token;
  if (!token) throw new IgError("code", "no access token");

  /* The Instagram account the admin picked on Meta's page is listed in the token's granular scopes. */
  const dbg = await fetch(`${GRAPH}/debug_token?${new URLSearchParams({ input_token: token, access_token: `${id}|${secret}` })}`, { cache: "no-store" });
  if (!dbg.ok) throw new IgError("asset", `debug_token ${dbg.status}`);
  const scopes = ((await dbg.json()) as { data?: { granular_scopes?: { scope: string; target_ids?: string[] }[] } }).data?.granular_scopes ?? [];
  const igUserId = (scopes.find((s) => s.scope === "instagram_basic") ?? scopes.find((s) => (s.target_ids ?? []).length))?.target_ids?.[0];
  if (!igUserId) throw new IgError("asset", "no Instagram account was selected");

  let username = "";
  try {
    const me = await fetch(`${GRAPH}/${igUserId}?fields=username&access_token=${encodeURIComponent(token)}`, { cache: "no-store" });
    if (me.ok) username = ((await me.json()) as { username?: string }).username ?? "";
  } catch { /* the name is only for display */ }

  const value: Stored = { token, igUserId, username, connectedAt: Date.now() };
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
  return username;
}
