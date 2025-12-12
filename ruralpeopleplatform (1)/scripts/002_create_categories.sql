-- Create categories table for request types
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT 'folder',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert common request categories
INSERT INTO public.categories (name, icon, description) VALUES
  ('Water Supply', 'droplets', 'Issues related to water supply, quality, and distribution'),
  ('Road Infrastructure', 'road', 'Road repairs, construction, and maintenance'),
  ('Electricity', 'zap', 'Power outages, electrical issues, and infrastructure'),
  ('Healthcare', 'heart', 'Medical facilities, ambulance services, and health programs'),
  ('Education', 'book-open', 'School facilities, teacher requirements, and educational resources'),
  ('Agriculture', 'wheat', 'Farming support, irrigation, and agricultural schemes'),
  ('Public Transport', 'bus', 'Bus services, transportation facilities, and connectivity'),
  ('Sanitation', 'trash-2', 'Waste management, drainage, and cleanliness'),
  ('Employment', 'briefcase', 'Job opportunities, skill development, and employment schemes'),
  ('Housing', 'home', 'Housing schemes, construction permits, and shelter programs'),
  ('Food Security', 'utensils', 'Ration distribution, food programs, and nutrition schemes'),
  ('Digital Services', 'smartphone', 'Internet connectivity, digital literacy, and online services'),
  ('Women Safety', 'shield', 'Women security, safety measures, and support programs'),
  ('Senior Citizens', 'users', 'Elderly care, pension schemes, and senior citizen services'),
  ('Environment', 'leaf', 'Environmental protection, pollution control, and green initiatives'),
  ('Other', 'help-circle', 'Other requests not covered in specific categories')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read categories (public data)
CREATE POLICY "categories_select_all" ON public.categories FOR SELECT USING (true);
