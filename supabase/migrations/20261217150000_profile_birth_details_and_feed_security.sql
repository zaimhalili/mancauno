alter view public.partite_feed set (security_invoker = true);

alter table public.utente
  add column sesso text check (sesso in ('M', 'F')),
  add column paese_nascita text check (paese_nascita is null or paese_nascita ~ '^[A-Z]{2}$'),
  add column comune_nascita text,
  add column provincia_nascita text;

create or replace function public.crea_profilo_da_auth()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $$
begin
  insert into public.utente (
    codice_fiscale, nome, cognome, email, instagram_username,
    numero_di_telefono, livello_gioco, username, data_nascita,
    sesso, paese_nascita, comune_nascita, provincia_nascita
  ) values (
    upper(trim(new.raw_user_meta_data ->> 'codice_fiscale')),
    trim(new.raw_user_meta_data ->> 'nome'),
    trim(new.raw_user_meta_data ->> 'cognome'),
    new.email,
    nullif(new.raw_user_meta_data ->> 'instagram_username', ''),
    nullif(new.raw_user_meta_data ->> 'numero_di_telefono', ''),
    nullif(new.raw_user_meta_data ->> 'livello_gioco', ''),
    trim(new.raw_user_meta_data ->> 'username'),
    nullif(new.raw_user_meta_data ->> 'data_nascita', '')::date,
    nullif(new.raw_user_meta_data ->> 'sesso', ''),
    nullif(new.raw_user_meta_data ->> 'paese_nascita', ''),
    nullif(new.raw_user_meta_data ->> 'comune_nascita', ''),
    nullif(new.raw_user_meta_data ->> 'provincia_nascita', '')
  );
  return new;
end;
$$;
