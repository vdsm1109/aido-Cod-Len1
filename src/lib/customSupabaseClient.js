import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rilkndpbbkofqyiwjrla.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpbGtuZHBiYmtvZnF5aXdqcmxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2NDYxNDUsImV4cCI6MjA4MzIyMjE0NX0.y5zfZT80Rk9d83IVHTUWpnFiSgI7oqN23uMTgyVkgRk';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
