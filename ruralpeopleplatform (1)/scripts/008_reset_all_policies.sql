-- Complete reset of all RLS policies to fix "permission denied for table users" error
-- This script will completely drop and recreate all policies with the simplest possible approach

-- Disable RLS temporarily to clean up
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE request_updates DISABLE ROW LEVEL SECURITY;
ALTER TABLE districts DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies completely
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
DROP POLICY IF EXISTS "profiles_select_authority" ON profiles;
DROP POLICY IF EXISTS "profiles_select_own_or_authority" ON profiles;

DROP POLICY IF EXISTS "requests_select_own" ON requests;
DROP POLICY IF EXISTS "requests_insert_own" ON requests;
DROP POLICY IF EXISTS "requests_update_own" ON requests;
DROP POLICY IF EXISTS "requests_select_authority" ON requests;
DROP POLICY IF EXISTS "requests_update_own_or_assigned" ON requests;

DROP POLICY IF EXISTS "request_updates_select_own" ON request_updates;
DROP POLICY IF EXISTS "request_updates_insert_own" ON request_updates;
DROP POLICY IF EXISTS "request_updates_select_authority" ON request_updates;
DROP POLICY IF EXISTS "request_updates_insert_authority" ON request_updates;

DROP POLICY IF EXISTS "districts_select_all" ON districts;
DROP POLICY IF EXISTS "categories_select_all" ON categories;

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Create the simplest possible policies for profiles
-- Allow users to see and update only their own profile
CREATE POLICY "profiles_all_own" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Create simple policies for requests
-- Allow users full access to their own requests
CREATE POLICY "requests_all_own" ON requests
  FOR ALL USING (user_id = auth.uid());

-- Create simple policies for request_updates
-- Allow users to see and add updates to their own requests
CREATE POLICY "request_updates_all_own" ON request_updates
  FOR ALL USING (user_id = auth.uid());

-- Allow read access to districts and categories for all authenticated users
CREATE POLICY "districts_read_all" ON districts
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "categories_read_all" ON categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
