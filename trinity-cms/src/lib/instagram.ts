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

/* Instagram's player address for a reel/post link ("https://www.instagram.com/reel/XXXX/?igsh=…" → ".../reel/XXXX/embed/"). */
const embedUrl = (permalink: string) => { const base = permalink.split("?")[0]; return (base.endsWith("/") ? base : base + "/") + "embed/"; };

/** The newest reels (video posts) of the connected account. A reel whose video file Instagram hands over plays on the site by itself; one it does not
 *  (typically a reel with licensed music has no media_url) is shown with Instagram's own player instead, so the strip still holds the latest reels. */
export async function getReels(limit = 5): Promise<Reel[]> {
  const c = await loadConnection();
  if (!c) return [];
  type Item = { id: string; media_type: string; media_product_type?: string; media_url?: string; thumbnail_url?: string; permalink: string };
  const out: Reel[] = [];
  try {
    const fields = "id,media_type,media_product_type,media_url,thumbnail_url,permalink";
    /* A page of posts mixes photos, carousels and reels, so the newest page may hold only a few reels: keep turning pages (up to 5 x 100 posts) until there are enough. */
    let url: string | undefined = `${GRAPH}/${c.igUserId}/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(c.token)}`;
    for (let page = 0; url && page < 5 && out.length < limit; page++) {
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) { console.error("[instagram] media", res.status); break; }
      const j = (await res.json()) as { data?: Item[]; paging?: { next?: string } };
      for (const m of j.data ?? []) {
        if (out.length >= limit) break;
        if (!(m.media_type === "VIDEO" || m.media_product_type === "REELS") || !m.permalink) continue;
        out.push(m.media_url
          ? { id: m.id, kind: "video", src: m.media_url, poster: m.thumbnail_url ?? "", permalink: m.permalink, caption: "" }
          : { id: m.id, kind: "embed", src: embedUrl(m.permalink), poster: m.thumbnail_url ?? "", permalink: m.permalink, caption: "" });
      }
      url = j.paging?.next;
    }
  } catch { /* whatever was found so far is shown */ }
  return out;
}

/* What the last attempt to read the posts saw (never contains a token) + the last good set of posts, kept so one failed call
   (Meta hiccup, rate limit) does not drop the home page back to the plain profile box. */
const CHECK_KEY = "instagramCheck", POSTS_KEY = "instagramPosts";
const STALE_MS = 5 * 24 * 3600 * 1000; // Instagram picture links stop working after a few days
type Check = { at: number; ok: boolean; note: string; count: number };
const saveSetting = async (key: string, value: unknown) => { try { await db.setting.upsert({ where: { key }, update: { value: value as never }, create: { key, value: value as never } }); } catch { /* ignore */ } };
export async function igLastCheck(): Promise<Check | null> {
  try { return ((await db.setting.findUnique({ where: { key: CHECK_KEY } }))?.value as Check | null) ?? null; } catch { return null; }
}

/** The newest photo / carousel posts of the connected account (reels and other videos are skipped). A carousel shows its first picture.
 *  If Instagram cannot be reached, the last good set (up to 5 days old) is shown instead. */
export async function getPosts(limit = 12): Promise<Reel[]> {
  const c = await loadConnection();
  const done = async (out: Reel[], note: string): Promise<Reel[]> => {
    if (out.length) {
      await saveSetting(POSTS_KEY, { at: Date.now(), posts: out });
      await saveSetting(CHECK_KEY, { at: Date.now(), ok: true, note, count: out.length } satisfies Check);
      return out;
    }
    await saveSetting(CHECK_KEY, { at: Date.now(), ok: false, note, count: 0 } satisfies Check);
    try {
      const row = await db.setting.findUnique({ where: { key: POSTS_KEY } });
      const v = row?.value as { at?: number; posts?: Reel[] } | null | undefined;
      if (v?.posts?.length && v.at && Date.now() - v.at < STALE_MS) return v.posts.slice(0, limit);
    } catch { /* nothing kept */ }
    return [];
  };
  if (!c) return done([], "no Instagram connection is saved");
  type Item = { id: string; media_type: string; media_url?: string; permalink: string; caption?: string };
  const out: Reel[] = [];
  let note = "ok";
  try {
    let url: string | undefined = `${GRAPH}/${c.igUserId}/media?fields=id,media_type,media_url,permalink,caption&limit=100&access_token=${encodeURIComponent(c.token)}`;
    for (let page = 0; url && page < 5 && out.length < limit; page++) {
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { error?: { code?: number; message?: string } };
        note = `Instagram answered ${res.status}${e.error ? ` (code ${e.error.code}: ${String(e.error.message).slice(0, 160)})` : ""}`;
        console.error("[instagram] media", res.status, e.error?.code);
        break;
      }
      const j = (await res.json()) as { data?: Item[]; paging?: { next?: string } };
      for (const m of j.data ?? []) {
        if (out.length >= limit) break;
        if (!(m.media_type === "IMAGE" || m.media_type === "CAROUSEL_ALBUM") || !m.media_url || !m.permalink) continue;
        out.push({ id: m.id, kind: "image", src: m.media_url, poster: "", permalink: m.permalink, caption: (m.caption ?? "").slice(0, 140) });
      }
      url = j.paging?.next;
    }
    if (!out.length && note === "ok") note = "Instagram answered, but the newest posts hold no photo or carousel (only reels/videos)";
  } catch (err) { note = `could not reach Instagram: ${String(err).slice(0, 120)}`; }
  return done(out, note);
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

