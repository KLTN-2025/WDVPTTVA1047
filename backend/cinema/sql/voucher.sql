-- Vouchers
CREATE TABLE IF NOT EXISTS vouchers (
  voucher_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(64) NOT NULL UNIQUE,
  description VARCHAR(255),
  discount_percent INT NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
  quantity INT NOT NULL CHECK (quantity >= 0),
  used_count INT NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  min_amount DECIMAL(12,2) DEFAULT NULL,
  start_at DATETIME DEFAULT NULL,
  end_at DATETIME DEFAULT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Voucher redemptions (optional link to booking and user)
CREATE TABLE IF NOT EXISTS voucher_redemptions (
  redemption_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  voucher_id BIGINT NOT NULL,
  booking_id BIGINT DEFAULT NULL,
  user_id BIGINT DEFAULT NULL,
  discount_percent INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vr_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers(voucher_id)
);

-- Indexes to speed up lookups
CREATE INDEX idx_vouchers_code ON vouchers(code);
CREATE INDEX idx_vr_voucher ON voucher_redemptions(voucher_id);


