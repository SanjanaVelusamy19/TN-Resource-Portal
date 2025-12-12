-- Debug authentication issues
-- Check existing users and profiles

-- Check if there are any profiles in the database
SELECT 
  p.id,
  p.email,
  p.full_name,
  p.role,
  p.created_at,
  au.email as auth_email,
  au.email_confirmed_at,
  au.created_at as auth_created_at
FROM profiles p
LEFT JOIN auth.users au ON p.id = au.id
ORDER BY p.created_at DESC;

-- Check for any orphaned auth users (users without profiles)
SELECT 
  au.id,
  au.email,
  au.email_confirmed_at,
  au.created_at
FROM auth.users au
LEFT JOIN profiles p ON au.id = p.id
WHERE p.id IS NULL
ORDER BY au.created_at DESC;

-- Check requests to see if there are any citizen requests
SELECT 
  r.id,
  r.title,
  r.status,
  r.priority,
  r.created_at,
  p.full_name as citizen_name,
  p.role as citizen_role,
  d.name as district_name,
  c.name as category_name
FROM requests r
LEFT JOIN profiles p ON r.user_id = p.id
LEFT JOIN districts d ON r.district_id = d.id
LEFT JOIN categories c ON r.category_id = c.id
ORDER BY r.created_at DESC;
