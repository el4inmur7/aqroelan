/*
  # Add status field to ads table

  ## Summary
  Replaces the boolean `is_approved` flag with an explicit three-state
  `status` column: 'pending' | 'approved' | 'rejected'.

  ## Changes

  ### Modified Tables
  - `ads`
    - `status` (text, NOT NULL, DEFAULT 'pending') — new approval state column
      Values: 'pending' (awaiting review), 'approved' (live), 'rejected' (declined)
    - `is_approved` is kept for backwards compatibility but will be synced via trigger

  ## Notes
  - Existing approved rows get status = 'approved'; all others = 'pending'
  - A trigger keeps `is_approved` in sync with `status` so no other RPCs need to change
  - `admin_approve_ad` RPC is updated to set `status` + `is_approved` together
  - New `admin_reject_ad` RPC added (admin-only, security definer)
*/

-- 1. Add status column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ads' AND column_name = 'status'
  ) THEN
    ALTER TABLE ads ADD COLUMN status text NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'approved', 'rejected'));
  END IF;
END $$;

-- 2. Back-fill existing rows
UPDATE ads SET status = CASE WHEN is_approved THEN 'approved' ELSE 'pending' END
WHERE status = 'pending';

-- 3. Keep is_approved in sync automatically
CREATE OR REPLACE FUNCTION sync_is_approved()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.is_approved := (NEW.status = 'approved');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_is_approved ON ads;
CREATE TRIGGER trg_sync_is_approved
  BEFORE INSERT OR UPDATE OF status ON ads
  FOR EACH ROW EXECUTE FUNCTION sync_is_approved();

-- 4. Update admin_approve_ad to also set status
CREATE OR REPLACE FUNCTION admin_approve_ad(ad_id uuid, approved boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_admin boolean;
  new_status text;
BEGIN
  SELECT is_admin INTO v_is_admin FROM profiles WHERE id = auth.uid();
  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Yalnız adminlər elanları təsdiqləyə bilər';
  END IF;

  new_status := CASE WHEN approved THEN 'approved' ELSE 'pending' END;

  UPDATE ads SET status = new_status WHERE id = ad_id;
  RETURN FOUND;
END;
$$;

-- 5. New: admin_reject_ad RPC
CREATE OR REPLACE FUNCTION admin_reject_ad(ad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT is_admin INTO v_is_admin FROM profiles WHERE id = auth.uid();
  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Yalnız adminlər elanları rədd edə bilər';
  END IF;

  UPDATE ads SET status = 'rejected' WHERE id = ad_id;
  RETURN FOUND;
END;
$$;
