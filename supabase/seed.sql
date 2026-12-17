begin;

do $$
begin
  if current_user <> 'postgres' then
    raise exception 'Run this development seed from Supabase SQL Editor as postgres. Browser roles cannot write match records directly.';
  end if;
end;
$$;

insert into public.utente (
  codice_fiscale, nome, cognome, email, username, data_nascita,
  sesso, paese_nascita, comune_nascita, provincia_nascita, livello_gioco
) values
  ('BNCLCU95C10F205G', 'Luca', 'Bianchi', 'luca.bianchi@example.test', 'luca.demo', '1995-03-10', 'M', 'IT', 'Milano', 'MI', 'intermediate'),
  ('CNTSRA98H62L219X', 'Sara', 'Conti', 'sara.conti@example.test', 'sara.demo', '1998-06-22', 'F', 'IT', 'Torino', 'TO', 'beginner'),
  ('GRCLNE92S45H501O', 'Elena', 'Greco', 'elena.greco@example.test', 'elena.demo', '1992-11-05', 'F', 'IT', 'Roma', 'RM', 'advanced')
on conflict (codice_fiscale) do update set
  nome = excluded.nome,
  cognome = excluded.cognome,
  email = excluded.email,
  username = excluded.username,
  data_nascita = excluded.data_nascita,
  sesso = excluded.sesso,
  paese_nascita = excluded.paese_nascita,
  comune_nascita = excluded.comune_nascita,
  provincia_nascita = excluded.provincia_nascita,
  livello_gioco = excluded.livello_gioco;

insert into public.zona (nome_quartiere, cap, citta) values
  ('Isola Demo', '20159', 'Milano'),
  ('Centro Demo', '10121', 'Torino'),
  ('Flaminio Demo', '00196', 'Roma')
on conflict (nome_quartiere) do update set
  cap = excluded.cap,
  citta = excluded.citta;

insert into public.campo (
  id_campo, nome, via, immagine, tariffa_oraria, chiuso_o_aperto, id_zona
) values
  (990001, 'Campo Isola Demo', 'Via Demo 1', null, 24.00, true, (select id_zona from public.zona where nome_quartiere = 'Isola Demo' and cap = '20159' and citta = 'Milano')),
  (990002, 'Palestra Centro Demo', 'Via Demo 2', null, 18.00, true, (select id_zona from public.zona where nome_quartiere = 'Centro Demo' and cap = '10121' and citta = 'Torino')),
  (990003, 'Campo Flaminio Demo', 'Via Demo 3', null, 20.00, true, (select id_zona from public.zona where nome_quartiere = 'Flaminio Demo' and cap = '00196' and citta = 'Roma'))
on conflict (id_campo) do update set
  nome = excluded.nome,
  via = excluded.via,
  immagine = excluded.immagine,
  tariffa_oraria = excluded.tariffa_oraria,
  chiuso_o_aperto = excluded.chiuso_o_aperto,
  id_zona = excluded.id_zona;

insert into public.gruppo (id_gruppo, nome, max_giocatori) values
  (990001, 'Calcetto amichevole demo', 10),
  (990002, 'Pallavolo mista demo', 12),
  (990003, 'Basket serale demo', 6)
on conflict (id_gruppo) do update set
  nome = excluded.nome,
  max_giocatori = excluded.max_giocatori;

insert into public.post_partita (
  id_post_partita, titolo, stato, ora_partita, data_partita, eta_richiesta,
  numero_mancanti, descrizione, codice_fiscale, id_campo, nome_sport, id_gruppo
) values
  (
    990001, 'Calcetto amichevole al Parco', 'aperto', '19:30',
    current_date + 3, '18+', 10,
    'Partita amichevole di esempio: tutti i livelli sono benvenuti.',
    'BNCLCU95C10F205G', 990001, 'Calcio', 990001
  ),
  (
    990002, 'Pallavolo mista in centro', 'aperto', '18:00',
    current_date + 5, '16+', 12,
    'Partita demo per provare le iscrizioni e il feed.',
    'CNTSRA98H62L219X', 990002, 'Pallavolo', 990002
  ),
  (
    990003, 'Basket serale al Flaminio', 'aperto', '20:00',
    current_date + 7, '18+', 6,
    'Incontro di esempio organizzato da un profilo demo.',
    'GRCLNE92S45H501O', 990003, 'Basket', 990003
  )
on conflict (id_post_partita) do update set
  titolo = excluded.titolo,
  stato = excluded.stato,
  ora_partita = excluded.ora_partita,
  data_partita = excluded.data_partita,
  eta_richiesta = excluded.eta_richiesta,
  numero_mancanti = excluded.numero_mancanti,
  descrizione = excluded.descrizione,
  codice_fiscale = excluded.codice_fiscale,
  id_campo = excluded.id_campo,
  nome_sport = excluded.nome_sport,
  id_gruppo = excluded.id_gruppo;

insert into public.commento_post (id_post_partita, codice_fiscale, contenuto)
select demo.id_post_partita, demo.codice_fiscale, demo.contenuto
from (values
  (990001::bigint, 'CNTSRA98H62L219X', 'I can join. What level are you aiming for?'),
  (990002::bigint, 'GRCLNE92S45H501O', 'I will bring an extra ball. See you there!'),
  (990003::bigint, 'BNCLCU95C10F205G', 'Great venue for an evening game.')
) as demo(id_post_partita, codice_fiscale, contenuto)
where not exists (
  select 1 from public.commento_post c
  where c.id_post_partita = demo.id_post_partita
    and c.codice_fiscale = demo.codice_fiscale
    and c.contenuto = demo.contenuto
);

insert into public.reazione_post (id_post_partita, codice_fiscale, reazione)
values
  (990001, 'CNTSRA98H62L219X', '⚽'),
  (990002, 'GRCLNE92S45H501O', '🔥'),
  (990003, 'BNCLCU95C10F205G', '🏀')
on conflict (id_post_partita, codice_fiscale)
do update set reazione = excluded.reazione;

insert into public.commento_post (
  id_post_partita, codice_fiscale, tipo, reazione, data_creato
)
select r.id_post_partita, r.codice_fiscale, 'reazione', r.reazione, r.data_creato
from public.reazione_post r
where r.id_post_partita in (990001, 990002, 990003)
on conflict (id_post_partita, codice_fiscale) where tipo = 'reazione'
do update set reazione = excluded.reazione, data_creato = excluded.data_creato;

insert into public.segue (codice_fiscale_seguace, codice_fiscale_seguito) values
  ('BNCLCU95C10F205G', 'CNTSRA98H62L219X'),
  ('CNTSRA98H62L219X', 'GRCLNE92S45H501O'),
  ('GRCLNE92S45H501O', 'BNCLCU95C10F205G')
on conflict do nothing;

select setval(
  pg_get_serial_sequence('public.campo', 'id_campo'),
  greatest((select coalesce(max(id_campo), 1) from public.campo), 1),
  true
);
select setval(
  pg_get_serial_sequence('public.gruppo', 'id_gruppo'),
  greatest((select coalesce(max(id_gruppo), 1) from public.gruppo), 1),
  true
);
select setval(
  pg_get_serial_sequence('public.post_partita', 'id_post_partita'),
  greatest((select coalesce(max(id_post_partita), 1) from public.post_partita), 1),
  true
);

commit;
