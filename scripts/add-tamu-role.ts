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

async function addTamuRole() {
  // Step 1: Add 'tamu' to user_role enum via raw SQL
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': supabaseKey!,
      'Authorization': `Bearer ${supabaseKey!}`,
    },
  });
  
  // Use the Supabase SQL endpoint directly
  const sqlRes = await fetch(`${supabaseUrl}/rest/v1/`, {
    method: 'GET',
    headers: {
      'apikey': supabaseKey!,
      'Authorization': `Bearer ${supabaseKey!}`,
    },
  });

  // Alternative approach: use pg_catalog to check enum values
  // Since we can't easily run DDL via REST API, let's try a workaround:
  // 1. Change the column type to text temporarily
  // 2. Or use the Supabase Management API

  // Actually, the simplest approach: use Supabase's built-in SQL execution
  // via the management API
  const projectRef = 'rwrhhauqkrshshyaflad';
  
  // Try direct SQL query execution via the supabase-js postgrest
  // We'll execute SQL using a custom function or direct approach
  
  console.log('Attempting to add tamu to user_role enum...');
  
  // Since we cannot run DDL via REST API directly, let's use a workaround:
  // We'll change the column to text type via the Supabase Dashboard SQL Editor
  // For now, let's create a workaround by using the profiles table directly
  
  // Actually, let's try the approach of fetching current enum values
  // and see if we can alter it via the Dashboard API
  
  // The most pragmatic approach: 
  // Since user needs to run SQL in Supabase Dashboard, let's output the SQL
  console.log('\n=== PERLU DIJALANKAN DI SUPABASE SQL EDITOR ===');
  console.log("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'tamu';");
  console.log('===============================================\n');
  
  // For now, try inserting with text cast
  const tamuUserId = '6805b9f1-ef96-4bf7-a354-2dcbefc819a3';
  
  // Try direct insert with role as text
  const { error } = await supabase
    .from('profiles')
    .upsert({ 
      id: tamuUserId, 
      full_name: 'Tamu', 
      role: 'tamu' as any 
    });

  if (error) {
    console.log('Profile insert still fails:', error.message);
    console.log('\nAnda perlu menjalankan SQL berikut di Supabase Dashboard > SQL Editor:');
    console.log("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'tamu';");
    console.log('\nSetelah itu, jalankan script ini lagi.');
  } else {
    console.log('Successfully created tamu profile!');
  }
}

addTamuRole();

