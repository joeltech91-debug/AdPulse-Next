import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/inscription?offre=premium30", request.url), 303);
  response.cookies.set("adpulse_premium30", "PREMIUM30", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
