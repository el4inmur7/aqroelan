/*
  # Finance Module: Pricing Config, Transactions, and Wallet Balance

  ## New Tables
  - `pricing_config`
    - `key` (text, primary key) — e.g. 'vip_daily_price', 'announcement_bump_price', 'premium_subscription_monthly'
    - `value` (numeric) — current price in AZN
    - `updated_at` (timestamptz)

  - `transactions`
    - `id` (uuid, primary key)
    - `user_id` (uuid, FK → auth.users)
    - `amount` (numeric) — amount in AZN
    - `service_type` (text) — 'vip', 'bump', 'premium', 'deposit', etc.
    - `description` (text)
    - `created_at` (timestamptz)

  ## Modified Tables
  - `profiles` — add `balance` (numeric, default 0.00)

  ## Security
  - RLS enabled on all new tables
  - Only admins can read/write pricing_config
  - Users can read their own transactions; admins can read all
  - Users can read their own balance via profiles (already RLS-protected)
*/

-- Seed pricing config
CREATE TABLE IF NOT EXISTS pricing_config (
  key         text PRIMARY KEY,
  value       numeric NOT NULL DEFAULT 0,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE pricing_config ENABLE ROW LEVEL SECURITY;

-- Only admins may read pricing config
CREATE POLICY "Admins can select pricing_config"
  ON pricing_config FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Only admins may insert pricing config
CREATE POLICY "Admins can insert pricing_config"
  ON pricing_config FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Only admins may update pricing config
CREATE POLICY "Admins can update pricing_config"
  ON pricing_config FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Seed default prices
INSERT INTO pricing_config (key, value) VALUES
  ('vip_daily_price', 5.00),
  ('announcement_bump_price', 2.00),
  ('premium_subscription_monthly', 25.00)
ON CONFLICT (key) DO NOTHING;

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount       numeric NOT NULL DEFAULT 0,
  service_type text NOT NULL DEFAULT 'other',
  description  text NOT NULL DEFAULT '',
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can insert transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Add balance column to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'balance'
  ) THEN
    ALTER TABLE profiles ADD COLUMN balance numeric NOT NULL DEFAULT 0.00;
  END IF;
END $$;

-- Admin RPC: get all transactions with user profile info
CREATE OR REPLACE FUNCTION admin_get_transactions()
RETURNS TABLE (
  id           uuid,
  user_id      uuid,
  amount       numeric,
  service_type text,
  description  text,
  created_at   timestamptz,
  user_name    text,
  user_phone   text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
    SELECT
      t.id,
      t.user_id,
      t.amount,
      t.service_type,
      t.description,
      t.created_at,
      COALESCE(p.name, '')::text  AS user_name,
      COALESCE(p.phone, '')::text AS user_phone
    FROM transactions t
    LEFT JOIN profiles p ON p.id = t.user_id
    ORDER BY t.created_at DESC
    LIMIT 100;
END;
$$;

-- Admin RPC: upsert a pricing config entry
CREATE OR REPLACE FUNCTION admin_set_pricing_config(config_key text, config_value numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  INSERT INTO pricing_config (key, value, updated_at)
  VALUES (config_key, config_value, now())
  ON CONFLICT (key)
  DO UPDATE SET value = EXCLUDED.value, updated_at = now();
END;
$$;
