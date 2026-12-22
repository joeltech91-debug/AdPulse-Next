import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { PoolConnection } from "mysql2/promise";

const COOKIE_NAME = "adpulse_trial_offer";
const TRIAL_DAYS = 7;

/** The special landing URL issues a short-lived, server-signed signup attribution cookie. */
export async function hasValidTrialOffer(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [expires, signature, extra] = value.split(".");
  if (!expires || !signature || extra || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) return false;
  const expected = createHmac("sha256", secret).update(expires).digest("hex");
  const actualBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

/** One trial per email and account. Must be called inside the account-creation transaction. */
export async function grantSignupTrial(connection: PoolConnection, userId: string, email: string): Promise<boolean> {
  if (!(await hasValidTrialOffer())) return false;
  const [result] = await connection.execute(
    "INSERT IGNORE INTO subscription_trial_claims (email,user_id) VALUES (?,?)",
    [email.toLowerCase(), userId],
  );
  if (!("affectedRows" in result) || Number(result.affectedRows) !== 1) return false;

  await connection.execute(
    `UPDATE user_subscriptions SET plan='advanced',status='active',links_limit=50,
      clicks_limit=300000,clicks_used=0,analytics_enabled=TRUE,period_started_at=NOW(),
      expires_at=DATE_ADD(NOW(),INTERVAL ${TRIAL_DAYS} DAY) WHERE user_id=?`,
    [userId],
  );
  await connection.execute(
    "UPDATE user_Tracker_Link SET status=3,is_active_date=DATE_ADD(NOW(),INTERVAL 7 DAY) WHERE id=?",
    [userId],
  );
  return true;
}

export function trialCookieName() { return COOKIE_NAME; }
