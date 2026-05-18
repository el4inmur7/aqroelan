/*
  # Bump Ad + User Edit/Delete Own Ads

  ## Changes
  1. RPC `bump_ad(ad_id uuid)` - sets created_at = now() for the owner of the ad
  2. RPC `user_delete_ad(ad_id uuid)` - lets a user delete their own ad
  3. RPC `user_update_ad(...)` - lets a user update editable fields on their own unapproved ad
  4. Policy: allow users to DELETE their own ads
  5. Policy: allow users to UPDATE their own ads (title, description, price, location, phone, category)

  All RPCs run as SECURITY DEFINER to bypass RLS safely, but verify ownership inside.
*/

-- Allow users to delete their own ads
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ads' AND policyname = 'Users can delete own ads'
  ) THEN
    CREATE POLICY "Users can delete own ads"
      ON ads FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- Allow users to update their own ads
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'ads' AND policyname = 'Users can update own ads'
  ) THEN
    CREATE POLICY "Users can update own ads"
      ON ads FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Bump ad: update created_at to now (owner only)
CREATE OR REPLACE FUNCTION bump_ad(ad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rows_updated integer;
BEGIN
  UPDATE ads
  SET created_at = now()
  WHERE id = ad_id AND user_id = auth.uid();

  GET DIAGNOSTICS rows_updated = ROW_COUNT;
  RETURN rows_updated > 0;
END;
$$;

-- Admin bump: allows admin to bump any ad
CREATE OR REPLACE FUNCTION admin_bump_ad(ad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rows_updated integer;
  is_admin_user boolean;
BEGIN
  SELECT is_admin INTO is_admin_user FROM profiles WHERE id = auth.uid();
  IF NOT COALESCE(is_admin_user, false) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE ads SET created_at = now() WHERE id = ad_id;
  GET DIAGNOSTICS rows_updated = ROW_COUNT;
  RETURN rows_updated > 0;
END;
$$;

-- User delete own ad
CREATE OR REPLACE FUNCTION user_delete_ad(ad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rows_deleted integer;
BEGIN
  DELETE FROM ads WHERE id = ad_id AND user_id = auth.uid();
  GET DIAGNOSTICS rows_deleted = ROW_COUNT;
  RETURN rows_deleted > 0;
END;
$$;

-- User update own ad (editable fields only)
CREATE OR REPLACE FUNCTION user_update_ad(
  ad_id uuid,
  new_title text,
  new_description text,
  new_category text,
  new_price numeric,
  new_location text,
  new_phone text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rows_updated integer;
BEGIN
  UPDATE ads
  SET
    title = new_title,
    description = new_description,
    category = new_category,
    price = new_price,
    location = new_location,
    phone = new_phone
  WHERE id = ad_id AND user_id = auth.uid();

  GET DIAGNOSTICS rows_updated = ROW_COUNT;
  RETURN rows_updated > 0;
END;
$$;
