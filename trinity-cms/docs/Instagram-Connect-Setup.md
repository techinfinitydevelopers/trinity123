# Instagram "Connect" button: setup (developer)

After this, the site owner opens **Admin → Instagram → Connect Instagram**, logs in on Meta's own page, picks the Instagram account, and the home page's Real Stories shows its latest 5 reels, played on the site itself (no likes, no captions). The connection uses a system-user token that never expires.

Newer Meta apps cannot use the old "Instagram login" API; they use **Facebook Login for Business** with a login *configuration* ("Unified login"). That is what the code does (`src/lib/instagram.ts`).

## Meta app (done for Trinity)
- App "Trinity Website", App ID `2197834154104248`, use case "Manage messaging & content on Instagram", linked to the "Trinity Study Abroad" business portfolio.
- Permission `instagram_business_basic` added; `@trinity.study.abroad` is an Instagram Tester; Baby John is the app Administrator.
- Use cases → Customise → API setup with Unified login: login configuration **Instagram API (unified login)**, Configuration ID `1609234744570595` (General login, system-user token, never expires). The template also asks for Ad accounts / ads permissions; remove them in Facebook Login for Business → Configurations if you want the smallest request.
- **Redirect URL registered there:** `https://trinity123-production.up.railway.app/api/instagram/callback` (add the real domain's URL too when the site moves).

## On the server (Railway → trinity123 → Variables)
- `INSTAGRAM_APP_ID` = `2197834154104248`
- `INSTAGRAM_APP_SECRET` = the app secret (Meta → App settings → Basic). Never paste it in chat or commit it.
- `INSTAGRAM_CONFIG_ID` = `1609234744570595`
- `NEXT_PUBLIC_SITE_URL` (already set; the redirect URL is built from it, so it must match what is registered at Meta)

Redeploy, then use the Connect button in /admin/instagram. The Instagram account must be a Business or Creator account, and it must be selectable on Meta's login page (an asset of the Trinity Study Abroad portfolio: Business settings → Accounts → Instagram accounts).

## How it works
1. Connect → Meta login page with `config_id` → the admin allows and ticks the Instagram account.
2. Meta redirects to `/api/instagram/callback?code=…` → the site swaps the code for the token (`/oauth/access_token`), reads which Instagram account was chosen (`/debug_token` → granular scopes of `instagram_basic`) and keeps token + account id in the Setting `instagramToken`.
3. The home page reads `/{ig-user-id}/media` (cached one hour) and shows the newest VIDEO items.

## Notes
- Optional overrides: `INSTAGRAM_GRAPH_VERSION` (default v23.0), and for a quick test without the button `INSTAGRAM_ACCESS_TOKEN` + `INSTAGRAM_USER_ID`.
- Until something is connected, the home page shows the reel links listed in `src/lib/real-stories-reels.ts` with Instagram's own player (cropped to the video).
- Tested against a mock Graph API only; the first real Connect may need a small fix.
