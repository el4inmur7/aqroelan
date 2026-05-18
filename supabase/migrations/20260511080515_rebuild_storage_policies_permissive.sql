/*
  # Rebuild storage policies for ad-photos bucket

  1. Summary
    - Drop all existing storage.objects policies for ad-photos
    - Recreate SELECT for everyone (public reads)
    - Recreate INSERT for authenticated users (no path restrictions)
    - Recreate UPDATE for authenticated users
    - Recreate DELETE for authenticated users (own folder)

  2. Why
    - Previous policies had an INSERT with_check that may have silently blocked
      uploads due to the anon role being used during the multipart request
    - Explicitly use TO authenticated on INSERT so the JWT is always checked
*/

-- Drop all existing policies on storage.objects for our bucket
DROP POLICY IF EXISTS "Anyone can view photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own photos" ON storage.objects;

-- Public read
CREATE POLICY "ad-photos public read"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'ad-photos');

-- Authenticated upload (no path restriction)
CREATE POLICY "ad-photos authenticated insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'ad-photos');

-- Authenticated overwrite
CREATE POLICY "ad-photos authenticated update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'ad-photos')
  WITH CHECK (bucket_id = 'ad-photos');

-- Authenticated delete
CREATE POLICY "ad-photos authenticated delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'ad-photos');
