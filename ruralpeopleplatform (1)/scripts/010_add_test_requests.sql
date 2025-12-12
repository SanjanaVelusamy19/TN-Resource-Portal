-- Add test requests for Chennai district to verify the authority dashboard works
INSERT INTO requests (
  id,
  user_id,
  title,
  description,
  category_id,
  district_id,
  location_lat,
  location_lng,
  address,
  priority,
  status,
  created_at
) VALUES 
-- Test request 1
(
  gen_random_uuid(),
  (SELECT id FROM profiles WHERE role = 'citizen' LIMIT 1),
  'Water Supply Issue in T. Nagar',
  'The water supply has been disrupted for the past 3 days in T. Nagar area. Residents are facing severe water shortage.',
  (SELECT id FROM categories WHERE name = 'Water Supply' LIMIT 1),
  'bf07c130-cf61-40bf-9f0b-7c07cdff1928', -- Chennai district ID
  13.0827,
  80.2707,
  'T. Nagar, Chennai, Tamil Nadu',
  'high',
  'pending',
  NOW() - INTERVAL '2 hours'
),
-- Test request 2
(
  gen_random_uuid(),
  (SELECT id FROM profiles WHERE role = 'citizen' LIMIT 1),
  'Road Repair Needed in Anna Nagar',
  'The main road in Anna Nagar has multiple potholes causing traffic issues and vehicle damage.',
  (SELECT id FROM categories WHERE name = 'Infrastructure' LIMIT 1),
  'bf07c130-cf61-40bf-9f0b-7c07cdff1928', -- Chennai district ID
  13.0850,
  80.2101,
  'Anna Nagar, Chennai, Tamil Nadu',
  'medium',
  'pending',
  NOW() - INTERVAL '1 hour'
),
-- Test request 3
(
  gen_random_uuid(),
  (SELECT id FROM profiles WHERE role = 'citizen' LIMIT 1),
  'Electricity Outage in Adyar',
  'Frequent power cuts in Adyar area affecting daily life and businesses.',
  (SELECT id FROM categories WHERE name = 'Electricity' LIMIT 1),
  'bf07c130-cf61-40bf-9f0b-7c07cdff1928', -- Chennai district ID
  13.0067,
  80.2206,
  'Adyar, Chennai, Tamil Nadu',
  'high',
  'in_progress',
  NOW() - INTERVAL '30 minutes'
);

-- Create a citizen user if none exists
INSERT INTO profiles (
  id,
  email,
  full_name,
  phone,
  role,
  district_id,
  address
) 
SELECT 
  gen_random_uuid(),
  'citizen@test.com',
  'Test Citizen',
  '+91 9876543210',
  'citizen',
  'bf07c130-cf61-40bf-9f0b-7c07cdff1928',
  'Chennai, Tamil Nadu'
WHERE NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'citizen');
