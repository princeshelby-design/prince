// js/supabase.js
const SUPABASE_URL = "https://oaykuvgwevxvobcrjtvk.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9heWt1dmd3ZXZ4dm9iY3JqdHZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTY3MTEsImV4cCI6MjExMTg5MjcxMX0.9Zxs9OMZCLz4mCLAxEK_HJa9AdNyN9ZZllQcbTI1VXk";

// Initialize global database client
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);