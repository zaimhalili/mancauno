create or replace function public.profilo_social(p_username text default null)
returns table (
  username text,
  nome text,
  cognome text,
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

create or replace function public.cerca_utenti(p_query text)
returns table (
  username text,
  nome text,
  cognome text,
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

  v_query := trim(coalesce(p_query, ''));
  if length(v_query) < 2 then
    return;
  end if;
  v_codice_fiscale := public.codice_fiscale_corrente();

  return query
  select
    u.username,
    u.nome,
    u.cognome,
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
    )
  order by
    case when u.username ilike v_query || '%' then 0 else 1 end,
    lower(u.username)
  limit 25;
end;
$$;

create or replace function public.lista_followers(
  p_username text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (username text, nome text, cognome text, is_following boolean)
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

create or replace function public.lista_seguiti(
  p_username text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (username text, nome text, cognome text, is_following boolean)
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

create or replace function public.segui_utente(p_username text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_follower text;
  v_followed text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to follow players.';
  end if;

  v_follower := public.codice_fiscale_corrente();
  select u.codice_fiscale into v_followed
  from public.utente u
  where lower(u.username) = lower(trim(p_username));

  if v_follower is null or v_followed is null then
    raise exception 'Player not found.';
  end if;
  if v_follower = v_followed then
    raise exception 'You cannot follow yourself.';
  end if;

  insert into public.segue (codice_fiscale_seguace, codice_fiscale_seguito)
  values (v_follower, v_followed)
  on conflict do nothing;
end;
$$;

create or replace function public.non_seguire_utente(p_username text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
declare
  v_follower text;
  v_followed text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to unfollow players.';
  end if;

  v_follower := public.codice_fiscale_corrente();
  select u.codice_fiscale into v_followed
  from public.utente u
  where lower(u.username) = lower(trim(p_username));

  if v_follower is null or v_followed is null then
    raise exception 'Player not found.';
  end if;

  delete from public.segue
  where codice_fiscale_seguace = v_follower
    and codice_fiscale_seguito = v_followed;
end;
$$;

revoke all on function public.profilo_social(text) from public, anon, authenticated;
revoke all on function public.cerca_utenti(text) from public, anon, authenticated;
revoke all on function public.lista_followers(text, integer, integer) from public, anon, authenticated;
revoke all on function public.lista_seguiti(text, integer, integer) from public, anon, authenticated;
revoke all on function public.segui_utente(text) from public, anon, authenticated;
revoke all on function public.non_seguire_utente(text) from public, anon, authenticated;

grant execute on function public.profilo_social(text) to authenticated;
grant execute on function public.cerca_utenti(text) to authenticated;
grant execute on function public.lista_followers(text, integer, integer) to authenticated;
grant execute on function public.lista_seguiti(text, integer, integer) to authenticated;
grant execute on function public.segui_utente(text) to authenticated;
grant execute on function public.non_seguire_utente(text) to authenticated;
