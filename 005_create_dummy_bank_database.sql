-- Dummy Bank database for local integration testing.
-- Source: BetweenNetwork Dummy Bank System Architecture and HSM Bank Integration Guide.

CREATE TABLE IF NOT EXISTS bank_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_id VARCHAR(50) UNIQUE NOT NULL,
  bank_name VARCHAR(255) NOT NULL,
  bic_swift_code VARCHAR(20) NOT NULL,
  country_code VARCHAR(2) NOT NULL,
  msp_id VARCHAR(100) NOT NULL,
  org_domain VARCHAR(255) NOT NULL,
  settlement_model VARCHAR(50) NOT NULL DEFAULT 'PREFUNDED',
  supported_currencies TEXT[] NOT NULL DEFAULT ARRAY['USD', 'EUR', 'GBP', 'INR'],
  fabric_channel VARCHAR(100) NOT NULL DEFAULT 'betweennetwork',
  fabric_chaincode VARCHAR(100) NOT NULL DEFAULT 'participant',
  fabric_peer_address VARCHAR(255) NOT NULL,
  fabric_orderer_address VARCHAR(255) NOT NULL DEFAULT 'localhost:7050',
  hsm_enabled BOOLEAN NOT NULL DEFAULT false,
  hsm_type VARCHAR(100),
  hsm_pkcs11_library VARCHAR(500),
  hsm_token_label VARCHAR(100),
  hsm_slot VARCHAR(50),
  hsm_usertype INTEGER DEFAULT 1,
  hsm_readwrite BOOLEAN DEFAULT true,
  key_export_enabled BOOLEAN NOT NULL DEFAULT false,
  private_key_storage_enabled BOOLEAN NOT NULL DEFAULT false,
  peer_status VARCHAR(50) NOT NULL DEFAULT 'CONNECTED',
  onboarding_status VARCHAR(50) NOT NULL DEFAULT 'READY',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_bank_profile_peer_status CHECK (peer_status IN ('CONNECTED', 'DISCONNECTED', 'DEGRADED')),
  CONSTRAINT valid_bank_profile_onboarding_status CHECK (onboarding_status IN ('PENDING', 'READY', 'FAILED'))
);

CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id VARCHAR(50) UNIQUE NOT NULL,
  bank_id VARCHAR(50) NOT NULL REFERENCES bank_profile(bank_id),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(30),
  country_code VARCHAR(2) NOT NULL,
  kyc_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  kyc_verified_at TIMESTAMP,
  aml_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  risk_score INTEGER NOT NULL DEFAULT 0,
  risk_level VARCHAR(30) NOT NULL DEFAULT 'LOW',
  status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_customer_kyc_status CHECK (kyc_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'REVIEW_REQUIRED')),
  CONSTRAINT valid_customer_aml_status CHECK (aml_status IN ('PENDING', 'CLEAR', 'FLAGGED', 'REVIEW_REQUIRED')),
  CONSTRAINT valid_customer_risk_level CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
  CONSTRAINT valid_customer_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'CLOSED')),
  CONSTRAINT valid_customer_risk_score CHECK (risk_score BETWEEN 0 AND 100)
);

CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id VARCHAR(50) NOT NULL REFERENCES customers(customer_id),
  bank_id VARCHAR(50) NOT NULL REFERENCES bank_profile(bank_id),
  currency VARCHAR(10) NOT NULL,
  balance NUMERIC(20, 2) NOT NULL DEFAULT 0,
  available_balance NUMERIC(20, 2) NOT NULL DEFAULT 0,
  locked_balance NUMERIC(20, 2) NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_account_status CHECK (status IN ('ACTIVE', 'FROZEN', 'CLOSED')),
  CONSTRAINT valid_account_balances CHECK (
    balance >= 0 AND available_balance >= 0 AND locked_balance >= 0
  )
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  customer_id VARCHAR(50) NOT NULL REFERENCES customers(customer_id),
  debit_account_number VARCHAR(50) NOT NULL REFERENCES accounts(account_number),
  source_bank_id VARCHAR(50) NOT NULL REFERENCES bank_profile(bank_id),
  beneficiary_name VARCHAR(255) NOT NULL,
  beneficiary_bank_name VARCHAR(255) NOT NULL,
  beneficiary_bank_id VARCHAR(50),
  beneficiary_bic_swift_code VARCHAR(20) NOT NULL,
  beneficiary_account_number VARCHAR(50) NOT NULL,
  beneficiary_country_code VARCHAR(2) NOT NULL,
  currency VARCHAR(10) NOT NULL,
  amount NUMERIC(20, 2) NOT NULL,
  fx_rate NUMERIC(20, 8),
  fee_amount NUMERIC(20, 2) NOT NULL DEFAULT 0,
  purpose TEXT,
  status VARCHAR(80) NOT NULL DEFAULT 'PENDING_BANK_REVIEW',
  kyc_result VARCHAR(50),
  aml_result VARCHAR(50),
  risk_score INTEGER,
  reserve_lock_id VARCHAR(100),
  hsm_signature_id VARCHAR(100),
  betweennetwork_settlement_id VARCHAR(100),
  fabric_tx_id VARCHAR(255),
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  completed_at TIMESTAMP,
  rejected_at TIMESTAMP,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_transaction_status CHECK (
    status IN (
      'PENDING_BANK_REVIEW',
      'KYC_AML_REVIEW',
      'REJECTED',
      'RESERVE_LOCKED',
      'HSM_SIGNED',
      'SUBMITTED_TO_BETWEENNETWORK',
      'FABRIC_PROCESSING',
      'COMPLETED',
      'FAILED',
      'INVESTIGATING'
    )
  ),
  CONSTRAINT valid_transaction_amount CHECK (amount > 0 AND fee_amount >= 0),
  CONSTRAINT valid_transaction_risk_score CHECK (risk_score IS NULL OR risk_score BETWEEN 0 AND 100)
);

CREATE TABLE IF NOT EXISTS reserve_locks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lock_id VARCHAR(100) UNIQUE NOT NULL,
  transaction_id VARCHAR(100) NOT NULL REFERENCES transactions(transaction_id),
  account_number VARCHAR(50) NOT NULL REFERENCES accounts(account_number),
  bank_id VARCHAR(50) NOT NULL REFERENCES bank_profile(bank_id),
  currency VARCHAR(10) NOT NULL,
  amount NUMERIC(20, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'LOCKED',
  locked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  released_at TIMESTAMP,
  expires_at TIMESTAMP,
  release_reason TEXT,
  CONSTRAINT valid_reserve_lock_status CHECK (status IN ('LOCKED', 'RELEASED', 'CONSUMED', 'EXPIRED')),
  CONSTRAINT valid_reserve_lock_amount CHECK (amount > 0)
);

CREATE TABLE IF NOT EXISTS hsm_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signature_id VARCHAR(100) UNIQUE NOT NULL,
  transaction_id VARCHAR(100) NOT NULL REFERENCES transactions(transaction_id),
  bank_id VARCHAR(50) NOT NULL REFERENCES bank_profile(bank_id),
  hsm_type VARCHAR(100) NOT NULL,
  pkcs11_library VARCHAR(500),
  token_label VARCHAR(100),
  key_label VARCHAR(100),
  certificate_thumbprint_hash VARCHAR(255),
  payload_hash VARCHAR(255) NOT NULL,
  signature_value TEXT NOT NULL,
  signature_algorithm VARCHAR(100) NOT NULL DEFAULT 'ECDSA-SHA256',
  signed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS dummy_bank_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100),
  actor_type VARCHAR(50) NOT NULL,
  actor_id VARCHAR(100),
  old_status VARCHAR(80),
  new_status VARCHAR(80),
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customers_bank ON customers(bank_id);
CREATE INDEX IF NOT EXISTS idx_customers_kyc ON customers(kyc_status);
CREATE INDEX IF NOT EXISTS idx_accounts_customer ON accounts(customer_id);
CREATE INDEX IF NOT EXISTS idx_accounts_bank_currency ON accounts(bank_id, currency);
CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_source_bank ON transactions(source_bank_id);
CREATE INDEX IF NOT EXISTS idx_reserve_locks_transaction ON reserve_locks(transaction_id);
CREATE INDEX IF NOT EXISTS idx_hsm_signatures_transaction ON hsm_signatures(transaction_id);
CREATE INDEX IF NOT EXISTS idx_dummy_bank_audit_entity ON dummy_bank_audit_logs(entity_type, entity_id);

