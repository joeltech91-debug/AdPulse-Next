import { db } from "@/lib/db";

/** Initializes accounts on the current Free offer without downgrading active paid accounts. */
export async function ensureUserSubscription(userId: string) {
  await db.execute(`INSERT IGNORE INTO user_subscriptions
    (user_id,plan,status,links_limit,clicks_limit,clicks_used,analytics_enabled,period_started_at,expires_at)
    SELECT id,IF(is_active_date>NOW(),'unlimited','free'),'active',
      IF(is_active_date>NOW(),-1,2),IF(is_active_date>NOW(),-1,500),0,
      IF(is_active_date>NOW(),TRUE,FALSE),NOW(),IF(is_active_date>NOW(),is_active_date,NULL)
    FROM user_Tracker_Link WHERE id=?`,[userId]);
  await db.execute(`UPDATE user_subscriptions SET plan='free',status='active',links_limit=2,
    clicks_limit=500,clicks_used=0,analytics_enabled=FALSE,period_started_at=NOW(),expires_at=NULL
    WHERE user_id=? AND plan<>'free' AND expires_at IS NOT NULL AND expires_at<=NOW()`,[userId]);
  // Click allowances renew every 30 days.
  await db.execute(`UPDATE user_subscriptions
    SET clicks_used=0,period_started_at=NOW()
    WHERE user_id=? AND (period_started_at IS NULL OR period_started_at<=NOW()-INTERVAL 30 DAY)
      AND plan<>'lifetime' AND (expires_at IS NULL OR expires_at>NOW())`,[userId]);
  await db.execute(`UPDATE user_Tracker_Link u JOIN user_subscriptions s ON s.user_id=u.id
    SET u.status=CASE WHEN s.plan='standard' THEN 2 WHEN s.plan='advanced' THEN 3
      WHEN s.plan='unlimited' THEN 4 WHEN s.plan IN ('starter','lifetime') THEN 5 ELSE 1 END WHERE u.id=?`,[userId]);
}
