create or replace function public.iscriviti_a_partita(
  p_id_post_partita bigint,
  p_commento text default null
)
returns bigint
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_partita public.post_partita%rowtype;
  v_max_giocatori integer;
  v_iscritti integer;
  v_id_iscrizione bigint;
  v_stato_iscrizione text;
begin
  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;

  select * into v_partita
  from public.post_partita
  where id_post_partita = p_id_post_partita
  for update;

  if not found then
    raise exception 'This match could not be found.';
  end if;
  if v_partita.stato <> 'aperto' then
    raise exception 'This match is no longer accepting registrations.';
  end if;

  select i.id_iscrizione, i.stato
  into v_id_iscrizione, v_stato_iscrizione
  from public.iscrizione i
  where i.id_post_partita = p_id_post_partita
    and i.codice_fiscale = v_codice_fiscale
  for update;

  if v_stato_iscrizione = 'confermata' then
    raise exception 'You are already signed up for this match.';
  end if;

  select g.max_giocatori into v_max_giocatori
  from public.gruppo g
  where g.id_gruppo = v_partita.id_gruppo
  for update;

  select count(*) into v_iscritti
  from public.iscrizione i
  where i.id_post_partita = p_id_post_partita
    and i.stato = 'confermata';

  if v_iscritti >= v_max_giocatori then
    raise exception 'This match is full.';
  end if;

  if v_id_iscrizione is null then
    insert into public.iscrizione (
      codice_fiscale, id_post_partita, id_gruppo, commento
    ) values (
      v_codice_fiscale, v_partita.id_post_partita, v_partita.id_gruppo,
      nullif(trim(p_commento), '')
    )
    returning id_iscrizione into v_id_iscrizione;
  else
    update public.iscrizione
    set stato = 'confermata',
        data = now(),
        commento = nullif(trim(p_commento), '')
    where id_iscrizione = v_id_iscrizione;
  end if;

  update public.post_partita
  set numero_mancanti = v_max_giocatori - v_iscritti - 1,
      stato = case when v_iscritti + 1 >= v_max_giocatori then 'completo' else 'aperto' end
  where id_post_partita = p_id_post_partita;

  return v_id_iscrizione;
end;
$$;

create or replace function public.annulla_iscrizione_partita(p_id_post_partita bigint)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_partita public.post_partita%rowtype;
  v_id_iscrizione bigint;
  v_stato_iscrizione text;
  v_max_giocatori integer;
  v_iscritti integer;
begin
  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;

  select * into v_partita
  from public.post_partita
  where id_post_partita = p_id_post_partita
  for update;

  if not found then
    raise exception 'This match could not be found.';
  end if;

  select i.id_iscrizione, i.stato
  into v_id_iscrizione, v_stato_iscrizione
  from public.iscrizione i
  where i.id_post_partita = p_id_post_partita
    and i.codice_fiscale = v_codice_fiscale
  for update;

  if v_id_iscrizione is null or v_stato_iscrizione <> 'confermata' then
    raise exception 'You are not signed up for this match.';
  end if;

  update public.iscrizione
  set stato = 'annullata'
  where id_iscrizione = v_id_iscrizione;

  if v_partita.stato <> 'annullato' then
    select g.max_giocatori into v_max_giocatori
    from public.gruppo g
    where g.id_gruppo = v_partita.id_gruppo
    for update;

    select count(*) into v_iscritti
    from public.iscrizione i
    where i.id_post_partita = p_id_post_partita
      and i.stato = 'confermata';

    update public.post_partita
    set numero_mancanti = greatest(v_max_giocatori - v_iscritti, 0),
        stato = 'aperto'
    where id_post_partita = p_id_post_partita;
  end if;
end;
$$;

create or replace function public.crea_chat(p_username text)
returns bigint
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_destinatario text;
  v_id_chat bigint;
begin
  if auth.uid() is null then
    raise exception 'Sign in to message match organizers.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  select u.codice_fiscale into v_destinatario
  from public.utente u
  where lower(u.username) = lower(trim(p_username));

  if v_codice_fiscale is null or v_destinatario is null then
    raise exception 'This player could not be found.';
  end if;
  if v_codice_fiscale = v_destinatario then
    raise exception 'You cannot message yourself.';
  end if;

  perform pg_advisory_xact_lock(
    hashtext(least(v_codice_fiscale, v_destinatario)),
    hashtext(greatest(v_codice_fiscale, v_destinatario))
  );

  select c.id_chat into v_id_chat
  from public.chat c
  where (select count(*) from public.partecipa p where p.id_chat = c.id_chat) = 2
    and exists (
      select 1 from public.partecipa p
      where p.id_chat = c.id_chat and p.codice_fiscale = v_codice_fiscale
    )
    and exists (
      select 1 from public.partecipa p
      where p.id_chat = c.id_chat and p.codice_fiscale = v_destinatario
    )
  order by c.data_creazione desc
  limit 1;

  if v_id_chat is not null then
    return v_id_chat;
  end if;

  insert into public.chat default values returning id_chat into v_id_chat;
  insert into public.partecipa (id_chat, codice_fiscale)
  values (v_id_chat, v_codice_fiscale), (v_id_chat, v_destinatario);
  return v_id_chat;
end;
$$;

create or replace function public.invia_messaggio(p_id_chat bigint, p_testo text)
returns bigint
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_id_messaggio bigint;
begin
  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null or not public.partecipa_alla_chat(p_id_chat) then
    raise exception 'You are not a participant in this conversation.';
  end if;
  if nullif(trim(p_testo), '') is null then
    raise exception 'Write a message before sending.';
  end if;
  if length(trim(p_testo)) > 2000 then
    raise exception 'Messages must be 2000 characters or fewer.';
  end if;

  insert into public.messaggio (testo, codice_fiscale, id_chat)
  values (trim(p_testo), v_codice_fiscale, p_id_chat)
  returning id_messaggio into v_id_messaggio;
  return v_id_messaggio;
end;
$$;

create or replace function public.lista_messaggi_chat(p_id_chat bigint)
returns table (
  id_messaggio bigint,
  testo text,
  data_ora timestamptz,
  mittente_username text,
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
  select m.id_messaggio, m.testo, m.data_ora, u.username,
         m.codice_fiscale = v_codice_fiscale
  from public.messaggio m
  join public.utente u on u.codice_fiscale = m.codice_fiscale
  where m.id_chat = p_id_chat
  order by m.data_ora, m.id_messaggio;
end;
$$;

revoke all on function public.annulla_iscrizione_partita(bigint)
  from public, anon, authenticated;
revoke all on function public.lista_messaggi_chat(bigint)
  from public, anon, authenticated;
grant execute on function public.annulla_iscrizione_partita(bigint) to authenticated;
grant execute on function public.lista_messaggi_chat(bigint) to authenticated;

notify pgrst, 'reload schema';
