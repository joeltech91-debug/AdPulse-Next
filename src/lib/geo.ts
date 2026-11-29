import { isIP } from "node:net";
import { db } from "@/lib/db";

let geoSchemaReady: Promise<void> | null = null;

export async function ensureClickGeoSchema(): Promise<void> {
  if (!geoSchemaReady) {
    geoSchemaReady = (async () => {
      const [columns] = await db.execute<any[]>(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tracker_events' AND COLUMN_NAME IN ('geo_country_code','geo_country_name','geo_continent_code')"
      );
      const existing = new Set(columns.map((row: any) => String(row.COLUMN_NAME)));
      if (!existing.has("geo_country_code")) await db.execute("ALTER TABLE tracker_events ADD COLUMN geo_country_code CHAR(2) NULL");
      if (!existing.has("geo_country_name")) await db.execute("ALTER TABLE tracker_events ADD COLUMN geo_country_name VARCHAR(100) NULL");
      if (!existing.has("geo_continent_code")) await db.execute("ALTER TABLE tracker_events ADD COLUMN geo_continent_code CHAR(2) NULL");
      const [indexes] = await db.execute<any[]>(
        "SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tracker_events' AND INDEX_NAME='idx_tracker_events_user_geo'"
      );
      if (!indexes.length) await db.execute("CREATE INDEX idx_tracker_events_user_geo ON tracker_events (user_id, event_type, is_bot, is_duplicate, geo_country_code)");
    })().catch(error => { geoSchemaReady = null; throw error; });
  }
  await geoSchemaReady;
}


export type ClickGeo = {
  countryCode: string | null;
  countryName: string | null;
  continentCode: string | null;
};

const displayNames = new Intl.DisplayNames(["fr"], { type: "region" });
const COUNTRY_CONTINENTS: Record<string, string> = {
  DZ:"AF",AO:"AF",BJ:"AF",BW:"AF",BF:"AF",BI:"AF",CV:"AF",CM:"AF",CF:"AF",TD:"AF",KM:"AF",CG:"AF",CD:"AF",CI:"AF",DJ:"AF",EG:"AF",GQ:"AF",ER:"AF",SZ:"AF",ET:"AF",GA:"AF",GM:"AF",GN:"AF",GW:"AF",KE:"AF",LS:"AF",LR:"AF",MG:"AF",MW:"AF",ML:"AF",MR:"AF",MU:"AF",YT:"AF",MA:"AF",MZ:"AF",NA:"AF",NE:"AF",NG:"AF",RE:"AF",RW:"AF",ST:"AF",SN:"AF",SC:"AF",SL:"AF",SO:"AF",ZA:"AF",SS:"AF",SD:"AF",TZ:"AF",TG:"AF",TN:"AF",UG:"AF",EH:"AF",ZM:"AF",ZW:"AF",
  AL:"EU",AD:"EU",AT:"EU",BY:"EU",BE:"EU",BA:"EU",BG:"EU",HR:"EU",CY:"EU",CZ:"EU",DK:"EU",EE:"EU",FO:"EU",FI:"EU",FR:"EU",DE:"EU",GI:"EU",GR:"EU",GG:"EU",HU:"EU",IS:"EU",IE:"EU",IM:"EU",IT:"EU",JE:"EU",XK:"EU",LV:"EU",LI:"EU",LT:"EU",LU:"EU",MT:"EU",MD:"EU",MC:"EU",ME:"EU",NL:"EU",MK:"EU",NO:"EU",PL:"EU",PT:"EU",RO:"EU",RU:"EU",SM:"EU",RS:"EU",SK:"EU",SI:"EU",ES:"EU",SJ:"EU",SE:"EU",CH:"EU",UA:"EU",GB:"EU",VA:"EU",AX:"EU",
  AF:"AS",AM:"AS",AZ:"AS",BH:"AS",BD:"AS",BT:"AS",BN:"AS",KH:"AS",CN:"AS",GE:"AS",HK:"AS",IN:"AS",ID:"AS",IR:"AS",IQ:"AS",IL:"AS",JP:"AS",JO:"AS",KZ:"AS",KP:"AS",KR:"AS",KW:"AS",KG:"AS",LA:"AS",LB:"AS",MO:"AS",MY:"AS",MV:"AS",MN:"AS",MM:"AS",NP:"AS",OM:"AS",PK:"AS",PS:"AS",PH:"AS",QA:"AS",SA:"AS",SG:"AS",LK:"AS",SY:"AS",TW:"AS",TJ:"AS",TH:"AS",TL:"AS",TR:"AS",TM:"AS",AE:"AS",UZ:"AS",VN:"AS",YE:"AS",
  AI:"NA",AG:"NA",AW:"NA",BS:"NA",BB:"NA",BZ:"NA",BM:"NA",BQ:"NA",CA:"NA",KY:"NA",CR:"NA",CU:"NA",CW:"NA",DM:"NA",DO:"NA",SV:"NA",GL:"NA",GD:"NA",GP:"NA",GT:"NA",HT:"NA",HN:"NA",JM:"NA",MQ:"NA",MX:"NA",MS:"NA",NI:"NA",PA:"NA",PR:"NA",BL:"NA",KN:"NA",LC:"NA",MF:"NA",PM:"NA",VC:"NA",SX:"NA",TT:"NA",TC:"NA",US:"NA",VI:"NA",VG:"NA",
  AR:"SA",BO:"SA",BV:"SA",BR:"SA",CL:"SA",CO:"SA",EC:"SA",FK:"SA",GF:"SA",GY:"SA",PY:"SA",PE:"SA",GS:"SA",SR:"SA",UY:"SA",VE:"SA",
  AS:"OC",AU:"OC",CX:"OC",CC:"OC",CK:"OC",FJ:"OC",PF:"OC",GU:"OC",KI:"OC",MH:"OC",FM:"OC",NR:"OC",NC:"OC",NZ:"OC",NU:"OC",NF:"OC",MP:"OC",PW:"OC",PG:"OC",PN:"OC",WS:"OC",SB:"OC",TK:"OC",TO:"OC",TV:"OC",UM:"OC",VU:"OC",WF:"OC",AQ:"AN",TF:"AN",HM:"AN"
};