INSERT INTO bank_profile (
  bank_id,
  bank_name,
  bic_swift_code,
  country_code,
  msp_id,
  org_domain,
  fabric_peer_address,
  hsm_enabled,
  hsm_type,
  hsm_pkcs11_library,
  hsm_token_label,
  key_export_enabled,
  private_key_storage_enabled
) VALUES
  (
    'DUMMYBANK',
    'Dummy Bank India',
    'DUMMYINBB',
    'IN',
    'BetweenMSP',
    'betweenorganization.example.com',
    'localhost:7051',
    true,
    'SoftHSM local test',
    '/usr/lib/softhsm/libsofthsm2.so',
    'fabric',
    false,
    false
  ),
  (
    'HDFC',
    'HDFC Demo Bank',
    'HDFCINBB',
    'IN',
    'HDFCMSP',
    'hdfc.example.com',
    'localhost:13051',
    true,
    'SoftHSM local test',
    '/usr/lib/softhsm/libsofthsm2.so',
    'fabric',
    false,
    false
  )
ON CONFLICT (bank_id) DO NOTHING;

INSERT INTO customers (
  customer_id,
  bank_id,
  full_name,
  email,
  phone,
  country_code,
  kyc_status,
  kyc_verified_at,
  aml_status,
  risk_score,
  risk_level,
  status
) VALUES
  ('CUST-1001', 'DUMMYBANK', 'Aarav Mehta', 'aarav.mehta@example.test', '+91-90000-10001', 'IN', 'VERIFIED', CURRENT_TIMESTAMP - INTERVAL '10 days', 'CLEAR', 12, 'LOW', 'ACTIVE'),
  ('CUST-1002', 'DUMMYBANK', 'Maya Iyer', 'maya.iyer@example.test', '+91-90000-10002', 'IN', 'VERIFIED', CURRENT_TIMESTAMP - INTERVAL '8 days', 'CLEAR', 18, 'LOW', 'ACTIVE'),
  ('CUST-1003', 'DUMMYBANK', 'Rohan Kapoor', 'rohan.kapoor@example.test', '+91-90000-10003', 'IN', 'REVIEW_REQUIRED', NULL, 'REVIEW_REQUIRED', 67, 'MEDIUM', 'ACTIVE')
ON CONFLICT (customer_id) DO NOTHING;

INSERT INTO accounts (
  account_number,
  customer_id,
  bank_id,
  currency,
  balance,
  available_balance,
  locked_balance,
  status
) VALUES
  ('DB-INR-1001', 'CUST-1001', 'DUMMYBANK', 'INR', 850000.00, 750000.00, 100000.00, 'ACTIVE'),
  ('DB-USD-1001', 'CUST-1001', 'DUMMYBANK', 'USD', 15000.00, 15000.00, 0.00, 'ACTIVE'),
  ('DB-INR-1002', 'CUST-1002', 'DUMMYBANK', 'INR', 420000.00, 420000.00, 0.00, 'ACTIVE'),
  ('DB-INR-1003', 'CUST-1003', 'DUMMYBANK', 'INR', 125000.00, 125000.00, 0.00, 'ACTIVE')
ON CONFLICT (account_number) DO NOTHING;

