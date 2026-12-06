'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function login(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  // Let middleware determine the final landing page after login
  redirect('/')
}



export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function loginAsGuest() {
  const email = process.env.GUEST_EMAIL
  const password = process.env.GUEST_PASSWORD

  if (!email || !password) {
    return { error: 'Mode tamu tidak tersedia. Hubungi administrator.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: 'Gagal masuk sebagai tamu: ' + error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}
