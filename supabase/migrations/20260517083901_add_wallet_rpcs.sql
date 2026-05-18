/*
  # Wallet RPCs: top-up and purchase promotion

  ## New Functions
  - `topup_balance(amount numeric)` — credits the calling user's balance and logs a deposit transaction
  - `purchase_promotion(ad_id uuid, promo_type text, price numeric)` — atomically:
      1. Verifies the user owns the ad
      2. Checks the user's balance >= price
      3. Deducts the amount from profiles.balance
      4. Applies the promotion (is_vip or bumps created_at)
      5. Inserts a transaction record
      Returns the new balance.
*/

-- Top-up: credit balance and log deposit
CREATE OR REPLACE FUNCTION topup_balance(amount numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_balance numeric;
BEGIN
  IF amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  UPDATE profiles
  SET balance = balance + amount
  WHERE id = auth.uid()
  RETURNING balance INTO new_balance;

  IF new_balance IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  INSERT INTO transactions (user_id, amount, service_type, description)
  VALUES (auth.uid(), amount, 'deposit', 'Balans artırıldı');

  RETURN new_balance;
END;
$$;

-- Purchase promotion (VIP or bump), atomic deduct + apply + log
CREATE OR REPLACE FUNCTION purchase_promotion(
  p_ad_id     uuid,
  p_type      text,   -- 'vip' | 'bump'
  p_price     numeric
)
RETURNS numeric        -- new balance
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance    numeric;
  v_new_balance numeric;
  v_description text;
BEGIN
  -- Ownership check
  IF NOT EXISTS (
    SELECT 1 FROM ads WHERE id = p_ad_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Ad not found or access denied';
  END IF;

  -- Read current balance
  SELECT balance INTO v_balance FROM profiles WHERE id = auth.uid();
  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  IF v_balance < p_price THEN
    RAISE EXCEPTION 'Balansınızda kifayət qədər vəsait yoxdur. Lütfən, balansınızı artırın.';
  END IF;

  -- Deduct
  UPDATE profiles
  SET balance = balance - p_price
  WHERE id = auth.uid()
  RETURNING balance INTO v_new_balance;

  -- Apply promotion
  IF p_type = 'vip' THEN
    UPDATE ads SET is_vip = true WHERE id = p_ad_id;
    v_description := 'VIP elan: ' || p_ad_id::text;
  ELSIF p_type = 'bump' THEN
    UPDATE ads SET created_at = now() WHERE id = p_ad_id;
    v_description := 'Elan qabağa çəkildi: ' || p_ad_id::text;
  ELSE
    RAISE EXCEPTION 'Unknown promotion type: %', p_type;
  END IF;

  -- Log transaction
  INSERT INTO transactions (user_id, amount, service_type, description)
  VALUES (auth.uid(), -p_price, p_type, v_description);

  RETURN v_new_balance;
END;
$$;
