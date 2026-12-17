import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

const knownSocialErrors = {
  'Sign in to view profiles.': 'Sign in to view profiles.',
  'Sign in to search for players.': 'Sign in to search for players.',
  'Sign in to view followers.': 'Sign in to view followers.',
  'Sign in to view following.': 'Sign in to view following.',
  'Sign in to follow players.': 'Sign in to follow players.',
  'Sign in to unfollow players.': 'Sign in to unfollow players.',
  'Player not found.': 'This player could not be found.',
  'You cannot follow yourself.': 'You cannot follow yourself.',
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

export async function getSocialProfile(username = null) {
  const { data, error } = await getClient().rpc('profilo_social_con_avatar', {
    p_username: username,
  })

  if (error) throw getUserFacingError(error, 'We could not load this profile. Please try again.', 'Failed to load profile', knownSocialErrors)
  return data?.[0] ?? null
}

export async function searchPlayers(query) {
  const { data, error } = await getClient().rpc('cerca_utenti_intelligente', {
    p_query: query,
  })

  if (error) throw getUserFacingError(error, 'We could not search for players. Please try again.', 'Failed to search players', knownSocialErrors)
  return data
}

export async function getFollowers(username = null) {
  const { data, error } = await getClient().rpc('lista_followers_con_avatar', {
    p_username: username,
    p_limit: 100,
    p_offset: 0,
  })

  if (error) throw getUserFacingError(error, 'We could not load followers. Please try again.', 'Failed to load followers', knownSocialErrors)
  return data
}

export async function getFollowing(username = null) {
  const { data, error } = await getClient().rpc('lista_seguiti_con_avatar', {
    p_username: username,
    p_limit: 100,
    p_offset: 0,
  })

  if (error) throw getUserFacingError(error, 'We could not load following. Please try again.', 'Failed to load following', knownSocialErrors)
  return data
}

export async function followPlayer(username) {
  const { error } = await getClient().rpc('segui_utente', {
    p_username: username,
  })

  if (error) throw getUserFacingError(error, 'We could not follow this player. Please try again.', 'Failed to follow player', knownSocialErrors)
}

export async function unfollowPlayer(username) {
  const { error } = await getClient().rpc('non_seguire_utente', {
    p_username: username,
  })

  if (error) throw getUserFacingError(error, 'We could not unfollow this player. Please try again.', 'Failed to unfollow player', knownSocialErrors)
}
