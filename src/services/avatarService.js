import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

const avatarTypes = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const maxAvatarSize = 5 * 1024 * 1024

export async function uploadProfileAvatar(userId, file) {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!avatarTypes[file.type] || file.size > maxAvatarSize) {
    throw new Error('Choose a JPG, PNG, or WebP photo smaller than 5 MB.')
  }

  const path = `${userId}/profile.${avatarTypes[file.type]}`
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: true,
    })

  if (uploadError) {
    throw getUserFacingError(
      uploadError,
      'We could not upload your photo. Please try again.',
      'Failed to upload profile photo',
    )
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  const avatarUrl = `${data.publicUrl}?updated=${Date.now()}`
  const { error: profileError } = await supabase.rpc('aggiorna_avatar_profilo', {
    p_avatar_url: avatarUrl,
  })

  if (profileError) {
    throw getUserFacingError(
      profileError,
      'Your photo uploaded, but we could not update your profile. Please try again.',
      'Failed to save profile photo URL',
    )
  }

  return avatarUrl
}
