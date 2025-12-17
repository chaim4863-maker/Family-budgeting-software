import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://uzwwwevasibnlmbnpwks.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6d3d3ZXZhc2libmxtYm5wd2tzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5MDc2NDUsImV4cCI6MjA4MTQ4MzY0NX0.NjCqBYpEu3rMBvQBqqamFf3GaN2zmZvZmz7axNZfjDU';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);
