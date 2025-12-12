-- Create test data for system testing
-- Insert test authority user
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'authority@tnrural.gov.in',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"full_name": "District Collector", "role": "authority"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Insert test citizen user
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES (
  '550e8400-e29b-41d4-a716-446655440002',
  'citizen@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"full_name": "Ravi Kumar", "role": "citizen"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Insert test profiles
INSERT INTO public.profiles (id, full_name, phone, role, district_id)
SELECT 
  '550e8400-e29b-41d4-a716-446655440001',
  'District Collector',
  '+91-9876543210',
  'authority',
  d.id
FROM public.districts d 
WHERE d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, phone, role, district_id)
SELECT 
  '550e8400-e29b-41d4-a716-446655440002',
  'Ravi Kumar',
  '+91-9876543211',
  'citizen',
  d.id
FROM public.districts d 
WHERE d.name = 'Chennai'
LIMIT 1
ON CONFLICT (id) DO NOTHING;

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
  '550e8400-e29b-41d4-a716-446655440002',
  'pending',
  'high',
  'Thiruvanmiyur Village, Chennai',
  NOW() - INTERVAL '2 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Water Supply' AND d.name = 'Chennai'
LIMIT 1;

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
  '550e8400-e29b-41d4-a716-446655440002',
  'in_progress',
  'medium',
  'Velachery Main Road, Chennai',
  NOW() - INTERVAL '5 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Road Infrastructure' AND d.name = 'Chennai'
LIMIT 1;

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
  '550e8400-e29b-41d4-a716-446655440002',
  'completed',
  'urgent',
  'Adyar Primary Health Center, Chennai',
  NOW() - INTERVAL '10 days'
FROM public.categories c, public.districts d
WHERE c.name = 'Healthcare' AND d.name = 'Chennai'
LIMIT 1;
