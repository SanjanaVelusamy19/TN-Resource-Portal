-- Create proper test data that works with Supabase auth system
-- Note: In production, users will be created through Supabase Auth UI
-- This script creates profiles for testing assuming auth users exist

-- First, let's add some test profiles manually (assuming auth users will be created via signup)
-- These IDs should match actual auth.users IDs created through Supabase Auth

-- Insert test authority profile (replace with actual auth user ID)
INSERT INTO public.profiles (id, full_name, phone, role, district_id)
SELECT 
  '00000000-0000-0000-0000-000000000001'::uuid,
  'District Collector',
  '+91-9876543210',
  'authority',
  d.id
FROM public.districts d 
WHERE d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  district_id = EXCLUDED.district_id;

-- Insert test citizen profile (replace with actual auth user ID)
INSERT INTO public.profiles (id, full_name, phone, role, district_id)
SELECT 
  '00000000-0000-0000-0000-000000000002'::uuid,
  'Ravi Kumar',
  '+91-9876543211',
  'citizen',
  d.id
FROM public.districts d 
WHERE d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  district_id = EXCLUDED.district_id;

-- Insert test requests
INSERT INTO public.requests (
  id,
  title,
  description,
  category_id,
  district_id,
  user_id,
  status,
  priority,
  location_address,
  created_at
)
SELECT 
  gen_random_uuid(),
  'Water Supply Issue in Village',
  'Our village has been facing water shortage for the past week. The main pipeline seems to be damaged.',
  c.id,
  d.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  'pending',
  'high',
  'Thiruvanmiyur Village, Chennai',
  NOW() - INTERVAL '2 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Water Supply' AND d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.requests (
  id,
  title,
  description,
  category_id,
  district_id,
  user_id,
  status,
  priority,
  location_address,
  created_at
)
SELECT 
  gen_random_uuid(),
  'Road Repair Needed',
  'The main road connecting our village to the highway has several potholes making it dangerous for vehicles.',
  c.id,
  d.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  'in_progress',
  'medium',
  'Velachery Main Road, Chennai',
  NOW() - INTERVAL '5 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Road Infrastructure' AND d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.requests (
  id,
  title,
  description,
  category_id,
  district_id,
  user_id,
  status,
  priority,
  location_address,
  created_at
)
SELECT 
  gen_random_uuid(),
  'Healthcare Center Equipment',
  'Our primary healthcare center needs basic medical equipment and medicines for treating common ailments.',
  c.id,
  d.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  'completed',
  'urgent',
  'Adyar Primary Health Center, Chennai',
  NOW() - INTERVAL '10 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Healthcare' AND d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO NOTHING;

-- Add some request updates for testing
INSERT INTO public.request_updates (
  id,
  request_id,
  message,
  status,
  updated_by,
  created_at
)
SELECT 
  gen_random_uuid(),
  r.id,
  'Request has been received and is under review by the district administration.',
  'pending',
  '00000000-0000-0000-0000-000000000001'::uuid,
  NOW() - INTERVAL '1 day'
FROM public.requests r
WHERE r.title = 'Water Supply Issue in Village'
LIMIT 1
ON CONFLICT (id) DO NOTHING;
