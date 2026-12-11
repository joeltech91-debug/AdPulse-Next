-- One-time redemption guard for the public PREMIUM30 campaign.
-- Apply this additive migration before deploying the matching application code.
CREATE TABLE IF NOT EXISTS user_promo_redemptions (
  user_id VARCHAR(255) NOT NULL PRIMARY KEY,
  email VARCHAR(250) NOT NULL,
  promo_code VARCHAR(40) NOT NULL,
  redeemed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_promo_email (email),
  INDEX idx_user_promo_code (promo_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
