alter table public.post_partita
  alter column descrizione drop not null;

alter table public.post_partita
  drop constraint if exists post_partita_descrizione_check;

alter table public.post_partita
  add constraint post_partita_descrizione_check
  check (descrizione is null or length(trim(descrizione)) > 0);

create or replace function public.crea_post_partita(
  p_titolo text,
  p_descrizione text,
  p_data_partita date,
  p_ora_partita time,
  p_eta_richiesta text,
  p_numero_mancanti integer,
  p_id_campo bigint,
  p_nome_sport text
)
returns bigint
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_id_gruppo bigint;
  v_id_post_partita bigint;
begin
  if auth.uid() is null then
    raise exception 'Sign in to publish a match.';
  end if;

  select u.codice_fiscale into v_codice_fiscale
  from public.utente u
  where lower(u.email) = lower(auth.jwt() ->> 'email');

  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;
  if nullif(trim(p_titolo), '') is null then
    raise exception 'Enter a match title.';
  end if;
  if p_numero_mancanti is null or p_numero_mancanti < 1 then
    raise exception 'The team must have at least one available place.';
  end if;
  if p_data_partita is null or p_data_partita < current_date then
    raise exception 'The match date must be today or later.';
  end if;
  if p_ora_partita is null then
    raise exception 'Choose a match time.';
  end if;
  if p_id_campo is null or not exists (
    select 1 from public.campo c
    where c.id_campo = p_id_campo and c.chiuso_o_aperto
  ) then
    raise exception 'Choose an available venue.';
  end if;
  if nullif(trim(p_nome_sport), '') is null or not exists (
    select 1 from public.sport s where s.nome_sport = p_nome_sport
  ) then
    raise exception 'Choose a valid sport.';
  end if;

  insert into public.gruppo (nome, max_giocatori)
  values (trim(p_titolo), p_numero_mancanti)
  returning id_gruppo into v_id_gruppo;

  insert into public.post_partita (
    titolo, descrizione, data_partita, ora_partita, eta_richiesta,
    numero_mancanti, codice_fiscale, id_campo, nome_sport, id_gruppo
  ) values (
    trim(p_titolo), nullif(trim(p_descrizione), ''), p_data_partita, p_ora_partita,
    nullif(trim(p_eta_richiesta), ''), p_numero_mancanti, v_codice_fiscale,
    p_id_campo, p_nome_sport, v_id_gruppo
  )
  returning id_post_partita into v_id_post_partita;

  return v_id_post_partita;
end;
$$;

create or replace function public.elimina_post_partita(p_id_post_partita bigint)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_autore text;
  v_stato text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to delete your match.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;

  select p.codice_fiscale, p.stato
  into v_autore, v_stato
  from public.post_partita p
  where p.id_post_partita = p_id_post_partita
  for update;

  if not found then
    raise exception 'This match could not be found.';
  end if;
  if v_autore <> v_codice_fiscale then
    raise exception 'You can only delete matches you created.';
  end if;
  if v_stato = 'annullato' then
    return;
  end if;

  update public.iscrizione
  set stato = 'annullata'
  where id_post_partita = p_id_post_partita
    and stato = 'confermata';

  update public.post_partita
  set stato = 'annullato',
      numero_mancanti = 0
  where id_post_partita = p_id_post_partita;
end;
$$;

revoke all on function public.elimina_post_partita(bigint)
  from public, anon, authenticated;
grant execute on function public.elimina_post_partita(bigint)
  to authenticated;

create or replace function public.mie_dettagli_iscrizioni()
returns table (
  id_post_partita bigint,
  reazione text,
  commento text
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
    raise exception 'Sign in to view your match registrations.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  return query
  select i.id_post_partita, i.reazione, i.commento
  from public.iscrizione i
  where i.codice_fiscale = v_codice_fiscale
    and i.stato = 'confermata';
end;
$$;

revoke all on function public.mie_dettagli_iscrizioni()
  from public, anon, authenticated;
grant execute on function public.mie_dettagli_iscrizioni()
  to authenticated;

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
) values (
  'venues', 'venues', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can upload venue photos" on storage.objects;
create policy "Users can upload venue photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'venues'
    and split_part(name, '/', 1) = auth.uid()::text
  );

notify pgrst, 'reload schema';
