import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-session";

export const runtime = "nodejs";

function getIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body?.consent !== true) return NextResponse.json({ error: "Consentement analytique requis." }, { status: 403 });
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 80) : "";
    const eventType = typeof body.eventType === "string" ? body.eventType.slice(0, 40) : "";
    const page = typeof body.page === "string" ? body.page.slice(0, 500) : "/";
    if (!sessionId || !/^[a-zA-Z0-9_-]+$/.test(sessionId) || !["page_view", "click", "session_end"].includes(eventType)) {
      return NextResponse.json({ error: "Événement invalide." }, { status: 400 });
    }
    const ip = getIp(request);
    const ua = (request.headers.get("user-agent") || "").slice(0, 500);
    const country = request.headers.get("x-vercel-ip-country") || null;
    const region = request.headers.get("x-vercel-ip-country-region") || null;
    const city = request.headers.get("x-vercel-ip-city") || null;
    const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 1000) : null;
    const details = typeof body.details === "string" ? body.details.slice(0, 300) : null;
    await db.execute(`
      CREATE TABLE IF NOT EXISTS visitor_events (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(80) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,
        event_type VARCHAR(40) NOT NULL,
        page_url VARCHAR(500) NOT NULL,
        referrer VARCHAR(1000) NULL,
        user_agent VARCHAR(500) NULL,
        country VARCHAR(100) NULL,
        region VARCHAR(120) NULL,
        city VARCHAR(120) NULL,
        details VARCHAR(300) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_visitor_ip (ip_address),
        INDEX idx_visitor_session (session_id),
        INDEX idx_visitor_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await db.execute(
      "INSERT INTO visitor_events (session_id, ip_address, event_type, page_url, referrer, user_agent, country, region, city, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [sessionId, ip, eventType, page, referrer, ua, country, region, city, details]
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Visitor tracking error:", error);
    return NextResponse.json({ error: "Enregistrement indisponible." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  try {
    const url = new URL(request.url);
    const ip = (url.searchParams.get("ip") || "").trim().slice(0, 45);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS visitor_events (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(80) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,
        event_type VARCHAR(40) NOT NULL,
        page_url VARCHAR(500) NOT NULL,
        referrer VARCHAR(1000) NULL,
        user_agent VARCHAR(500) NULL,
        country VARCHAR(100) NULL,
        region VARCHAR(120) NULL,
        city VARCHAR(120) NULL,
        details VARCHAR(300) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_visitor_ip (ip_address),
        INDEX idx_visitor_session (session_id),
        INDEX idx_visitor_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    const [result] = await db.execute(
      "SELECT id, session_id AS sessionId, ip_address AS ip, event_type AS eventType, page_url AS page, referrer, user_agent AS userAgent, country, region, city, details, created_at AS createdAt FROM visitor_events WHERE (? = '' OR ip_address = ?) ORDER BY created_at DESC LIMIT 1000",
      [ip, ip]
    );
    return NextResponse.json({ events: result });
  } catch (error) {
    console.error("Visitor history error:", error);
    return NextResponse.json({ error: "Impossible de charger les visites." }, { status: 500 });
  }
}
