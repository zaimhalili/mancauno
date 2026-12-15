import { supabase } from '../lib/supabaseClient'

function getClient() {
  if (!supabase) {
    throw new Error('Configura VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY per continuare.')
  }
  return supabase
}

export async function signIn(email, password) {
  const { data, error } = await getClient().auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUp({ email, password, profile }) {
  const { data, error } = await getClient().auth.signUp({
    email,
    password,
    options: { data: profile },
  })
  if (error) throw error
  return data
}

export async function sendPasswordReset(email) {
  const { error } = await getClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function updatePassword(password) {
  const { error } = await getClient().auth.updateUser({ password })
  if (error) throw error
}

export async function signOut() {
  const { error } = await getClient().auth.signOut()
  if (error) throw error
}
