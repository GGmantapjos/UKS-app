require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const email = process.env.GUEST_EMAIL;
const password = process.env.GUEST_PASSWORD;

if (!url || !key || !email || !password) {
  console.error(
    'Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, GUEST_EMAIL and ' +
      'GUEST_PASSWORD in .env.local (never commit them).'
  );
  process.exit(1);
}

const supabase = createClient(url, key);

async function run() {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  console.log('Guest login:', error ? error.message : 'Success: ' + data.user.id);
}

run();
