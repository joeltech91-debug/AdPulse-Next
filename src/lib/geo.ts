import { isIP } from "node:net";

export type ClickGeo = { countryCode: string | null; countryName: string | null; continentCode: string | null };
const displayNames = new Intl.DisplayNames(["fr"], { type: "region" });

function validPublicIp(value: string): boolean {
  const ip = value.trim(), version = isIP(ip);
  if (!version) return false;
  if (version === 4) {
    const [a,b] = ip.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0 || a >= 224 || (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return false;
    return true;
  }
  const normalized = ip.toLowerCase();
  return normalized !== "::1" && !normalized.startsWith("fc") && !normalized.startsWith("fd") && !normalized.startsWith("fe80:");
}
function fromCountry(code: string, name?: string | null, continent?: string | null): ClickGeo {
  const countryCode = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) return { countryCode: null, countryName: null, continentCode: null };
  return { countryCode, countryName: name?.trim() || displayNames.of(countryCode) || countryCode,
    continentCode: continent && /^[A-Z]{2}$/.test(continent) ? continent : null };
}
async function lookup(url: string, parse: (data: any) => ClickGeo | null): Promise<ClickGeo | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-store", headers: { Accept: "application/json" } });
    if (!response.ok) return null;
    return parse(await response.json());
  } catch { return null; }
  finally { clearTimeout(timeout); }
}
export async function locateClick(request: Request, ip: string): Promise<ClickGeo> {
  const edgeCountry = (request.headers.get("cf-ipcountry") || request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cloudfront-viewer-country") || "").trim().toUpperCase();
  if (edgeCountry === "XX" || edgeCountry === "T1") return { countryCode: null, countryName: null, continentCode: null };
  if (validPublicIp(ip)) {
    const primary = await lookup("https://ipwho.is/" + encodeURIComponent(ip) + "?fields=success,country,country_code,continent_code",
      d => d.success && d.country_code ? fromCountry(d.country_code, d.country, d.continent_code) : null);
    if (primary?.countryCode) return primary;
    const fallback = await lookup("https://ipapi.co/" + encodeURIComponent(ip) + "/json/",
      d => !d.error && d.country_code ? fromCountry(d.country_code, d.country_name, d.continent_code) : null);
    if (fallback?.countryCode) return fallback;
  }
  if (/^[A-Z]{2}$/.test(edgeCountry)) return fromCountry(edgeCountry);
  return { countryCode: null, countryName: null, continentCode: null };
}
