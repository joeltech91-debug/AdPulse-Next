-- Core tables required by the Next.js application on a fresh MySQL database.
-- Safe to re-run: existing tables are left untouched.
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
