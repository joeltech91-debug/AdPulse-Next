import { db } from "@/lib/db";
import { createHash } from "node:crypto";
import { after } from "next/server";
import { locateClick, ensureClickGeoSchema } from "@/lib/geo";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

const BOT = /bot|crawler|spider|slurp|archiver|scanner|facebookexternalhit|facebot|meta-external|whatsapp|skypeuripreview|embedly|preview|curl|wget|python-requests|aiohttp|httpx|go-http-client|okhttp|headlesschrome|phantomjs|selenium|puppeteer|postman|insomnia/i;
export function isBot(userAgent: string) { return !userAgent || BOT.test(userAgent); }
function hashes(ip: string, ua: string) {
  return { visitor: createHash("sha256").update(ip + "|" + ua).digest("hex"), ip: createHash("sha256").update(ip).digest("hex") };
}
export async function recordClick(request: Request, slug: string, userId: string) {
  const ua = request.headers.get("user-agent") || "";
  // Render/proxies may forward the client address through different headers.
  // Do not include User-Agent in the short-window deduplication key: iOS link
  // previews and the actual Safari navigation can use different UA strings.
  // Hosting proxies may expose the visitor IP under different headers.
  // Prefer headers injected by the trusted edge; x-forwarded-for is the fallback.
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map(v => v.trim()).find(Boolean);
  const ip = request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("true-client-ip")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    forwarded || "unknown";
  const bot = isBot(ua), { visitor, ip: ipHash } = hashes(ip, ua);
  const dedupColumn = ip !== "unknown" ? "ip_hash" : "visitor_hash";
  const dedupHash = ip !== "unknown" ? ipHash : visitor;
  const conn = await db.getConnection();
  let geoEventId: number | null = null;
  try {
    await conn.beginTransaction();
    // Downgrade an expired paid plan before evaluating this redirect's quota.
    await conn.execute(`UPDATE user_subscriptions
      SET plan='free',status='active',links_limit=2,clicks_limit=500,clicks_used=0,
          analytics_enabled=FALSE,period_started_at=NOW(),expires_at=NULL
      WHERE user_id=? AND plan<>'free' AND expires_at IS NOT NULL AND expires_at<=NOW()`,[userId]);
    await conn.execute(`UPDATE user_Tracker_Link u JOIN user_subscriptions s ON s.user_id=u.id
      SET u.status=1 WHERE u.id=? AND s.plan='free'`,[userId]);
    // Free plans renew every 30 days; paid plans renew on successful checkout.
    await conn.execute(`UPDATE user_subscriptions
      SET clicks_used=0,period_started_at=NOW()
      WHERE user_id=? AND (period_started_at IS NULL OR period_started_at<=NOW()-INTERVAL 30 DAY)
        AND plan<>'lifetime' AND (expires_at IS NULL OR expires_at>NOW())`,[userId]);
    const [subs] = await conn.execute<RowDataPacket[]>("SELECT clicks_limit, clicks_used FROM user_subscriptions WHERE user_id=? FOR UPDATE", [userId]);
    const subscription = subs[0];
    if (!subscription) { await conn.rollback(); return; }
    // Count at most one click per source IP and short-link in a 30-second
    // window. This absorbs duplicate redirect requests caused by mobile
    // browsers/link previews even when their User-Agent changes between hits.
    // When the proxy does not provide a client IP, fall back to the full
    // visitor fingerprint rather than grouping every unknown visitor.
    const [recent] = await conn.execute<RowDataPacket[]>(
      `SELECT id FROM tracker_events
       WHERE user_id=? AND slug=? AND ${dedupColumn}=? AND event_type='click'
         AND created_at >= NOW() - INTERVAL 30 SECOND
       LIMIT 1`,
      [userId, slug, dedupHash]
    );
    const duplicate = recent.length > 0;
    const allowed = !bot && !duplicate && (Number(subscription.clicks_limit) < 0 || Number(subscription.clicks_used) < Number(subscription.clicks_limit));
    const url = new URL(request.url);
    // Match the legacy tracker: keep bot/repeat signals, but do not create
    // valid click events once the subscription quota has been exhausted.
    if (bot || duplicate || allowed) {
      const [inserted] = await conn.execute<ResultSetHeader>(
        `INSERT INTO tracker_events
          (user_id,slug,event_type,event_name,event_value,currency,visitor_hash,ip_hash,user_agent,referrer,utm_source,utm_medium,utm_campaign,is_bot,is_duplicate)
         VALUES (?,?,'click','',0,'',?,?,?,?,?,?,?,?,?)`,
        [
          userId,
          slug,
          visitor,
          ipHash,
          ua.slice(0, 512),
          request.headers.get("referer")?.slice(0, 2000) || "",
          url.searchParams.get("utm_source") || "",
          url.searchParams.get("utm_medium") || "",
          url.searchParams.get("utm_campaign") || "",
          bot ? 1 : 0,
          duplicate ? 1 : 0,
        ]
      );
      if (allowed) geoEventId = Number(inserted.insertId);
    }
    if (allowed) {
      const mobile = /mobile|android|iphone|ipad/i.test(ua);
      await conn.execute("UPDATE link_Tracker_Link SET click_total=click_total+1, click_mobile=click_mobile+?, click_pc=click_pc+? WHERE slug=? AND user_id=?", [mobile ? 1 : 0, mobile ? 0 : 1, slug, userId]);
      await conn.execute("UPDATE user_subscriptions SET clicks_used=clicks_used+1 WHERE user_id=?", [userId]);
    }
    await conn.commit();
  } catch (error) { await conn.rollback(); throw error; }
  finally { conn.release(); }

  // Resolve geolocation after the redirect response has been sent so a third-
  // party lookup never adds latency to a visitor's click.
  if (geoEventId) {
    const eventId = geoEventId;
    after(async () => {
      try {
        await ensureClickGeoSchema();
        const geo = await locateClick(request, ip);
        if (!geo.countryCode) return;
        await db.execute(
          "UPDATE tracker_events SET geo_country_code=?, geo_country_name=?, geo_continent_code=? WHERE id=? AND user_id=? AND event_type='click'",
          [geo.countryCode, geo.countryName, geo.continentCode, eventId, userId]
        );
      } catch (error) {
        console.error("click geolocation update failed", error);
      }
    });
  }
}
export async function recordConversion(request: Request, slug: string, body: { event_name?: string; value?: number; currency?: string }) {
  const [links] = await db.execute<RowDataPacket[]>("SELECT l.user_id FROM link_Tracker_Link l WHERE l.slug=? LIMIT 1", [slug]);
  const userId = links[0]?.user_id as string | undefined;
  if (!userId) return "unknown_link" as const;
  const [subs] = await db.execute<RowDataPacket[]>("SELECT analytics_enabled FROM user_subscriptions WHERE user_id=? AND status='active' AND (expires_at IS NULL OR expires_at>NOW())", [userId]);
  if (!subs[0]?.analytics_enabled) return "analytics_plan_required" as const;
  const ua = request.headers.get("user-agent") || "";
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const { visitor, ip: ipHash } = hashes(ip, ua);
  await db.execute(
    `INSERT INTO tracker_events (user_id,slug,event_type,event_name,event_value,currency,visitor_hash,ip_hash,user_agent,referrer,utm_source,utm_medium,utm_campaign,is_bot,is_duplicate)
     VALUES (?,?,'conversion',?,?,?,?,?,?,?,?,?,?,0,0)`,
    [userId, slug, (body.event_name || "purchase").slice(0, 80), Math.max(0, Number(body.value || 0)), (body.currency || "").toUpperCase().slice(0, 8), visitor, ipHash, ua.slice(0, 512), request.headers.get("referer")?.slice(0, 2000) || "", "", "", ""]
  );
  return "recorded" as const;
}
