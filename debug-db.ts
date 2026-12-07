import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local before running this script.'
  );
}

const client = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
  console.log('Checking tables...');

  const { data: profileData, error: profileError } = await client
    .from('profiles')
    .select('*')
    .limit(1);

  if (profileError) {
    console.error('Profiles Table Error:', profileError.message);
  } else {
    console.log('Profiles Table exists.');
  }

  const { data: studentData, error: studentError } = await client
    .from('students')
    .select('*')
    .limit(1);

  if (studentError) {
    console.error('Students Table Error:', studentError.message);
  } else {
    console.log('Students Table exists.');
  }
}

checkTables();
