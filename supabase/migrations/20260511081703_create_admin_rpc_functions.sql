/*
  # Admin RPC functions (SECURITY DEFINER)

  ## Summary
  Creates three PostgreSQL functions callable via Supabase RPC that run with
  the privileges of the function owner (postgres), completely bypassing RLS.
  Each function first verifies the caller is an admin before acting.

  ## Functions
  1. admin_approve_ad(ad_id uuid, approved boolean) — set is_approved
  2. admin_toggle_vip(ad_id uuid, vip boolean)      — set is_vip
  3. admin_delete_ad(ad_id uuid)                    — delete the row

  ## Security
  - SECURITY DEFINER runs as the defining role (postgres), bypassing RLS
  - Every function checks profiles.is_admin = true for auth.uid() first
  - Returns a success boolean so the caller can detect silent failures
*/

-- 1. Approve / unapprove
CREATE OR REPLACE FUNCTION admin_approve_ad(ad_id uuid, approved boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
  ) THEN
    RAISE EXCEPTION 'Permission denied: not an admin';
  END IF;

  UPDATE ads SET is_approved = approved WHERE id = ad_id;

  RETURN FOUND;
END;
$$;

-- 2. Toggle VIP
CREATE OR REPLACE FUNCTION admin_toggle_vip(ad_id uuid, vip boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
  ) THEN
    RAISE EXCEPTION 'Permission denied: not an admin';
  END IF;

  UPDATE ads SET is_vip = vip WHERE id = ad_id;

  RETURN FOUND;
END;
$$;

-- 3. Delete ad
CREATE OR REPLACE FUNCTION admin_delete_ad(ad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
  ) THEN
    RAISE EXCEPTION 'Permission denied: not an admin';
  END IF;

  DELETE FROM ads WHERE id = ad_id;

  RETURN FOUND;
END;
$$;

-- Grant execute to authenticated users (RLS inside the function handles auth check)
GRANT EXECUTE ON FUNCTION admin_approve_ad(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION admin_toggle_vip(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION admin_delete_ad(uuid) TO authenticated;
