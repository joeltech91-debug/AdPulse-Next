-- AdPulse Next bootstrap for a fresh or staging database.
-- Every CREATE TABLE is idempotent; existing tables and data are preserved.
CREATE TABLE IF NOT EXISTS user_Tracker_Link (
  id VARCHAR(255) NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL,
  first_name VARCHAR(250) NOT NULL,
  full_name VARCHAR(501) NOT NULL,
  email VARCHAR(250) NOT NULL,
  password VARCHAR(255) NOT NULL DEFAULT '',
  is_active_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TINYINT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_tracker_email (email),
  INDEX idx_user_tracker_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS link_Tracker_Link (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  url VARCHAR(2048) NOT NULL,
  slug VARCHAR(32) NOT NULL,
  urlGenerate VARCHAR(2048) NOT NULL,
  click_total BIGINT UNSIGNED NOT NULL DEFAULT 0,
  click_mobile BIGINT UNSIGNED NOT NULL DEFAULT 0,
  click_pc BIGINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_link_tracker_slug (slug),
  INDEX idx_link_tracker_user_created (user_id, created_at),
  INDEX idx_link_tracker_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- One seven-day Advanced trial per email/account; this table is additive.
CREATE TABLE IF NOT EXISTS subscription_trial_claims (
  email VARCHAR(250) NOT NULL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL UNIQUE,
  claimed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS user_subscriptions (
  user_id VARCHAR(255) NOT NULL PRIMARY KEY,
  plan VARCHAR(24) NOT NULL DEFAULT 'free',
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  links_limit INT NOT NULL DEFAULT 2,
  clicks_limit BIGINT NOT NULL DEFAULT 500,
  clicks_used BIGINT NOT NULL DEFAULT 0,
  analytics_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  period_started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_subscription_expiry (status, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS pending_subscription_payments (
  cart_id VARCHAR(255) NOT NULL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  plan VARCHAR(24) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pending_subscription_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS tracker_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  slug VARCHAR(250) NOT NULL,
  event_type VARCHAR(24) NOT NULL,
  event_name VARCHAR(80) NOT NULL DEFAULT '',
  event_value DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency VARCHAR(8) NOT NULL DEFAULT '',
  visitor_hash CHAR(64) NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  user_agent VARCHAR(512) NOT NULL DEFAULT '',
  referrer TEXT,
  utm_source VARCHAR(160) NOT NULL DEFAULT '',
  utm_medium VARCHAR(160) NOT NULL DEFAULT '',
  utm_campaign VARCHAR(160) NOT NULL DEFAULT '',
  is_bot BOOLEAN NOT NULL DEFAULT FALSE,
  is_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tracker_events_user_date (user_id, created_at),
  INDEX idx_tracker_events_user_type_date (user_id, event_type, created_at),
  INDEX idx_tracker_events_slug_date (slug, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- One-time Starter Lifetime purchase claim, unique per account.
CREATE TABLE IF NOT EXISTS lifetime_offer_claims (
  user_id VARCHAR(255) NOT NULL PRIMARY KEY,
  cart_id VARCHAR(255) NOT NULL UNIQUE,
  claimed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
