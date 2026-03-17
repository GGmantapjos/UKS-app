import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rwrhhauqkrshshyaflad.supabase.co';
const supabaseKey = '[REDACTED_SUPABASE_ANON_KEY]';

const client = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
  console.log("Checking tables...");
  
  const { data: profileData, error: profileError } = await client
    .from('profiles')
    .select('*')
    .limit(1);
    
  if (profileError) {
    console.error("Profiles Table Error:", profileError.message);
  } else {
    console.log("Profiles Table exists.");
  }

  const { data: studentData, error: studentError } = await client
    .from('students')
    .select('*')
    .limit(1);

  if (studentError) {
    console.error("Students Table Error:", studentError.message);
  } else {
    console.log("Students Table exists.");
  }
}

checkTables();
