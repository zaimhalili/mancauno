import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

const knownChatErrors = {
  'Sign in to message match organizers.': 'Sign in to message match organizers.',
  'This player could not be found.': 'This organizer could not be found.',
  'You cannot message yourself.': 'You cannot message yourself.',
  'Sign in to view this conversation.': 'Sign in to view this conversation.',
  'You are not a participant in this conversation.': 'You do not have access to this conversation.',
  'Write a message before sending.': 'Write a message before sending.',
  'Messages must be 2000 characters or fewer.': 'Messages must be 2000 characters or fewer.',
}

function getClient() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

function getChatError(error, fallback, context) {
  return getUserFacingError(error, fallback, context, knownChatErrors)
}

export async function getOrCreateOrganizerChat(username) {
  const { data, error } = await getClient().rpc('crea_chat', {
    p_username: username,
  })

  if (error) {
    throw getChatError(error, 'We could not open this conversation. Please try again.', 'Failed to open organizer chat')
  }
  return data
}

export async function getChatMessages(chatId) {
  const { data, error } = await getClient().rpc('lista_messaggi_chat', {
    p_id_chat: Number(chatId),
  })

  if (error) {
    throw getChatError(error, 'We could not load this conversation. Please try again.', 'Failed to load chat messages')
  }
  return data.map((message) => ({
    id: message.id_messaggio,
    text: message.testo,
    sentAt: message.data_ora,
    sender: message.mittente_username,
    isMine: message.is_mine,
  }))
}

export async function sendChatMessage(chatId, text) {
  const { error } = await getClient().rpc('invia_messaggio', {
    p_id_chat: Number(chatId),
    p_testo: text,
  })

  if (error) {
    throw getChatError(error, 'We could not send your message. Please try again.', 'Failed to send chat message')
  }
}