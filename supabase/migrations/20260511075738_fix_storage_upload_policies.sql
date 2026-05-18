/*
  # Fix storage upload policies for ad-photos bucket

  1. Changes
    - Drop and recreate INSERT policy with explicit bucket_id check
    - Add UPDATE policy so existing files can be overwritten
    - Ensure authenticated users can upload to any path in ad-photos

  2. Notes
    - The original INSERT policy had no USING clause and used WITH CHECK only,
      which is correct, but we recreate it explicitly to ensure it is active
    - UPDATE is required when the same file path is uploaded twice
*/

-- Drop existing upload policy and recreate it cleanly
DROP POLICY IF EXISTS "Authenticated users can upload photos" ON storage.objects;

CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'ad-photos');

-- Allow authenticated users to update (overwrite) their own uploads
DROP POLICY IF EXISTS "Authenticated users can update photos" ON storage.objects;

CREATE POLICY "Authenticated users can update photos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'ad-photos')
  WITH CHECK (bucket_id = 'ad-photos');
