const { createClient } = require('@supabase/supabase-js');
const supabase = createClient("https://rwrhhauqkrshshyaflad.supabase.co", "[REDACTED_SUPABASE_ANON_KEY]");

async function run() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: "tamu@sekolah.id",
    password: "[REDACTED_PASSWORD]"
  });
  console.log("Login tamu:", error ? error.message : "Success: " + data.user.id);
}
run();
