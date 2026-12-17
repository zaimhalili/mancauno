import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveSupabaseConfig } from '../src/lib/supabaseConfig.js'

test('reads the Vite client configuration', () => {
  assert.deepEqual(resolveSupabaseConfig({
    VITE_SUPABASE_URL: 'https://project.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'public-client-key',
  }), {
    url: 'https://project.supabase.co',
    anonKey: 'public-client-key',
  })
})

test('supports the standard Supabase integration variable names', () => {
  assert.deepEqual(resolveSupabaseConfig({
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'public-client-key',
  }), {
    url: 'https://project.supabase.co',
    anonKey: 'public-client-key',
  })
})

test('supports public Supabase integration variables', () => {
  assert.deepEqual(resolveSupabaseConfig({
    NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'public-client-key',
  }), {
    url: 'https://project.supabase.co',
    anonKey: 'public-client-key',
  })
})

test('never treats a service-role key as a browser client key', () => {
  assert.deepEqual(resolveSupabaseConfig({
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'server-only-key',
  }), {
    url: 'https://project.supabase.co',
    anonKey: '',
  })
})
