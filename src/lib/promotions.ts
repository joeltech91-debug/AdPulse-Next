import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import { PLANS } from "@/lib/plans";

/** Applies the public 30-day Advanced trial once per account and email address. */
export async function claimPremium30Promo(connection: PoolConnection, userId: string, email: string): Promise<boolean> {
  const [result] = await connection.execute<ResultSetHeader>(
    "INSERT IGNORE INTO user_promo_redemptions (user_id,email,promo_code) VALUES (?,?,?)",
    [userId, email.trim().toLowerCase(), "PREMIUM30"],
  );
  if (result.affectedRows !== 1) return false;

  const plan = PLANS.advanced;
  await connection.execute(
    "UPDATE user_subscriptions SET plan='advanced',status='active',links_limit=?,clicks_limit=?,clicks_used=0,analytics_enabled=TRUE,period_started_at=NOW(),expires_at=DATE_ADD(NOW(),INTERVAL 30 DAY) WHERE user_id=?",
    [plan.linksLimit, plan.clicksLimit, userId],
  );
  await connection.execute(
    "UPDATE user_Tracker_Link SET status=?,is_active_date=DATE_ADD(NOW(),INTERVAL 30 DAY) WHERE id=?",
    [plan.status, userId],
  );
  return true;
}