export function continentForCountry(code: string): string | null {
  return COUNTRY_CONTINENTS[code.trim().toUpperCase()] || null;
}

function isPublicIp(value: string): boolean {
  const ip = value.trim();
  const version = isIP(ip);
  if (!version) return false;
  if (version === 4) {
    const [a, b] = ip.split(".").map(Number);
    return !(a === 10 || a === 127 || a === 0 || a >= 224 ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168));
  }
  const normalized = ip.toLowerCase();
  return normalized !== "::1" && !normalized.startsWith("fc") &&
    !normalized.startsWith("fd") && !normalized.startsWith("fe80:");
}

function makeGeo(code?: string | null, name?: string | null, continent?: string | null): ClickGeo | null {
  const countryCode = (code || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) return null;
  return {
    countryCode,
    countryName: name?.trim() || displayNames.of(countryCode) || countryCode,
    continentCode: continent && /^[A-Z]{2}$/.test(continent)
      ? continent.toUpperCase()
      : continentForCountry(countryCode),
  };
}

async function lookup(url: string, parse: (data: any) => ClickGeo | null): Promise<ClickGeo | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return parse(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function locateClick(request: Request, ip: string): Promise<ClickGeo> {
  // Prefer trusted country headers injected by the hosting/CDN edge.
  const edgeCountry = (
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cloudfront-viewer-country") ||
    ""
  ).trim().toUpperCase();

  if (/^[A-Z]{2}$/.test(edgeCountry) && edgeCountry !== "XX" && edgeCountry !== "T1") {
    return makeGeo(edgeCountry)!;
  }

  if (!isPublicIp(ip)) {
    return { countryCode: null, countryName: null, continentCode: null };
  }

  // Three independent providers: if one is down or rate-limited, try the next.
  const providers = [
    () => lookup(
      "https://ipwho.is/" + encodeURIComponent(ip) + "?fields=success,country,country_code,continent_code",
      d => d.success ? makeGeo(d.country_code, d.country, d.continent_code) : null
    ),
    () => lookup(
      "https://ipapi.co/" + encodeURIComponent(ip) + "/json/",
      d => !d.error ? makeGeo(d.country_code, d.country_name, d.continent_code) : null
    ),
    () => lookup(
      "https://free.freeipapi.com/api/v1/json/" + encodeURIComponent(ip),
      d => makeGeo(d.countryCode, d.countryName, d.continentCode)
    ),
  ];

  for (const provider of providers) {
    const result = await provider();
    if (result?.countryCode) return result;
  }

  return { countryCode: null, countryName: null, continentCode: null };
}
