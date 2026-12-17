create or replace function public.partita_feed_autore(p_id_post_partita bigint)
returns table (
  autore_nome text,
  autore_cognome text,
  autore_username text
)
language sql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
  select u.nome, u.cognome, u.username
  from public.post_partita p
  join public.utente u on u.codice_fiscale = p.codice_fiscale
  where p.id_post_partita = p_id_post_partita
    and auth.uid() is not null;
$$;

revoke all on function public.partita_feed_autore(bigint)
  from public, anon, authenticated;
grant execute on function public.partita_feed_autore(bigint) to authenticated;

create or replace view public.partite_feed
with (security_barrier = true, security_invoker = true)
as
select
  p.id_post_partita,
  p.titolo,
  p.stato,
  p.ora_partita,
  p.data_partita,
  p.eta_richiesta,
  p.numero_mancanti,
  p.data_creato,
  p.descrizione,
  s.nome_sport,
  g.max_giocatori,
  c.nome as nome_campo,
  c.immagine,
  c.tariffa_oraria,
  c.chiuso_o_aperto,
  z.nome_quartiere,
  z.citta,
  u.autore_nome,
  u.autore_cognome,
  u.autore_username
from public.post_partita p
join public.sport s on s.nome_sport = p.nome_sport
join public.gruppo g on g.id_gruppo = p.id_gruppo
join public.campo c on c.id_campo = p.id_campo
join public.zona z on z.nome_quartiere = c.nome_quartiere
left join lateral public.partita_feed_autore(p.id_post_partita) u on true;

revoke all on public.partite_feed from public, anon, authenticated;
grant select on public.partite_feed to authenticated;
