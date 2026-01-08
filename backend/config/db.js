require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Supabase URL or Key missing in environment variables.');
    // We don't exit here to allow server to start, but API calls will fail.
}

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
