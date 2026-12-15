import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { trialCookieName } from "@/lib/trial";

export const dynamic = "force-dynamic";

// Always redirect to the public website. request.url can contain an internal
// reverse-proxy address (for example http://localhost:1000) in production.
const PUBLIC_ORIGIN = "https://getadpulse.site";

export async function GET() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.redirect(new URL("/inscription?erreur=essai_indisponible", PUBLIC_ORIGIN));
  }
  const expires = String(Date.now() + 24 * 60 * 60 * 1000);
  const signature = createHmac("sha256", secret).update(expires).digest("hex");
  const response = NextResponse.redirect(new URL("/inscription?offre=essai", PUBLIC_ORIGIN));
  response.cookies.set(trialCookieName(), `${expires}.${signature}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60,
  });
  return response;
}
