import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createAdminSession } from "@/lib/admin-session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const expected = process.env.ADPULSE_ADMIN_PASSWORD;
    if (!expected) return NextResponse.json({ error: "Accès administrateur non configuré." }, { status: 503 });
    const body = await request.json();
    const supplied = typeof body.password === "string" ? body.password : "";
    const a = Buffer.from(supplied);
    const b = Buffer.from(expected);
    const valid = a.length === b.length && timingSafeEqual(a, b);
    if (!valid) return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    await createAdminSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Connexion impossible. Vérifiez la configuration serveur." }, { status: 500 });
  }
}

export async function DELETE() {
  const { clearAdminSession } = await import("@/lib/admin-session");
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
