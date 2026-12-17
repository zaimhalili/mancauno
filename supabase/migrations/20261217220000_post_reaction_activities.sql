alter table public.commento_post
  alter column contenuto drop not null,
  add column tipo text not null default 'commento',
  add column reazione text,
  add constraint commento_post_payload_check check (
    (tipo = 'commento' and reazione is null
      and contenuto is not null
      and length(trim(contenuto)) between 1 and 1000)
    or (tipo = 'reazione' and contenuto is null
      and reazione is not null
      and reazione in ('👍', '🔥', '💪', '⚽', '🏀', '🎾', '🏐'))
  );

create unique index commento_post_reaction_unique_idx
  on public.commento_post (id_post_partita, codice_fiscale)
  where tipo = 'reazione';

insert into public.commento_post (
  id_post_partita, codice_fiscale, tipo, reazione, data_creato
)
select r.id_post_partita, r.codice_fiscale, 'reazione', r.reazione, r.data_creato
from public.reazione_post r
on conflict (id_post_partita, codice_fiscale) where tipo = 'reazione'
do nothing;

drop function public.lista_commenti_post(bigint);
drop function public.aggiungi_commento_post(bigint, text);

create function public.lista_commenti_post(p_id_post_partita bigint)
returns table (
  id_commento bigint,
  contenuto text,
  tipo text,
  reazione text,
  data_creato timestamptz,
  username text,
  avatar_url text,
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
    raise exception 'Sign in to view post comments.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;

  if not exists (
    select 1 from public.post_partita p
    where p.id_post_partita = p_id_post_partita
  ) then
    raise exception 'This match could not be found.';
  end if;

  return query
  select c.id_commento, c.contenuto, c.tipo, c.reazione, c.data_creato,
         u.username, u.avatar_url, c.codice_fiscale = v_codice_fiscale
  from public.commento_post c
  join public.utente u on u.codice_fiscale = c.codice_fiscale
  where c.id_post_partita = p_id_post_partita
  order by c.data_creato desc, c.id_commento desc
  limit 100;
end;
$$;

create function public.aggiungi_commento_post(
  p_id_post_partita bigint,
  p_contenuto text
)
returns table (
  id_commento bigint,
  contenuto text,
  tipo text,
  reazione text,
  data_creato timestamptz,
  username text,
  avatar_url text,
  is_mine boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_codice_fiscale text;
  v_id_commento bigint;
begin
  if auth.uid() is null then
    raise exception 'Sign in to comment on a match.';
  end if;

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;
  if nullif(trim(p_contenuto), '') is null then
    raise exception 'Write a comment before posting.';
  end if;
  if length(trim(p_contenuto)) > 1000 then
    raise exception 'Comments must be 1000 characters or fewer.';
  end if;
  if not exists (
    select 1 from public.post_partita p
    where p.id_post_partita = p_id_post_partita
      and p.stato <> 'annullato'
  ) then
    raise exception 'This match is no longer available for comments.';
  end if;

  insert into public.commento_post as new_comment (
    id_post_partita, codice_fiscale, contenuto
  ) values (
    p_id_post_partita, v_codice_fiscale, trim(p_contenuto)
  )
  returning new_comment.id_commento into v_id_commento;

  return query
  select c.id_commento, c.contenuto, c.tipo, c.reazione, c.data_creato,
         u.username, u.avatar_url, true
  from public.commento_post c
  join public.utente u on u.codice_fiscale = c.codice_fiscale
  where c.id_commento = v_id_commento;
end;
$$;

create or replace function public.elimina_commento_post(p_id_commento bigint)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to delete your comment.';
  end if;

  delete from public.commento_post c
  where c.id_commento = p_id_commento
    and c.tipo = 'commento'
    and c.codice_fiscale = public.codice_fiscale_corrente();

  if not found then
    raise exception 'You can only delete your own comments.';
  end if;
end;
$$;

create or replace function public.imposta_reazione_post(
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

  v_codice_fiscale := public.codice_fiscale_corrente();
  if v_codice_fiscale is null then
    raise exception 'Your profile could not be found.';
  end if;
  if p_reazione is not null
    and p_reazione not in ('👍', '🔥', '💪', '⚽', '🏀', '🎾', '🏐') then
    raise exception 'Choose one of the available reactions.';
  end if;
  if not exists (
    select 1 from public.post_partita p
    where p.id_post_partita = p_id_post_partita
      and p.stato <> 'annullato'
  ) then
    raise exception 'This match is no longer available for reactions.';
  end if;

  if p_reazione is null then
    delete from public.reazione_post r
    where r.id_post_partita = p_id_post_partita
      and r.codice_fiscale = v_codice_fiscale;
    delete from public.commento_post c
    where c.id_post_partita = p_id_post_partita
      and c.codice_fiscale = v_codice_fiscale
      and c.tipo = 'reazione';
  else
    insert into public.reazione_post (
      id_post_partita, codice_fiscale, reazione
    ) values (
      p_id_post_partita, v_codice_fiscale, p_reazione
    )
    on conflict (id_post_partita, codice_fiscale)
    do update set reazione = excluded.reazione, data_creato = now();

    insert into public.commento_post (
      id_post_partita, codice_fiscale, tipo, reazione
    ) values (
      p_id_post_partita, v_codice_fiscale, 'reazione', p_reazione
    )
    on conflict (id_post_partita, codice_fiscale) where tipo = 'reazione'
    do update set reazione = excluded.reazione, data_creato = now();
  end if;
end;
$$;

revoke all on function public.lista_commenti_post(bigint)
  from public, anon, authenticated;
revoke all on function public.aggiungi_commento_post(bigint, text)
  from public, anon, authenticated;
revoke all on function public.elimina_commento_post(bigint)
  from public, anon, authenticated;
revoke all on function public.imposta_reazione_post(bigint, text)
  from public, anon, authenticated;

grant execute on function public.lista_commenti_post(bigint)
  to authenticated;
grant execute on function public.aggiungi_commento_post(bigint, text)
  to authenticated;
grant execute on function public.elimina_commento_post(bigint)
  to authenticated;
grant execute on function public.imposta_reazione_post(bigint, text)
  to authenticated;

notify pgrst, 'reload schema';
