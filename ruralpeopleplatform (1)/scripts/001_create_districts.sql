-- Create districts table for Tamil Nadu
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert Tamil Nadu districts
INSERT INTO public.districts (name, code) VALUES
  ('Chennai', 'CHN'),
  ('Coimbatore', 'CBE'),
  ('Madurai', 'MDU'),
  ('Tiruchirappalli', 'TRC'),
  ('Salem', 'SLM'),
  ('Tirunelveli', 'TVL'),
  ('Vellore', 'VLR'),
  ('Erode', 'ERD'),
  ('Thoothukudi', 'TDK'),
  ('Dindigul', 'DGL'),
  ('Thanjavur', 'TJV'),
  ('Kanchipuram', 'KCP'),
  ('Cuddalore', 'CDL'),
  ('Villupuram', 'VPM'),
  ('Sivaganga', 'SVG'),
  ('Virudhunagar', 'VDN'),
  ('Karur', 'KRR'),
  ('Namakkal', 'NMK'),
  ('Dharmapuri', 'DHP'),
  ('Krishnagiri', 'KGI'),
  ('Ramanathapuram', 'RMD'),
  ('Pudukkottai', 'PDK'),
  ('Theni', 'TNI'),
  ('Kanyakumari', 'KNK'),
  ('Nilgiris', 'NLG'),
  ('Perambalur', 'PBL'),
  ('Ariyalur', 'ARL'),
  ('Tiruvarur', 'TVR'),
  ('Nagapattinam', 'NGP'),
  ('Tiruppur', 'TPR'),
  ('Tiruvallur', 'TVL2'),
  ('Tiruvannamalai', 'TVM'),
  ('Kallakurichi', 'KLK'),
  ('Ranipet', 'RNP'),
  ('Tenkasi', 'TKS'),
  ('Tirupathur', 'TPT'),
  ('Mayiladuthurai', 'MLD'),
  ('Chengalpattu', 'CGP')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read districts (public data)
CREATE POLICY "districts_select_all" ON public.districts FOR SELECT USING (true);
