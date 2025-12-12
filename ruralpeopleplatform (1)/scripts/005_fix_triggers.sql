-- Fix trigger creation with IF NOT EXISTS check
-- Drop existing trigger if it exists and recreate
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;

-- Create the trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create the trigger
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Also fix other triggers that might have the same issue
DROP TRIGGER IF EXISTS update_requests_updated_at ON requests;
CREATE TRIGGER update_requests_updated_at
    BEFORE UPDATE ON requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_request_comments_updated_at ON request_comments;
CREATE TRIGGER update_request_comments_updated_at
    BEFORE UPDATE ON request_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
