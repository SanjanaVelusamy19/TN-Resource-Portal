-- Create request_updates table for tracking status changes and communications
CREATE TABLE IF NOT EXISTS public.request_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  update_type TEXT NOT NULL CHECK (update_type IN ('status_change', 'comment', 'assignment', 'completion')),
  old_status TEXT,
  new_status TEXT,
  message TEXT,
  images TEXT[], -- Array of image URLs for updates
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_request_updates_request_id ON public.request_updates(request_id);
CREATE INDEX IF NOT EXISTS idx_request_updates_created_at ON public.request_updates(created_at DESC);

-- Enable RLS
ALTER TABLE public.request_updates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for request_updates
-- Users can view updates for requests they own or are assigned to
CREATE POLICY "request_updates_select_involved" ON public.request_updates 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.requests r 
      WHERE r.id = request_id 
      AND (r.user_id = auth.uid() OR r.assigned_to = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('authority', 'admin')
    )
  );

-- Users can insert updates for requests they're involved with
CREATE POLICY "request_updates_insert_involved" ON public.request_updates 
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND (
      EXISTS (
        SELECT 1 FROM public.requests r 
        WHERE r.id = request_id 
        AND (r.user_id = auth.uid() OR r.assigned_to = auth.uid())
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('authority', 'admin')
      )
    )
  );
