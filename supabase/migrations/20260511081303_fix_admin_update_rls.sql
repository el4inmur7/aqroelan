/*
  # Fix admin UPDATE policy on ads table

  ## Problem
  The existing "Users can update own unapproved ads" policy uses USING (auth.uid() = user_id)
  which means it only matches rows where the current user is the owner.
  When Postgres evaluates multiple UPDATE policies, a row must satisfy AT LEAST ONE policy's
  USING clause to be visible for update. If the admin is also the row owner the user policy
  matches, but the WITH CHECK on that policy only allows changes to own rows — not toggling
  is_approved on other users' rows.

  The admin policy is correct in structure but we make it PERMISSIVE and explicit to ensure
  it always wins for admin users regardless of row ownership.

  ## Changes
  - Drop and recreate "Admins can update any ad" as a standalone permissive policy
  - Add explicit RETURNING check via .select() (enforced in application code)
*/

DROP POLICY IF EXISTS "Admins can update any ad" ON ads;

CREATE POLICY "Admins can update any ad"
  ON ads
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );
