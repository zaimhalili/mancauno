import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

const imageTypes = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const maxImageSize = 5 * 1024 * 1024

function getImageExtension(file) {
  if (!file || !imageTypes[file.type] || file.size > maxImageSize) {
    throw new Error('Choose a JPG, PNG, or WebP image smaller than 5 MB.')
  }
  return imageTypes[file.type]
}

async function uploadPublicImage(bucket, path, file, upsert, context, fallback) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert,
    })

  if (uploadError) {
    throw getUserFacingError(
      uploadError,
      fallback,
      context,
    )
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

export async function uploadProfileAvatar(userId, file) {
  const extension = getImageExtension(file)
  const path = `${userId}/profile.${extension}`
  const imageUrl = await uploadPublicImage(
    'avatars',
    path,
    file,
    true,
    'Failed to upload profile photo',
    'We could not upload your photo. Please try again.',
  )
  const avatarUrl = `${imageUrl}?updated=${Date.now()}`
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

export async function uploadVenueImage(userId, file) {
  if (!userId) throw new Error('Sign in to add a venue.')
  const extension = getImageExtension(file)
  const path = `${userId}/${crypto.randomUUID()}.${extension}`
  return uploadPublicImage(
    'venues',
    path,
    file,
    false,
    'Failed to upload venue photo',
    'We could not upload this venue photo. Please try again.',
  )
}
