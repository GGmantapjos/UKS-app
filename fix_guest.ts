import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function fixGuestUser() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing env vars');
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const email = 'tamu@smancmbbs.sch.id';
  const password = process.env.GUEST_PASSWORD || 'tamucmbbs123';

  console.log(`Checking user: ${email}...`);
  
  // 1. Get user
  const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
  if (usersError) {
    console.error('Error fetching users:', usersError);
    return;
  }

  let guestUser = usersData.users.find(u => u.email === email);

  if (!guestUser) {
    console.log('User not found. Creating...');
    const { data: createData, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Tamu CMBBS' }
    });
    if (createError) {
      console.error('Error creating user:', createError);
      return;
    }
    guestUser = createData.user;
    console.log('Created user:', guestUser.id);
  } else {
    console.log('User found:', guestUser.id);
    console.log('Resetting password to match env and confirming email...');
    
    const { error: updateError } = await supabase.auth.admin.updateUserById(guestUser.id, {
      password,
      email_confirm: true
    });
    
    if (updateError) {
      console.error('Error updating user:', updateError);
    } else {
      console.log('User updated successfully.');
    }
  }

  // 2. Ensure profile exists and role is tamu
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id: guestUser.id,
      full_name: 'Tamu CMBBS',
      role: 'tamu'
    });

  if (profileError) {
    console.error('Error updating profile:', profileError);
  } else {
    console.log('Profile updated to tamu successfully.');
  }

  console.log('All done! You should be able to login now.');
}

fixGuestUser();
