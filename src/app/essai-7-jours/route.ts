import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { trialCookieName } from "@/lib/trial";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.redirect(new URL("/inscription?erreur=essai_indisponible", request.url));
  }
  const expires = String(Date.now() + 24 * 60 * 60 * 1000);
  const signature = createHmac("sha256", secret).update(expires).digest("hex");
  const response = NextResponse.redirect(new URL("/inscription?offre=essai", request.url));
  response.cookies.set(trialCookieName(), `${expires}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60,
  });
  return response;
}
