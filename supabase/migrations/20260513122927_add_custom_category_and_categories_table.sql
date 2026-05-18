/*
  # Custom Category Support

  ## Summary
  Supports users entering a custom product type when selecting "Digər" from
  the category dropdown, and allows admins to permanently add new categories.

  ## Changes

  ### Modified Tables
  - `ads`
    - `custom_category` (text, nullable): stores the user-provided category name
      when the selected category is "Digər"

  ### New Tables
  - `categories`
    - `id` (serial PK)
    - `name` (text, unique, not null): the category label shown in dropdowns
    - `created_at` (timestamptz)

  ### Security
  - RLS enabled on `categories`
  - SELECT: everyone (authenticated + anon) can read categories
  - INSERT/DELETE: only admins (is_admin = true in profiles) via RPC
  - Admin RPC `admin_add_category(category_name text)` inserts a new category
    using SECURITY DEFINER so the RLS check is bypassed only for admins
*/

-- 1. Add custom_category to ads
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ads' AND column_name = 'custom_category'
  ) THEN
    ALTER TABLE ads ADD COLUMN custom_category text;
  END IF;
END $$;

-- 2. Categories table
CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Everyone can read categories
CREATE POLICY "Anyone can read categories"
  ON categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. RPC: admin adds a permanent category
CREATE OR REPLACE FUNCTION admin_add_category(category_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT is_admin INTO v_is_admin
  FROM profiles
  WHERE id = auth.uid();

  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Yalnız adminlər kateqoriya əlavə edə bilər';
  END IF;

  INSERT INTO categories (name) VALUES (trim(category_name))
  ON CONFLICT (name) DO NOTHING;

  RETURN true;
END;
$$;

-- 4. RPC: admin removes a category
CREATE OR REPLACE FUNCTION admin_delete_category(category_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT is_admin INTO v_is_admin
  FROM profiles
  WHERE id = auth.uid();

  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Yalnız adminlər kateqoriya silə bilər';
  END IF;

  DELETE FROM categories WHERE name = trim(category_name);
  RETURN true;
END;
$$;
