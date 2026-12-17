import { createClient } from '@supabase/supabase-js'
import { resolveSupabaseConfig } from './supabaseConfig'

const { url: supabaseUrl, anonKey: supabaseAnonKey } = resolveSupabaseConfig(import.meta.env)

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.error('[Mancauno] Supabase configuration is missing from this build.', {
    hasUrl: Boolean(supabaseUrl),
    hasPublicClientKey: Boolean(supabaseAnonKey),
  })
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
  