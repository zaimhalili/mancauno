import { supabase } from '../lib/supabaseClient'
import { getUserFacingError } from '../lib/userFacingError'

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

function getEnglishError(error, fallback, context) {
  const knownErrors = {
    'Devi accedere per aggiungere un campo.': 'Sign in to add a venue.',
    'Completa correttamente tutti i dati del campo.': 'Please complete all venue details.',
    'Non è stato possibile associare il quartiere al campo.': 'We could not match this neighborhood to the venue. Please check the neighborhood, postal code, and city.',
    'Non è stato trovato il tuo profilo.': 'Your profile could not be found.',
    'La squadra deve avere almeno un posto disponibile.': 'The team must have at least one available place.',
    'La data della partita deve essere futura.': 'The match date must be in the future.',
    'Seleziona un campo disponibile.': 'Choose an available venue.',
    'Seleziona uno sport valido.': 'Choose a valid sport.',
    'La partita non esiste.': 'This match could not be found.',
    'Questa partita non accetta più iscrizioni.': 'This match is no longer accepting registrations.',
    'Sei già iscritto a questa partita.': 'You have already joined this match.',
    'La squadra è al completo.': 'This team is full.',
    'This match could not be found.': 'This match could not be found.',
    'This match is no longer accepting registrations.': 'This match is no longer accepting registrations.',
    'You are already signed up for this match.': 'You are already signed up for this match.',
    'This match is full.': 'This match is full.',
    'You are not signed up for this match.': 'You are not signed up for this match.',
    'Join the match before adding a reaction.': 'Join the match before adding a reaction.',
    'Choose one of the available reactions.': 'Choose one of the available reactions.',
    'Sign in to view your match registrations.': 'Sign in to view your match registrations.',
    'Sign in to react to a match.': 'Sign in to react to a match.',
    'You can only delete matches you created.': 'You can only delete matches you created.',
    'Enter a match title.': 'Enter a match title.',
    'The team must have at least one available place.': 'The team must have at least one available place.',
    'The match date must be today or later.': 'The match date must be today or later.',
    'Choose a match time.': 'Choose a match time.',
    'Choose an available venue.': 'Choose an available venue.',
    'Choose a valid sport.': 'Choose a valid sport.',
    'Sign in to delete your match.': 'Sign in to delete your match.',
    'Sign in to view post comments.': 'Sign in to view comments.',
    'Sign in to comment on a match.': 'Sign in to comment on this match.',
    'Sign in to delete your comment.': 'Sign in to delete your comment.',
    'Sign in to view post reactions.': 'Sign in to view reactions.',
    'Write a comment before posting.': 'Write a comment before posting.',
    'Comments must be 1000 characters or fewer.': 'Comments must be 1000 characters or fewer.',
    'This match is no longer available for comments.': 'This match is no longer available for comments.',
    'This match is no longer available for reactions.': 'This match is no longer available for reactions.',
    'You can only delete your own comments.': 'You can only delete your own comments.',
  }
  return getUserFacingError(error, fallback, context, knownErrors)
}

export async function getMatches() {
  const { data, error } = await getClient()
    .from('partite_feed')
    .select(`
      id_post_partita, titolo, stato, ora_partita, data_partita,
      eta_richiesta, numero_mancanti, data_creato, descrizione,
      nome_sport, max_giocatori, nome_campo, immagine, tariffa_oraria,
      chiuso_o_aperto, nome_quartiere, citta, autore_nome, autore_cognome,
      autore_username
    `)
    .gte('data_partita', new Date().toISOString().slice(0, 10))
    .neq('stato', 'annullato')
    .order('data_partita', { ascending: true })
    .order('ora_partita', { ascending: true })

  if (error) {
    throw getEnglishError(error, 'We could not load matches. Please try again.', 'Failed to load match feed')
  }

  return data.map((match) => ({
    id: match.id_post_partita,
    author: match.autore_username ?? `${match.autore_nome} ${match.autore_cognome}`.trim(),
    authorUsername: match.autore_username,
    createdAt: match.data_creato,
    image: match.immagine || null,
    imageAlt: `${match.nome_campo} venue`,
    sport: ({
      Calcio: 'Football',
      Basket: 'Basketball',
      Pallavolo: 'Volleyball',
      Tennis: 'Tennis',
    })[match.nome_sport] ?? match.nome_sport,
    title: match.titolo,
    matchDate: match.data_partita,
    matchTime: match.ora_partita.slice(0, 5),
    status: match.stato === 'aperto' ? 'open' : match.stato === 'completo' ? 'full' : 'cancelled',
    playersNeeded: match.numero_mancanti,
    maxPlayers: match.max_giocatori,
    ageRange: match.eta_richiesta || 'All ages',
    hourlyRate: Number(match.tariffa_oraria),
    fieldStatus: match.chiuso_o_aperto ? 'open' : 'closed',
    description: match.descrizione,
    venue: match.nome_campo,
    area: [match.nome_quartiere, match.citta]
      .filter(Boolean)
      .join(', '),
  }))
}

export async function getSports() {
  const { data, error } = await getClient()
    .from('sport')
    .select('nome_sport')
    .order('nome_sport')

  if (error) throw getEnglishError(error, 'We could not load sports. Please try again.', 'Failed to load sports')
  return data.map(({ nome_sport: name }) => name)
}

export async function getFields() {
  const { data, error } = await getClient()
    .from('campo')
    .select(`
      id_campo, nome, immagine, tariffa_oraria, chiuso_o_aperto,
      zona:zona!campo_id_zona_fkey(nome_quartiere, cap, citta)
    `)
    .eq('chiuso_o_aperto', true)
    .order('nome')

  if (error) throw getEnglishError(error, 'We could not load venues. Please try again.', 'Failed to load venues')
  return data
}

