import { requireAdminPage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { igStatus, igRedirectUri, igLastDebug, igHasPending, igLastCheck } from "@/lib/instagram";
import { disconnectInstagramAction, connectInstagramByIdAction } from "@/lib/actions";

export const metadata = { title: "Instagram" };

const ERR: Record<string, string> = {
  denied: "Instagram access was not allowed, so nothing was connected.",
  state: "The connection could not be verified. Please try again.",
  exchange: "Meta did not accept the login. Check that the redirect URL and the app settings are right, then try again.",
  badid: "That Instagram account id did not work. Check the number (Meta Business Suite → Settings → Accounts → Instagram accounts) and try again.",
  asset: "Login worked, but no Instagram account was selected. Connect again and tick the Instagram account on Meta's page.",
};

export default async function InstagramPage({ searchParams }: { searchParams: Promise<{ connected?: string; error?: string }> }) {
  await requireAdminPage();
  const [st, q, dbg, pending, chk] = await Promise.all([igStatus(), searchParams, igLastDebug(), igHasPending(), igLastCheck()]);
  return (
    <>
      <PageHeader title="Instagram" sub="Show your newest Instagram posts and reels in the home page's Real Stories section." />
      <div className="card max-w-2xl space-y-4 p-6">
        {q.connected ? <p className="rounded-lg bg-green-50 p-3 text-[13px] font-semibold text-green-700">Connected. New reels appear on the website within about an hour.</p> : null}
        {q.error ? <p className="rounded-lg bg-red-50 p-3 text-[13px] font-semibold text-red-700">{ERR[q.error] ?? "Something went wrong."}</p> : null}

        {q.error && dbg ? (
          <details className="rounded-lg border border-slate-200 p-3 text-[12px]">
            <summary className="cursor-pointer font-semibold">Details for the developer (no passwords or tokens)</summary>
            <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-all">{JSON.stringify(dbg, null, 2)}</pre>
          </details>
        ) : null}

        {chk ? (
          <p className={`rounded-lg p-3 text-[13px] ${chk.ok ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
            <b>Last check of your posts:</b> {new Date(chk.at).toLocaleString("en-IN")} — {chk.ok ? `${chk.count} posts found.` : `no posts: ${chk.note}.`}
          </p>
        ) : null}

        {!st.connected && pending ? (
          <form action={connectInstagramByIdAction} className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-[13px] font-semibold">Meta accepted the login but did not say which Instagram account. Type the account's numeric id once:</p>
            <p className="text-[12px] text-ink-2">Meta Business Suite → Settings → Accounts → Instagram accounts → click <b>trinity.study.abroad</b> → copy the <b>Instagram account ID</b> (a long number).</p>
            <input name="igid" inputMode="numeric" autoComplete="off" placeholder="e.g. 17841400000000000" className="inp" required />
            <button className="btn-primary" type="submit">Connect this account</button>
          </form>
        ) : null}

        {st.connected ? (
          <>
            <p className="text-[15px]">Connected{st.username ? <> as <b>@{st.username}</b></> : st.source === "env" ? " (token set on the server)" : ""}.</p>
            <p className="text-[13px] text-ink-2">The connection does not expire. You do not need to do anything else.</p>
            <div className="flex gap-3">
              <a className="btn-ghost" href="/api/instagram/connect">Reconnect</a>
              {st.source === "admin" ? <form action={disconnectInstagramAction}><button className="btn-danger" type="submit">Disconnect</button></form> : null}
            </div>
          </>
        ) : st.configured ? (
          <>
            <p className="text-[15px]">Not connected yet.</p>
            <p className="text-[13px] text-ink-2">You will be taken to Meta to log in and pick the Instagram account to show. Your password is typed on Meta only, never on this site. The account must be a Business or Creator account.</p>
            <a className="btn-primary inline-block" href="/api/instagram/connect">Connect Instagram</a>
          </>
        ) : (
          <>
            <p className="text-[15px]">One-time setup needed.</p>
            <p className="text-[13px] text-ink-2">The website needs a Meta app first (free). Follow docs/Instagram-Connect-Setup.md, then set <code>INSTAGRAM_APP_ID</code>, <code>INSTAGRAM_APP_SECRET</code> and <code>INSTAGRAM_CONFIG_ID</code> on the server. The redirect address to give Meta is:</p>
            <code className="block break-all rounded bg-slate-100 p-2 text-[12px]">{igRedirectUri()}</code>
          </>
        )}
      </div>
    </>
  );
}