INSERT INTO transactions (
  transaction_id,
  customer_id,
  debit_account_number,
  source_bank_id,
  beneficiary_name,
  beneficiary_bank_name,
  beneficiary_bank_id,
  beneficiary_bic_swift_code,
  beneficiary_account_number,
  beneficiary_country_code,
  currency,
  amount,
  fx_rate,
  fee_amount,
  purpose,
  status,
  kyc_result,
  aml_result,
  risk_score,
  reserve_lock_id,
  hsm_signature_id,
  betweennetwork_settlement_id,
  fabric_tx_id,
  approved_at,
  completed_at
) VALUES
  (
    'TXN-INTL-0001',
    'CUST-1001',
    'DB-INR-1001',
    'DUMMYBANK',
    'Olivia Smith',
    'HDFC Demo Bank',
    'HDFC',
    'HDFCINBB',
    'HDFC-US-445001',
    'US',
    'USD',
    1200.00,
    83.25000000,
    15.00,
    'Supplier invoice payment',
    'COMPLETED',
    'VERIFIED',
    'CLEAR',
    12,
    'LOCK-0001',
    'SIG-0001',
    'SETTLE-0001',
    'fabric-tx-demo-0001',
    CURRENT_TIMESTAMP - INTERVAL '2 days',
    CURRENT_TIMESTAMP - INTERVAL '2 days' + INTERVAL '15 minutes'
  ),
  (
    'TXN-INTL-0002',
    'CUST-1002',
    'DB-INR-1002',
    'DUMMYBANK',
    'Liam Brown',
    'HDFC Demo Bank',
    'HDFC',
    'HDFCINBB',
    'HDFC-GB-778899',
    'GB',
    'GBP',
    900.00,
    104.50000000,
    12.00,
    'University fee transfer',
    'PENDING_BANK_REVIEW',
    'VERIFIED',
    'CLEAR',
    18,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL
  ),
  (
    'TXN-INTL-0003',
    'CUST-1003',
    'DB-INR-1003',
    'DUMMYBANK',
    'Noah Martin',
    'HDFC Demo Bank',
    'HDFC',
    'HDFCINBB',
    'HDFC-EU-110022',
    'DE',
    'EUR',
    5000.00,
    90.75000000,
    25.00,
    'High value consulting payment',
    'KYC_AML_REVIEW',
    'REVIEW_REQUIRED',
    'REVIEW_REQUIRED',
    67,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL
  )
ON CONFLICT (transaction_id) DO NOTHING;

INSERT INTO reserve_locks (
  lock_id,
  transaction_id,
  account_number,
  bank_id,
  currency,
  amount,
  status,
  locked_at,
  expires_at
) VALUES
  ('LOCK-0001', 'TXN-INTL-0001', 'DB-INR-1001', 'DUMMYBANK', 'INR', 100000.00, 'CONSUMED', CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP + INTERVAL '5 days')
ON CONFLICT (lock_id) DO NOTHING;

INSERT INTO hsm_signatures (
  signature_id,
  transaction_id,
  bank_id,
  hsm_type,
  pkcs11_library,
  token_label,
  key_label,
  certificate_thumbprint_hash,
  payload_hash,
  signature_value,
  signature_algorithm,
  verified
) VALUES
  (
    'SIG-0001',
    'TXN-INTL-0001',
    'DUMMYBANK',
    'SoftHSM local test',
    '/usr/lib/softhsm/libsofthsm2.so',
    'fabric',
    'dummybank-settlement-key',
    'sha256:demo-certificate-thumbprint',
    'sha256:demo-settlement-payload-hash-0001',
    'MEUCIQDemoOnlyHsmSignatureValueForLocalTestingAiEA7DummySignature',
    'ECDSA-SHA256',
    true
  )
ON CONFLICT (signature_id) DO NOTHING;

INSERT INTO dummy_bank_audit_logs (
  action,
  entity_type,
  entity_id,
  actor_type,
  actor_id,
  old_status,
  new_status,
  details,
  ip_address
) VALUES
  ('CUSTOMER_CREATED', 'customer', 'CUST-1001', 'system', 'dummy-seed', NULL, 'ACTIVE', '{"source":"dummy_database_seed"}', '127.0.0.1'),
  ('TRANSACTION_CREATED', 'transaction', 'TXN-INTL-0001', 'customer', 'CUST-1001', NULL, 'PENDING_BANK_REVIEW', '{"dashboard":"customer","purpose":"Supplier invoice payment"}', '127.0.0.1'),
  ('KYC_AML_CHECK_PASSED', 'transaction', 'TXN-INTL-0001', 'bank_officer', 'OFFICER-001', 'PENDING_BANK_REVIEW', 'RESERVE_LOCKED', '{"kyc":"VERIFIED","aml":"CLEAR","riskScore":12}', '127.0.0.1'),
  ('HSM_SIGNATURE_CREATED', 'transaction', 'TXN-INTL-0001', 'system', 'mock-hsm', 'RESERVE_LOCKED', 'HSM_SIGNED', '{"signatureId":"SIG-0001","hsm":"SoftHSM local test","keyExportEnabled":false}', '127.0.0.1'),
  ('SETTLEMENT_COMPLETED', 'transaction', 'TXN-INTL-0001', 'fabric_peer', 'peer0.betweenorganization.example.com', 'FABRIC_PROCESSING', 'COMPLETED', '{"settlementId":"SETTLE-0001","fabricTxId":"fabric-tx-demo-0001"}', '127.0.0.1');
