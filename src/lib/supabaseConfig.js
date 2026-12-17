export function resolveSupabaseConfig(environment) {
  return {
    url: environment.VITE_SUPABASE_URL
      || environment.NEXT_PUBLIC_SUPABASE_URL
      || environment.SUPABASE_URL
      || '',
    anonKey: environment.VITE_SUPABASE_ANON_KEY
      || environment.VITE_SUPABASE_PUBLISHABLE_KEY
      || environment.NEXT_PUBLIC_SUPABASE_ANON_KEY
      || environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      || environment.SUPABASE_ANON_KEY
      || environment.SUPABASE_PUBLISHABLE_KEY
      || '',
  }
}
