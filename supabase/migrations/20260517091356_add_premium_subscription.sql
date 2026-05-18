/*
  # Premium Subscription Support

  ## Changes
  1. Modified Tables
     - `profiles`: Add `is_premium` (bool, default false) and `premium_until` (timestamptz)
       columns to track active subscriptions.

  2. New Functions
     - `purchase_subscription(p_price numeric)`: atomically verifies balance >= price,
       deducts the price, sets is_premium=true and premium_until=now()+30 days,
       logs a 'subscription' transaction, returns the new balance.
     - `get_my_profile()`: returns all relevant profile fields including premium status
       so the front-end can read isPremium in one call.

  ## Security
     - Both functions run as SECURITY DEFINER and use auth.uid() for ownership.
*/

-- Add premium columns to profiles (safe: idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_premium'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_premium boolean NOT NULL DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'premium_until'
  ) THEN
    ALTER TABLE profiles ADD COLUMN premium_until timestamptz;
  END IF;
END $$;

-- purchase_subscription RPC
CREATE OR REPLACE FUNCTION purchase_subscription(p_price numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance     numeric;
  v_new_balance numeric;
  v_until       timestamptz;
BEGIN
  SELECT balance INTO v_balance FROM profiles WHERE id = auth.uid();
  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  IF v_balance < p_price THEN
    RAISE EXCEPTION 'Balansınızda kifayət qədər vəsait yoxdur. Lütfən, balansınızı artırın.';
  END IF;

  -- Extend subscription: if already premium, add 30 days on top
  SELECT CASE
    WHEN is_premium AND premium_until > now()
      THEN premium_until + INTERVAL '30 days'
    ELSE now() + INTERVAL '30 days'
  END INTO v_until FROM profiles WHERE id = auth.uid();

  UPDATE profiles
  SET balance       = balance - p_price,
      is_premium    = true,
      premium_until = v_until
  WHERE id = auth.uid()
  RETURNING balance INTO v_new_balance;

  INSERT INTO transactions (user_id, amount, service_type, description)
  VALUES (auth.uid(), -p_price, 'subscription', 'Premium aylıq abunəlik');

  RETURN v_new_balance;
END;
$$;

-- get_my_profile: returns balance + premium status for the current user
CREATE OR REPLACE FUNCTION get_my_profile()
RETURNS TABLE (
  balance       numeric,
  is_premium    boolean,
  premium_until timestamptz,
  is_admin      boolean,
  name          text,
  phone         text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT p.balance, p.is_premium, p.premium_until, p.is_admin, p.name, p.phone
  FROM profiles p
  WHERE p.id = auth.uid();
END;
$$;
