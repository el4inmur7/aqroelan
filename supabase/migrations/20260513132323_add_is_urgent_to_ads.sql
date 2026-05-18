/*
  # Add is_urgent flag to ads

  ## Summary
  Adds an "urgent" flag so admins can mark listings as "Təcili" (urgent).
  Urgent listings display a distinct red badge on the homepage to attract buyers.

  ## Changes

  ### Modified Tables
  - `ads`
    - `is_urgent` (boolean, NOT NULL, DEFAULT false) — urgent sale flag set by admin

  ### New RPCs
  - `admin_toggle_urgent(ad_id, urgent)` — admin-only, security definer
    Sets is_urgent on the given ad. Restricted to profiles with is_admin = true.
*/

-- 1. Add column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ads' AND column_name = 'is_urgent'
  ) THEN
    ALTER TABLE ads ADD COLUMN is_urgent boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- 2. Admin RPC to toggle urgent
CREATE OR REPLACE FUNCTION admin_toggle_urgent(ad_id uuid, urgent boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT is_admin INTO v_is_admin FROM profiles WHERE id = auth.uid();
  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Yalnız adminlər "Təcili" əlaməti qoya bilər';
  END IF;

  UPDATE ads SET is_urgent = urgent WHERE id = ad_id;
  RETURN FOUND;
END;
$$;
