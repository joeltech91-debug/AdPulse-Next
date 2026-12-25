-- One-time Starter Lifetime purchase claim, unique per account.
CREATE TABLE IF NOT EXISTS lifetime_offer_claims (
  user_id VARCHAR(255) NOT NULL PRIMARY KEY,
  cart_id VARCHAR(255) NOT NULL UNIQUE,
  claimed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
