/*
  # Add rejection_note to ads

  ## Summary
  Allows admins to attach a short reason when rejecting a listing.
  The note is visible to the listing owner in their "My Listings" page.

  ## Changes

  ### Modified Tables
  - `ads`
    - `rejection_note` (text, nullable) — free-text reason written by admin on rejection.
      Cleared automatically when a listing is approved or moved back to pending.

  ### Modified RPCs
  - `admin_reject_ad(ad_id, note)` — now accepts an optional note text and stores it.
  - `admin_approve_ad` — clears rejection_note when approving or reverting to pending.
*/

-- 1. Add column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ads' AND column_name = 'rejection_note'
  ) THEN
    ALTER TABLE ads ADD COLUMN rejection_note text;
  END IF;
END $$;

-- 2. Update admin_reject_ad to accept and store note
CREATE OR REPLACE FUNCTION admin_reject_ad(ad_id uuid, note text DEFAULT NULL)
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

  UPDATE ads
  SET status = 'rejected',
      rejection_note = COALESCE(trim(note), rejection_note)
  WHERE id = ad_id;

  RETURN FOUND;
END;
$$;

-- 3. Update admin_approve_ad to clear the note when approving/pending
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

  UPDATE ads
  SET status = new_status,
      rejection_note = NULL
  WHERE id = ad_id;

  RETURN FOUND;
END;
$$;
