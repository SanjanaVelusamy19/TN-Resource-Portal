-- Fix RLS policies that incorrectly reference auth.users table
-- Drop all existing policies that reference auth.users
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "profiles_select_authority" ON profiles;
DROP POLICY IF EXISTS "requests_select_own" ON requests;
DROP POLICY IF EXISTS "requests_select_authority" ON requests;
DROP POLICY IF EXISTS "requests_update_own_or_assigned" ON requests;
DROP POLICY IF EXISTS "request_updates_select_own" ON request_updates;
DROP POLICY IF EXISTS "request_updates_select_authority" ON request_updates;
DROP POLICY IF EXISTS "request_updates_insert_own" ON request_updates;
DROP POLICY IF EXISTS "request_updates_insert_authority" ON request_updates;

-- Create simple, non-circular policies for profiles
-- Users can only select their own profile
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create simple policies for requests
-- Users can select their own requests
CREATE POLICY "requests_select_own" ON requests
  FOR SELECT USING (user_id = auth.uid());

-- Users can insert their own requests
CREATE POLICY "requests_insert_own" ON requests
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own requests
CREATE POLICY "requests_update_own" ON requests
  FOR UPDATE USING (user_id = auth.uid());

-- Create simple policies for request_updates
-- Users can select updates for their own requests
CREATE POLICY "request_updates_select_own" ON request_updates
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM requests 
      WHERE requests.id = request_updates.request_id 
      AND requests.user_id = auth.uid()
    )
  );

-- Users can insert updates for their own requests
CREATE POLICY "request_updates_insert_own" ON request_updates
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM requests 
      WHERE requests.id = request_updates.request_id 
      AND requests.user_id = auth.uid()
    )
  );

-- Create policies for districts (read-only for all authenticated users)
CREATE POLICY "districts_select_all" ON districts
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create policies for categories (read-only for all authenticated users)
CREATE POLICY "categories_select_all" ON categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Note: Authority-specific permissions will be handled at the application level
-- rather than in RLS policies to avoid circular references and auth.users access issues
