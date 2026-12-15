import { supabase } from '../lib/supabaseClient'

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

export async function getSocialProfile(username = null) {
  const { data, error } = await getClient().rpc('profilo_social', {
    p_username: username,
  })

  if (error) throw error
  return data[0] ?? null
}

export async function searchPlayers(query) {
  const { data, error } = await getClient().rpc('cerca_utenti', {
    p_query: query,
  })

  if (error) throw error
  return data
}

export async function getFollowers(username = null) {
  const { data, error } = await getClient().rpc('lista_followers', {
    p_username: username,
    p_limit: 100,
    p_offset: 0,
  })

  if (error) throw error
  return data
}

export async function getFollowing(username = null) {
  const { data, error } = await getClient().rpc('lista_seguiti', {
    p_username: username,
    p_limit: 100,
    p_offset: 0,
  })

  if (error) throw error
  return data
}

export async function followPlayer(username) {
  const { error } = await getClient().rpc('segui_utente', {
    p_username: username,
  })

  if (error) throw error
}

export async function unfollowPlayer(username) {
  const { error } = await getClient().rpc('non_seguire_utente', {
    p_username: username,
  })

  if (error) throw error
}
