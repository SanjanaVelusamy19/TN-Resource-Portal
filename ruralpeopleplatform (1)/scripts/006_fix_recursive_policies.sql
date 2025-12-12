-- Fix infinite recursion in profiles policies
-- Drop existing problematic policies
DROP POLICY IF EXISTS "profiles_select_own_or_authority" ON profiles;
DROP POLICY IF EXISTS "requests_select_own_or_authority" ON requests;
DROP POLICY IF EXISTS "requests_update_own_or_assigned" ON requests;
DROP POLICY IF EXISTS "request_updates_select_related" ON request_updates;
DROP POLICY IF EXISTS "request_updates_insert_related" ON request_updates;

-- Create non-recursive policies for profiles
-- Users can only select their own profile
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Authorities can select all profiles (separate policy)
CREATE POLICY "profiles_select_authority" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'role' = 'authority'
    )
  );

-- Create simplified policies for requests without circular references
-- Users can select their own requests
CREATE POLICY "requests_select_own" ON requests
  FOR SELECT USING (user_id = auth.uid());

-- Authorities can select all requests (separate policy)
CREATE POLICY "requests_select_authority" ON requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'role' = 'authority'
    )
  );

-- Update requests policy without circular reference
CREATE POLICY "requests_update_own_or_assigned" ON requests
  FOR UPDATE USING (
    user_id = auth.uid() OR 
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'role' = 'authority'
    )
  );

-- Fix request_updates policies without circular references
CREATE POLICY "request_updates_select_own" ON request_updates
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "request_updates_select_authority" ON request_updates
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'role' = 'authority'
    )
  );

CREATE POLICY "request_updates_insert_own" ON request_updates
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "request_updates_insert_authority" ON request_updates
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'role' = 'authority'
    )
  );
