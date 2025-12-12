-- Profiles policies
CREATE POLICY "profiles_select_own_or_authority" ON profiles
  FOR SELECT USING (
    auth.uid() = id OR 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
  );

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Requests policies
CREATE POLICY "requests_select_own_or_authority" ON requests
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
  );

CREATE POLICY "requests_insert_own" ON requests
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "requests_update_own_or_assigned" ON requests
  FOR UPDATE USING (
    user_id = auth.uid() OR 
    assigned_to = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
  );

-- Request updates policies
CREATE POLICY "request_updates_select_related" ON request_updates
  FOR SELECT USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM requests r 
      WHERE r.id = request_id AND (
        r.user_id = auth.uid() OR 
        r.assigned_to = auth.uid() OR
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
      )
    )
  );

CREATE POLICY "request_updates_insert_related" ON request_updates
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM requests r 
      WHERE r.id = request_id AND (
        r.user_id = auth.uid() OR 
        r.assigned_to = auth.uid() OR
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
      )
    )
  );

-- Districts and categories are read-only for all authenticated users
CREATE POLICY "districts_select_all" ON districts
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "categories_select_all" ON categories
  FOR SELECT USING (auth.uid() IS NOT NULL);
