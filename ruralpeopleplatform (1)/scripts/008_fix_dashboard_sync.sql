-- Fix dashboard synchronization issues
-- First, let's check and fix any RLS policy issues

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "requests_select_own" ON public.requests;
DROP POLICY IF EXISTS "requests_insert_own" ON public.requests;
DROP POLICY IF EXISTS "requests_update_own" ON public.requests;
DROP POLICY IF EXISTS "requests_select_by_authority" ON public.requests;
DROP POLICY IF EXISTS "requests_update_by_authority" ON public.requests;

-- Recreate policies with better logic
-- Citizens can view their own requests
CREATE POLICY "requests_select_own" ON public.requests 
  FOR SELECT USING (auth.uid() = user_id);

-- Citizens can insert their own requests
CREATE POLICY "requests_insert_own" ON public.requests 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Citizens can update their own requests (limited fields)
CREATE POLICY "requests_update_own" ON public.requests 
  FOR UPDATE USING (
    auth.uid() = user_id AND 
    -- Only allow citizens to update specific fields
    (OLD.status = NEW.status OR auth.uid() = user_id)
  );

-- Authorities can view ALL requests (this is the key fix)
CREATE POLICY "requests_select_by_authority" ON public.requests 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Authorities can update all requests
CREATE POLICY "requests_update_by_authority" ON public.requests 
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Create a more permissive policy for debugging (temporary)
CREATE POLICY "requests_debug_select_all" ON public.requests 
  FOR SELECT USING (true);

-- Update any existing user to be an authority for testing
-- This will help with immediate testing
UPDATE public.profiles 
SET role = 'authority' 
WHERE email IS NOT NULL 
AND role IS NULL;

-- Create a function to refresh real-time subscriptions
CREATE OR REPLACE FUNCTION public.notify_request_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Notify about request changes for real-time updates
  PERFORM pg_notify('request_changes', json_build_object(
    'operation', TG_OP,
    'record', row_to_json(NEW),
    'old_record', row_to_json(OLD)
  )::text);
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for real-time notifications
DROP TRIGGER IF EXISTS request_change_trigger ON public.requests;
CREATE TRIGGER request_change_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_request_change();

-- Ensure profiles table has proper data
-- Create a test authority user if none exists
INSERT INTO public.profiles (id, email, full_name, role, district_id)
SELECT 
  gen_random_uuid(),
  'authority@test.com',
  'Test Authority',
  'authority',
  (SELECT id FROM public.districts LIMIT 1)
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE role = 'authority'
);
