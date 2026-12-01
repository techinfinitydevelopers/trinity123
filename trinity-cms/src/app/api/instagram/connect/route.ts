import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getSession } from "@/lib/auth";
import { igAuthorizeUrl, igConfigured, igRedirectUri } from "@/lib/instagram";

/* Admin clicked "Connect Instagram": send them to Meta's own login page (the app's login configuration, where they pick the Instagram account). */
export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return NextResponse.redirect(new URL("/admin/login", igRedirectUri()));
  if (!igConfigured()) return NextResponse.redirect(new URL("/admin/instagram", igRedirectUri()));
  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(igAuthorizeUrl(state));
  res.cookies.set("ig_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 600, path: "/api/instagram" });
  return res;
}
