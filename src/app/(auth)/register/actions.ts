'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function register(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: {
        full_name: formData.get('full_name') as string,
      }
    }
  }

  const { error } = await supabase.auth.signUp(data)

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
