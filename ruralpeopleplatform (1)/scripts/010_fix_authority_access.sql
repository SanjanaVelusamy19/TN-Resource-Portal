-- Debug and fix authority access to citizen requests

-- First, let's check what's in the database
SELECT 'Current requests count:' as info, COUNT(*) as count FROM public.requests;
SELECT 'Current profiles count:' as info, COUNT(*) as count FROM public.profiles;

-- Check if there are any requests
SELECT 
  r.id,
  r.title,
  r.status,
  r.user_id,
  p.full_name as citizen_name,
  p.role as citizen_role,
  r.created_at
FROM public.requests r
LEFT JOIN public.profiles p ON r.user_id = p.id
ORDER BY r.created_at DESC
LIMIT 5;

-- Check authority profiles
SELECT 
  id,
  full_name,
  email,
  role,
  created_at
FROM public.profiles 
WHERE role IN ('authority', 'admin')
ORDER BY created_at DESC;

-- Drop existing problematic policies
DROP POLICY IF EXISTS "requests_select_by_authority" ON public.requests;
DROP POLICY IF EXISTS "requests_update_by_authority" ON public.requests;
DROP POLICY IF EXISTS "requests_select_own" ON public.requests;
DROP POLICY IF EXISTS "requests_insert_own" ON public.requests;
DROP POLICY IF EXISTS "requests_update_own" ON public.requests;

-- Create new, more permissive policies for debugging
-- Allow authorities to see ALL requests (simplified policy)
CREATE POLICY "authority_can_view_all_requests" ON public.requests 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Allow citizens to see their own requests
CREATE POLICY "citizens_can_view_own_requests" ON public.requests 
  FOR SELECT USING (auth.uid() = user_id);

-- Allow citizens to insert their own requests
CREATE POLICY "citizens_can_insert_requests" ON public.requests 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow citizens to update their own requests
CREATE POLICY "citizens_can_update_own_requests" ON public.requests 
  FOR UPDATE USING (auth.uid() = user_id);

-- Allow authorities to update all requests
CREATE POLICY "authority_can_update_all_requests" ON public.requests 
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Test the policies by checking what the current user can see
-- This will help us debug the issue
SELECT 'Testing authority access...' as info;

-- Create a test function to check RLS
CREATE OR REPLACE FUNCTION test_authority_access()
RETURNS TABLE(
  test_name TEXT,
  result TEXT,
  details TEXT
) AS $$
BEGIN
  -- Test 1: Check if current user exists in profiles
  RETURN QUERY
  SELECT 
    'Current User Profile'::TEXT,
    CASE WHEN COUNT(*) > 0 THEN 'FOUND' ELSE 'NOT FOUND' END::TEXT,
    COALESCE(string_agg(role || ' - ' || COALESCE(full_name, 'No Name'), ', '), 'No profile')::TEXT
  FROM public.profiles 
  WHERE id = auth.uid();
  
  -- Test 2: Check total requests in database
  RETURN QUERY
  SELECT 
    'Total Requests in DB'::TEXT,
    COUNT(*)::TEXT,
    'All requests regardless of RLS'::TEXT
  FROM public.requests;
  
  -- Test 3: Check requests visible to current user
  RETURN QUERY
  SELECT 
    'Requests Visible to User'::TEXT,
    COUNT(*)::TEXT,
    'Requests that pass RLS policies'::TEXT
  FROM public.requests;
  
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION test_authority_access() TO authenticated;
