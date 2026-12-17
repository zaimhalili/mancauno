import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please contact the site administrator.')
  }
  return supabase
}

function getFriendlyAuthError(error, fallback) {
  const messageByCode = {
    invalid_credentials: 'Email or password is incorrect.',
    email_exists: 'An account already uses this email address.',
    user_already_exists: 'An account already uses this email address.',
    weak_password: 'Choose a stronger password and try again.',
  }

  if (error.code === '23505' && error.message?.includes('utente_username_case_insensitive_unique')) {
    return new Error('That username is already taken. Choose another one.')
  }

  return getUserFacingError(error, fallback, 'Supabase authentication request failed', messageByCode)
}

export async function signIn(email, password) {
  const { data, error } = await getClient().auth.signInWithPassword({ email, password })
  if (error) throw getFriendlyAuthError(error, 'We could not sign you in. Please try again.')
  return data
}

export async function signUp({ email, password, profile }) {
  const { data, error } = await getClient().auth.signUp({
    email,
    password,
    options: { data: profile },
  })
  if (error) throw getFriendlyAuthError(error, 'We could not create your account. Check your details and try again.')
  return data
}

export async function sendPasswordReset(email) {
  const { error } = await getClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}reset-password`,
  })
  if (error) throw getFriendlyAuthError(error, 'We could not send the password reset link. Please try again.')
}

export async function updatePassword(password) {
  const { error } = await getClient().auth.updateUser({ password })
  if (error) throw getFriendlyAuthError(error, 'We could not update your password. Please try again.')
}

export async function signOut() {
  const { error } = await getClient().auth.signOut()
  if (error) throw getFriendlyAuthError(error, 'We could not sign you out. Please try again.')
}
