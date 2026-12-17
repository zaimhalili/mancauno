alter table public.utente
  add column avatar_url text
  check (avatar_url is null or avatar_url ~ '^https?://');

comment on column public.utente.avatar_url is
  'Public URL for the user profile photo stored in Supabase Storage.';

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
) values (
  'avatars', 'avatars', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read their own profile photos" on storage.objects;
create policy "Users can read their own profile photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "Users can upload their own profile photos" on storage.objects;
create policy "Users can upload their own profile photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "Users can update their own profile photos" on storage.objects;
create policy "Users can update their own profile photos"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create or replace function public.aggiorna_avatar_profilo(p_avatar_url text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to update your profile photo.';
  end if;
  if p_avatar_url is null or p_avatar_url !~ '^https?://' then
    raise exception 'Choose a valid profile photo.';
  end if;

  update public.utente
  set avatar_url = p_avatar_url
  where lower(email) = lower(auth.jwt() ->> 'email');

  if not found then
    raise exception 'Your profile could not be found.';
  end if;
end;
$$;

drop function if exists public.profilo_social_con_avatar(text);
create function public.profilo_social_con_avatar(p_username text default null)
returns table (
  username text,
  nome text,
  cognome text,
  avatar_url text,
  livello_gioco text,
  followers_count bigint,
  following_count bigint,
  is_following boolean,
  is_self boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view profiles.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();

  return query
  select
    u.username,
    u.nome,
    u.cognome,
    u.avatar_url,
    u.livello_gioco,
    (select count(*) from public.segue f
      where f.codice_fiscale_seguito = u.codice_fiscale),
    (select count(*) from public.segue f
      where f.codice_fiscale_seguace = u.codice_fiscale),
    exists (
      select 1 from public.segue f
      where f.codice_fiscale_seguace = v_codice_fiscale
        and f.codice_fiscale_seguito = u.codice_fiscale
    ),
    u.codice_fiscale = v_codice_fiscale
  from public.utente u
  where (
    (nullif(trim(p_username), '') is null
      and lower(u.email) = lower(auth.jwt() ->> 'email'))
    or lower(u.username) = lower(trim(p_username))
  )
  limit 1;
end;
$$;

drop function if exists public.cerca_utenti_intelligente(text);
create function public.cerca_utenti_intelligente(p_query text)
returns table (
  username text,
  nome text,
  cognome text,
  avatar_url text,
  followers_count bigint,
  is_following boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_query text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to search for players.';
  end if;

  v_query := regexp_replace(trim(regexp_replace(coalesce(p_query, ''), '\s+', ' ', 'g')), '^@', '');
  if length(v_query) < 2 then
    return;
  end if;
  v_codice_fiscale := public.codice_fiscale_corrente();

  return query
  select
    u.username,
    u.nome,
    u.cognome,
    u.avatar_url,
    (select count(*) from public.segue f
      where f.codice_fiscale_seguito = u.codice_fiscale),
    exists (
      select 1 from public.segue f
      where f.codice_fiscale_seguace = v_codice_fiscale
        and f.codice_fiscale_seguito = u.codice_fiscale
    )
  from public.utente u
  where u.codice_fiscale <> v_codice_fiscale
    and (
      u.username ilike '%' || v_query || '%'
      or u.nome ilike '%' || v_query || '%'
      or u.cognome ilike '%' || v_query || '%'
      or concat_ws(' ', u.nome, u.cognome) ilike '%' || v_query || '%'
      or concat_ws(' ', u.cognome, u.nome) ilike '%' || v_query || '%'
    )
  order by
    case
      when lower(u.username) = lower(v_query) then 0
      when u.username ilike v_query || '%' then 1
      when u.nome ilike v_query || '%' then 2
      when u.cognome ilike v_query || '%' then 3
      else 4
    end,
    lower(u.username)
  limit 25;
end;
$$;

drop function if exists public.lista_followers_con_avatar(text, integer, integer);
create function public.lista_followers_con_avatar(
  p_username text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (
  username text,
  nome text,
  cognome text,
  avatar_url text,
  is_following boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_target text;
  v_viewer text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view followers.';
  end if;

  if nullif(trim(p_username), '') is null then
    select u.username into v_target
    from public.utente u
    where lower(u.email) = lower(auth.jwt() ->> 'email');
  else
    v_target := trim(p_username);
  end if;
  v_viewer := public.codice_fiscale_corrente();

  return query
  select
    u.username,
    u.nome,
    u.cognome,
    u.avatar_url,
    exists (
      select 1 from public.segue viewer_follow
      where viewer_follow.codice_fiscale_seguace = v_viewer
        and viewer_follow.codice_fiscale_seguito = u.codice_fiscale
    )
  from public.segue f
  join public.utente target on target.codice_fiscale = f.codice_fiscale_seguito
  join public.utente u on u.codice_fiscale = f.codice_fiscale_seguace
  where lower(target.username) = lower(v_target)
  order by lower(u.username)
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

drop function if exists public.lista_seguiti_con_avatar(text, integer, integer);
create function public.lista_seguiti_con_avatar(
  p_username text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (
  username text,
  nome text,
  cognome text,
  avatar_url text,
  is_following boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_target text;
  v_viewer text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view following.';
  end if;

  if nullif(trim(p_username), '') is null then
    select u.username into v_target
    from public.utente u
    where lower(u.email) = lower(auth.jwt() ->> 'email');
  else
    v_target := trim(p_username);
  end if;
  v_viewer := public.codice_fiscale_corrente();

  return query
  select
    u.username,
    u.nome,
    u.cognome,
    u.avatar_url,
    exists (
      select 1 from public.segue viewer_follow
      where viewer_follow.codice_fiscale_seguace = v_viewer
        and viewer_follow.codice_fiscale_seguito = u.codice_fiscale
    )
  from public.segue f
  join public.utente target on target.codice_fiscale = f.codice_fiscale_seguace
  join public.utente u on u.codice_fiscale = f.codice_fiscale_seguito
  where lower(target.username) = lower(v_target)
  order by lower(u.username)
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create or replace function public.lista_chats_corrente()
returns table (
  id_chat bigint,
  username text,
  nome text,
  cognome text,
  avatar_url text,
  ultimo_messaggio text,
  ultima_attivita timestamptz
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view your conversations.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;

  return query
  select
    c.id_chat,
    peer.username,
    peer.nome,
    peer.cognome,
    peer.avatar_url,
    latest.testo,
    coalesce(latest.data_ora, c.data_creazione)
  from public.chat c
  join public.partecipa own_participant
    on own_participant.id_chat = c.id_chat
   and own_participant.codice_fiscale = v_codice_fiscale
  join public.partecipa other_participant
    on other_participant.id_chat = c.id_chat
   and other_participant.codice_fiscale <> v_codice_fiscale
  join public.utente peer
    on peer.codice_fiscale = other_participant.codice_fiscale
  left join lateral (
    select m.testo, m.data_ora
    from public.messaggio m
    where m.id_chat = c.id_chat
    order by m.data_ora desc, m.id_messaggio desc
    limit 1
  ) latest on true
  where (select count(*) from public.partecipa p where p.id_chat = c.id_chat) = 2
  order by coalesce(latest.data_ora, c.data_creazione) desc, c.id_chat desc;
end;
$$;

create or replace function public.lista_messaggi_chat_con_avatar(p_id_chat bigint)
returns table (
  id_messaggio bigint,
  testo text,
  data_ora timestamptz,
  mittente_username text,
  mittente_avatar_url text,
  is_mine boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view this conversation.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null or not public.partecipa_alla_chat(p_id_chat) then
    raise exception 'You are not a participant in this conversation.';
  end if;

  return query
  select
    m.id_messaggio,
    m.testo,
    m.data_ora,
    u.username,
    u.avatar_url,
    m.codice_fiscale = v_codice_fiscale
  from public.messaggio m
  join public.utente u on u.codice_fiscale = m.codice_fiscale
  where m.id_chat = p_id_chat
  order by m.data_ora, m.id_messaggio;
end;
$$;

create or replace function public.mie_reazioni_iscrizioni()
returns table (id_post_partita bigint, reazione text)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to view your match registrations.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  return query
  select i.id_post_partita, i.reazione
  from public.iscrizione i
  where i.codice_fiscale = v_codice_fiscale
    and i.stato = 'confermata';
end;
$$;

create or replace function public.imposta_reazione_iscrizione(
  p_id_post_partita bigint,
  p_reazione text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to react to a match.';
  end if;
  if p_reazione is not null
    and p_reazione not in ('👍', '🔥', '💪', '⚽', '🏀', '🎾', '🏐') then
    raise exception 'Choose one of the available reactions.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  update public.iscrizione
  set reazione = p_reazione
  where id_post_partita = p_id_post_partita
    and codice_fiscale = v_codice_fiscale
    and stato = 'confermata';

  if not found then
    raise exception 'Join the match before adding a reaction.';
  end if;
end;
$$;

revoke all on function public.aggiorna_avatar_profilo(text)
  from public, anon, authenticated;
revoke all on function public.profilo_social_con_avatar(text)
  from public, anon, authenticated;
revoke all on function public.cerca_utenti_intelligente(text)
  from public, anon, authenticated;
revoke all on function public.lista_followers_con_avatar(text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.lista_seguiti_con_avatar(text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.lista_chats_corrente()
  from public, anon, authenticated;
revoke all on function public.lista_messaggi_chat_con_avatar(bigint)
  from public, anon, authenticated;
revoke all on function public.mie_reazioni_iscrizioni()
  from public, anon, authenticated;
revoke all on function public.imposta_reazione_iscrizione(bigint, text)
  from public, anon, authenticated;

grant execute on function public.aggiorna_avatar_profilo(text) to authenticated;
grant execute on function public.profilo_social_con_avatar(text) to authenticated;
grant execute on function public.cerca_utenti_intelligente(text) to authenticated;
grant execute on function public.lista_followers_con_avatar(text, integer, integer) to authenticated;
grant execute on function public.lista_seguiti_con_avatar(text, integer, integer) to authenticated;
grant execute on function public.lista_chats_corrente() to authenticated;
grant execute on function public.lista_messaggi_chat_con_avatar(bigint) to authenticated;
grant execute on function public.mie_reazioni_iscrizioni() to authenticated;
grant execute on function public.imposta_reazione_iscrizione(bigint, text) to authenticated;

notify pgrst, 'reload schema';
