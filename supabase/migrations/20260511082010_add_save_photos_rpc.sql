/*
  # Add save_ad_photos RPC function

  ## Problem
  After uploading images to storage, the code tries to UPDATE ads.photos[] using
  the Supabase JS client. This hits the same RLS restrictions as the approve button —
  the UPDATE policy requires admin or owner, but the WITH CHECK clause can silently
  reject the write returning 0 rows without an error.

  ## Solution
  A SECURITY DEFINER function that saves the photo URLs array to an ad row.
  The caller must either own the ad or be an admin.

  ## Changes
  - Creates save_ad_photos(ad_id uuid, photo_urls text[]) returning boolean
*/

CREATE OR REPLACE FUNCTION save_ad_photos(ad_id uuid, photo_urls text[])
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow if caller owns the ad OR is an admin
  IF NOT EXISTS (
    SELECT 1 FROM ads
    WHERE id = ad_id
      AND (
        user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
        )
      )
  ) THEN
    RAISE EXCEPTION 'Permission denied: not the owner or an admin';
  END IF;

  UPDATE ads SET photos = photo_urls WHERE id = ad_id;

  RETURN FOUND;
END;
$$;

GRANT EXECUTE ON FUNCTION save_ad_photos(uuid, text[]) TO authenticated;