export async function createField(values) {
  const { data, error } = await getClient().rpc('crea_campo', {
    p_nome: values.name,
    p_via: values.street,
    p_immagine: values.image || null,
    p_tariffa_oraria: Number(values.hourlyRate),
    p_nome_quartiere: values.neighborhood,
    p_cap: values.postalCode,
    p_citta: values.city,
  })

  if (error) throw getEnglishError(error, 'We could not add this venue. Please check the details and try again.', 'Failed to create venue')
  return data
}

export async function createMatch(values) {
  const { data, error } = await getClient().rpc('crea_post_partita', {
    p_titolo: values.title,
    p_descrizione: values.description || null,
    p_data_partita: values.date,
    p_ora_partita: values.time,
    p_eta_richiesta: values.ageRange,
    p_numero_mancanti: Number(values.maxPlayers),
    p_id_campo: Number(values.fieldId),
    p_nome_sport: values.sport,
  })

  if (error) throw getEnglishError(error, 'We could not publish this match. Please check the details and try again.', 'Failed to create match')
  return data
}

export async function getMyMatchIds() {
  const { data, error } = await getClient().rpc('mie_iscrizioni')
  if (error) throw getEnglishError(error, 'We could not load your match registrations. Please try again.', 'Failed to load registrations')
  return new Set(data.map(({ id_post_partita: id }) => String(id)))
}

export async function getMyMatchReactions() {
  const { data, error } = await getClient().rpc('mie_dettagli_iscrizioni')
  if (error) {
    throw getEnglishError(error, 'We could not load your match reactions. Please try again.', 'Failed to load match reactions')
  }
  return {
    reactions: new Map(data.map(({ id_post_partita: id, reazione: reaction }) => [String(id), reaction])),
    comments: new Map(data.map(({ id_post_partita: id, commento: comment }) => [String(id), comment])),
  }
}

export async function getPostReactionSummary() {
  const { data, error } = await getClient().rpc('riepilogo_reazioni_post')
  if (error) {
    throw getEnglishError(error, 'We could not load post reactions. Please try again.', 'Failed to load post reactions')
  }

  const summaries = new Map()
  for (const row of data) {
    const id = String(row.id_post_partita)
    if (!summaries.has(id)) {
      summaries.set(id, { selected: null, counts: new Map() })
    }

    const summary = summaries.get(id)
    summary.counts.set(row.reazione, Number(row.totale))
    if (row.is_mine) summary.selected = row.reazione
  }
  return summaries
}

export async function getPostComments(matchId) {
  const { data, error } = await getClient().rpc('lista_commenti_post', {
    p_id_post_partita: Number(matchId),
  })
  if (error) {
    throw getEnglishError(error, 'We could not load comments. Please try again.', 'Failed to load post comments')
  }

  return data.map(mapPostComment)
}

function mapPostComment(comment) {
  return {
    id: comment.id_commento,
    text: comment.tipo === 'reazione'
      ? `Reacted with ${comment.reazione}`
      : comment.contenuto,
    type: comment.tipo,
    reaction: comment.reazione,
    createdAt: comment.data_creato,
    username: comment.username,
    avatarUrl: comment.avatar_url,
    isMine: comment.is_mine,
  }
}

export async function addPostComment(matchId, text) {
  const { data, error } = await getClient().rpc('aggiungi_commento_post', {
    p_id_post_partita: Number(matchId),
    p_contenuto: text,
  })
  if (error) {
    throw getEnglishError(error, 'We could not post your comment. Please try again.', 'Failed to create post comment')
  }
  if (!data?.[0]) throw new Error('Your comment was saved but could not be displayed.')
  return mapPostComment(data[0])
}

export async function deletePostComment(commentId) {
  const { error } = await getClient().rpc('elimina_commento_post', {
    p_id_commento: Number(commentId),
  })
  if (error) {
    throw getEnglishError(error, 'We could not delete your comment. Please try again.', 'Failed to delete post comment')
  }
}

export async function setPostReaction(matchId, reaction) {
  const { error } = await getClient().rpc('imposta_reazione_post', {
    p_id_post_partita: Number(matchId),
    p_reazione: reaction,
  })
  if (error) {
    throw getEnglishError(error, 'We could not save your reaction. Please try again.', 'Failed to save post reaction')
  }
}

export async function setMatchReaction(matchId, reaction) {
  const { error } = await getClient().rpc('imposta_reazione_iscrizione', {
    p_id_post_partita: Number(matchId),
    p_reazione: reaction,
  })

  if (error) {
    throw getEnglishError(error, 'We could not save your reaction. Please try again.', 'Failed to save match reaction')
  }
}

export async function joinMatch(matchId, comment) {
  const { error } = await getClient().rpc('iscriviti_a_partita', {
    p_id_post_partita: Number(matchId),
    p_commento: comment || null,
  })

  if (error) throw getEnglishError(error, 'We could not join this match. Please try again.', 'Failed to join match')
}

export async function unsubscribeFromMatch(matchId) {
  const { error } = await getClient().rpc('annulla_iscrizione_partita', {
    p_id_post_partita: Number(matchId),
  })

  if (error) {
    throw getEnglishError(error, 'We could not leave this match. Please try again.', 'Failed to leave match')
  }
}

export async function deleteMatch(matchId) {
  const { error } = await getClient().rpc('elimina_post_partita', {
    p_id_post_partita: Number(matchId),
  })

  if (error) {
    throw getEnglishError(error, 'We could not delete this match. Please try again.', 'Failed to delete match')
  }
}