/* What the last failed connect saw, kept so the admin page can show the developer WHY (never contains a token). */
const DEBUG_KEY = "instagramDebug";
type Trace = { at: number; scopes?: unknown; granular?: unknown; tries: { what: string; status: number | string; note?: string }[] };

const short = (v: unknown) => { try { return JSON.stringify(v).slice(0, 220); } catch { return String(v).slice(0, 220); } };

/** Find the Instagram account the admin shared. A system-user token does not always list it in the same place, so ask in several. */
async function findInstagramAccount(token: string, id: string, secret: string, trace: Trace): Promise<{ igUserId: string; username: string } | null> {
  const get = async (what: string, path: string) => {
    try {
      const r = await fetch(`${GRAPH}/${path}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(token)}`, { cache: "no-store" });
      const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
      trace.tries.push({ what, status: r.status, note: r.ok ? short(j) : short((j as { error?: { message?: string } }).error?.message ?? j) });
      return r.ok ? j : null;
    } catch (e) { trace.tries.push({ what, status: "network", note: e instanceof Error ? e.message : String(e) }); return null; }
  };

  const dbg = await fetch(`${GRAPH}/debug_token?${new URLSearchParams({ input_token: token, access_token: `${id}|${secret}` })}`, { cache: "no-store" });
  const dj = (await dbg.json().catch(() => ({}))) as { data?: { scopes?: string[]; granular_scopes?: { scope: string; target_ids?: string[] }[]; type?: string } };
  trace.tries.push({ what: "debug_token", status: dbg.status });
  trace.scopes = dj.data?.scopes; trace.granular = dj.data?.granular_scopes;
  const meta = dj.data as { type?: string; user_id?: string; profile_id?: string; application?: string } | undefined;
  trace.tries.push({ what: "token info", status: dbg.status, note: short({ type: meta?.type, user_id: meta?.user_id, profile_id: meta?.profile_id }) });
  const granular = dj.data?.granular_scopes ?? [];

  /* 1. Any id the token was granted: an Instagram account answers with a username. */
  const ids = [...new Set(granular.flatMap((g) => g.target_ids ?? []))];
  for (const x of ids) {
    const j = await get(`id ${x}`, `${x}?fields=id,username`);
    if (j && typeof j.username === "string" && j.username) return { igUserId: String(j.id ?? x), username: j.username };
  }
  /* 2. The business portfolio(s) it was granted: list their Instagram accounts. */
  for (const x of ids) {
    for (const edge of ["instagram_business_accounts", "owned_instagram_accounts", "instagram_accounts"]) {
      const j = await get(`${edge} of ${x}`, `${x}/${edge}?fields=id,username`);
      const first = (j?.data as { id: string; username?: string }[] | undefined)?.[0];
      if (first?.id) return { igUserId: first.id, username: first.username ?? "" };
    }
  }
  /* 3. Pages the token can see, and the Instagram account linked to each. */
  const pages = await get("me/accounts", "me/accounts?fields=instagram_business_account{id,username}");
  for (const p of (pages?.data as { instagram_business_account?: { id: string; username?: string } }[] | undefined) ?? []) {
    if (p.instagram_business_account?.id) return { igUserId: p.instagram_business_account.id, username: p.instagram_business_account.username ?? "" };
  }
  /* 4. The portfolios the token belongs to. */
  const biz = await get("me/businesses", "me/businesses?fields=id");
  for (const b of (biz?.data as { id: string }[] | undefined) ?? []) {
    for (const edge of ["instagram_business_accounts", "owned_instagram_accounts"]) {
      const j = await get(`${edge} of business ${b.id}`, `${b.id}/${edge}?fields=id,username`);
      const first = (j?.data as { id: string; username?: string }[] | undefined)?.[0];
      if (first?.id) return { igUserId: first.id, username: first.username ?? "" };
    }
  }
  /* 5. Who is this token? (a system user may carry the business it belongs to) */
  await get("me", "me?fields=id,name");
  await get("me/instagram_accounts", "me/instagram_accounts?fields=id,username");
  await get("me/permissions", "me/permissions");
  return null;
}

