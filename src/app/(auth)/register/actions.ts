'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function register(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const full_name = formData.get('full_name') as string;
  const registerCode = formData.get('register_code') as string;

  // Optional: restrict registration to specific email domain
  const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;
  if (allowedDomain && !email.toLowerCase().endsWith(`@${allowedDomain.toLowerCase()}`)) {
    return { error: `Pendaftaran hanya untuk email domain @${allowedDomain}.` };
  }

  // Optional: require a registration secret code
  const registerSecret = process.env.REGISTER_SECRET;
  if (registerSecret && registerCode !== registerSecret) {
    return { error: 'Kode pendaftaran tidak valid. Hubungi administrator.' };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name }
    }
  });

  if (error) {
    console.error("Registration Error Details:", error);
    if (error.message.includes("Signups not allowed")) {
      return { error: "Pendaftaran dinonaktifkan di dashboard Supabase. Silakan aktifkan di: Authentication > Settings > User Sign Up > Allow new users to sign up." }
    }
    return { error: error.message }
  }

  // Usually requires email confirmation but let's assume auto confirmation or just redirect to login
  redirect('/login?registered=true')
}
