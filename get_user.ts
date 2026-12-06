import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://rwrhhauqkrshshyaflad.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "[REDACTED_SUPABASE_SERVICE_ROLE_KEY]";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function checkUser() {
  const users = await supabase.auth.admin.listUsers();
  const user = users.data.users.find(u => u.email === 'uks@smancmbbs.sch.id');
  console.log("Auth user metadata:", user?.user_metadata);

  if (user) {
     const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
     console.log("Profile data:", data, error);
  }
}

checkUser();
