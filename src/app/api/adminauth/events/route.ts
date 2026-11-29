import { NextResponse, after } from "next/server";
import { db } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { locateClick } from "@/lib/geo";

export const runtime = "nodejs";

function getIp(request: Request) {
  const headers = request.headers;
  return (
    headers.get("cf-connecting-ip") ||
    headers.get("true-client-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-vercel-forwarded-for") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  ).trim().slice(0, 45);
}

async function ensureVisitorEventsTable() {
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
      INDEX idx_visitor_created (created_at),
      INDEX idx_visitor_country_event (country, event_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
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
    const edgeCountry = request.headers.get("cf-ipcountry") || request.headers.get("x-vercel-ip-country") || request.headers.get("cloudfront-viewer-country") || null;
    const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 1000) : null;
    const details = typeof body.details === "string" ? body.details.slice(0, 300) : null;

    await ensureVisitorEventsTable();
    const [insertResult] = await db.execute<any>(
      "INSERT INTO visitor_events (session_id, ip_address, event_type, page_url, referrer, user_agent, country, region, city, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [sessionId, ip, eventType, page, referrer, ua, edgeCountry, null, null, details]
    );
    const eventId = Number(insertResult?.insertId);

    // Enrichit l'événement après la réponse, sans ralentir la navigation.
    // La recherche IP n'est déclenchée qu'après consentement explicite.
    if (ip !== "unknown" && Number.isFinite(eventId) && eventId > 0) {
      after(async () => {
        try {
          const geo = await locateClick(request, ip);
          if (geo.countryName) {
            await db.execute(
              "UPDATE visitor_events SET country = ? WHERE id = ?",
              [geo.countryName, eventId]
            );
          }
        } catch (error) {
          console.error("Visitor IP geolocation error:", error);
        }
      });
    }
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
    await ensureVisitorEventsTable();

    const [result] = await db.execute(
      "SELECT id, session_id AS sessionId, ip_address AS ip, event_type AS eventType, page_url AS page, referrer, user_agent AS userAgent, country, region, city, details, created_at AS createdAt FROM visitor_events WHERE (? = '' OR ip_address = ?) ORDER BY created_at DESC LIMIT 1000",
      [ip, ip]
    );
    const [geography] = await db.execute<any[]>(
      "SELECT COALESCE(NULLIF(country, ''), 'Pays inconnu') AS country, COUNT(*) AS clicks, COUNT(DISTINCT session_id) AS sessions FROM visitor_events WHERE event_type = 'click' GROUP BY COALESCE(NULLIF(country, ''), 'Pays inconnu') ORDER BY clicks DESC LIMIT 30"
    );
    const [clickTotals] = await db.execute<any[]>(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN country IS NULL OR country = '' THEN 1 ELSE 0 END) AS unknown FROM visitor_events WHERE event_type = 'click'"
    );
    return NextResponse.json({ events: result, geography, clickTotals: clickTotals?.[0] || { total: 0, unknown: 0 } });
  } catch (error) {
    console.error("Visitor history error:", error);
    return NextResponse.json({ error: "Impossible de charger les visites." }, { status: 500 });
  }
}
