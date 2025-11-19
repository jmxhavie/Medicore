
import { createClient } from '@supabase/supabase-js';

// NOTE: In a real deployment, these should be in .env files.
// You must replace these with your actual Supabase Project credentials
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://YOUR_PROJECT_ID.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