/* The token of a connect that worked but showed no Instagram account: kept so the admin can type the account's numeric id instead. */
const PENDING_KEY = "instagramPending";
export async function igHasPending(): Promise<boolean> {
  try { return !!(await db.setting.findUnique({ where: { key: PENDING_KEY } })); } catch { return false; }
}

/** Connect with the token we already hold and an Instagram account id the admin typed (found in Meta Business Suite). */
export async function igConnectWithId(rawId: string): Promise<string> {
  const igUserId = rawId.replace(/[^0-9]/g, "");
  if (igUserId.length < 8) throw new IgError("asset", "that does not look like an Instagram account id");
  const row = await db.setting.findUnique({ where: { key: PENDING_KEY } });
  const token = (row?.value as { token?: string } | null)?.token;
  if (!token) throw new IgError("code", "no pending connection — press Connect Instagram first");
  const me = await fetch(`${GRAPH}/${igUserId}?fields=id,username&access_token=${encodeURIComponent(token)}`, { cache: "no-store" });
  const mj = (await me.json().catch(() => ({}))) as { id?: string; username?: string; error?: { message?: string } };
  if (!me.ok || !mj.username) throw new IgError("asset", `account ${igUserId}: ${mj.error?.message ?? me.status}`);
  const value: Stored = { token, igUserId: mj.id ?? igUserId, username: mj.username, connectedAt: Date.now() };
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
  await db.setting.deleteMany({ where: { key: { in: [PENDING_KEY, DEBUG_KEY] } } });
  return mj.username;
}

/** The details of the last failed connect, for the admin page. */
export async function igLastDebug(): Promise<Trace | null> {
  try { const row = await db.setting.findUnique({ where: { key: DEBUG_KEY } }); return (row?.value as Trace | null) ?? null; } catch { return null; }
}

/** Swap the one-time code from Meta's redirect for the token, find which Instagram account was chosen, keep both. */
export async function igConnectWithCode(code: string): Promise<string> {
  const id = process.env.INSTAGRAM_APP_ID!, secret = process.env.INSTAGRAM_APP_SECRET!;
  const tok = await fetch(`${GRAPH}/oauth/access_token?${new URLSearchParams({ client_id: id, client_secret: secret, redirect_uri: igRedirectUri(), code })}`, { cache: "no-store" });
  if (!tok.ok) {
    const body = await tok.text().catch(() => "");
    await db.setting.upsert({ where: { key: DEBUG_KEY }, create: { key: DEBUG_KEY, value: { at: Date.now(), tries: [{ what: "oauth/access_token", status: tok.status, note: body.slice(0, 300) }] } }, update: { value: { at: Date.now(), tries: [{ what: "oauth/access_token", status: tok.status, note: body.slice(0, 300) }] } } });
    throw new IgError("code", `token exchange ${tok.status}`);
  }
  const token = ((await tok.json()) as { access_token?: string }).access_token;
  if (!token) throw new IgError("code", "no access token");

  const trace: Trace = { at: Date.now(), tries: [] };
  const found = await findInstagramAccount(token, id, secret, trace);
  if (!found) {
    await db.setting.upsert({ where: { key: DEBUG_KEY }, create: { key: DEBUG_KEY, value: trace as object }, update: { value: trace as object } });
    const pending = { token, at: Date.now() };
    await db.setting.upsert({ where: { key: PENDING_KEY }, create: { key: PENDING_KEY, value: pending }, update: { value: pending } });
    throw new IgError("asset", "no Instagram account found for this token");
  }

  const value: Stored = { token, igUserId: found.igUserId, username: found.username, connectedAt: Date.now() };
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
  await db.setting.deleteMany({ where: { key: DEBUG_KEY } });
  return found.username;
}
