import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { IgError, igConfigured, igConnectWithCode, igRedirectUri } from "@/lib/instagram";

/* Meta sends the admin back here with ?code=…&state=… (or ?error=… if they said no). */
export async function GET(req: Request) {
  const back = (q: string) => NextResponse.redirect(new URL(`/admin/instagram?${q}`, igRedirectUri()));
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return NextResponse.redirect(new URL("/admin/login", igRedirectUri()));
  const u = new URL(req.url);
  const expected = (await cookies()).get("ig_state")?.value;
  const code = u.searchParams.get("code");
  if (u.searchParams.get("error") || !code) return back("error=denied");
  if (!igConfigured() || !expected || u.searchParams.get("state") !== expected) return back("error=state");
  try {
    await igConnectWithCode(code.replace(/#_$/, ""));
  } catch (e) {
    console.error("[instagram] connect", e instanceof Error ? e.message : e);
    return back(`error=${e instanceof IgError && e.why === "asset" ? "asset" : "exchange"}`);
  }
  revalidatePath("/");
  const res = back("connected=1");
  res.cookies.delete({ name: "ig_state", path: "/api/instagram" });
  return res;
}
