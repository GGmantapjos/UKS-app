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

const supabase = createClient(supabaseUrl, supabaseKey);

async function forceConfirmAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local before running this script.');
  }

  console.log(`🔍 Searching for user: ${email}...`);

  const { data: userData, error: listError } = await supabase.auth.admin.listUsers();
  
  if (listError) {
    console.error('❌ Error listing users:', listError.message);
    return;
  }

  const existingUser = userData.users.find(u => u.email === email);

  if (!existingUser) {
    console.log(`   User ${email} not found. Creating anew...`);
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Admin UKS' }
    });
    if (error) {
      console.error('❌ Error creating user:', error.message);
      return;
    }
    console.log('✅ User created successfully.');
    await setupProfile(data.user!.id);
  } else {
    console.log(`✅ User found with ID: ${existingUser.id}. Force confirming and resetting password...`);
    const { error: updateError } = await supabase.auth.admin.updateUserById(existingUser.id, {
      password: password,
      email_confirm: true
    });
    if (updateError) {
      console.error('❌ Error updating user:', updateError.message);
    } else {
      console.log('✅ User updated (password reset & confirmed).');
    }
    await setupProfile(existingUser.id);
  }
}

async function setupProfile(id: string) {
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: id,
    full_name: 'Admin UKS',
    role: 'admin'
  });
  if (profileError) {
    console.error('❌ Error updating profile:', profileError.message);
  } else {
    console.log('✅ Profile ensured as admin.');
  }
}

forceConfirmAdmin().catch(console.error);
