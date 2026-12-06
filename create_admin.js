const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = "https://rwrhhauqkrshshyaflad.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "[REDACTED_SUPABASE_SERVICE_ROLE_KEY]";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function createAdmin() {
  const { data, error } = await supabase.auth.admin.createUser({
    email: 'uks@smancmbbs.sch.id',
    password: '[REDACTED_ADMIN_PASSWORD]',
    email_confirm: true,
    user_metadata: {
      full_name: 'UKS',
      role: 'admin'
    }
  });

  if (error) {
    console.error("Error:", error.message);
  } else {
    console.log("Success! Admin user created:", data.user?.id);
    
    // Check if profile was created properly
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
        
    if (profileError) {
        console.error("Profile fetch error:", profileError);
    } else {
        console.log("Profile created with role:", profile.role);
    }
  }
}

createAdmin();
