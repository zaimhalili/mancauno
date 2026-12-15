# Mancauno

Mancauno helps players find open sports matches, publish a match with its team capacity, and register for an available place.

## Supabase setup

1. In the Supabase project, open **SQL Editor** and run [`supabase/migrations/20261215000000_initial_schema.sql`](./supabase/migrations/20261215000000_initial_schema.sql), followed by [`supabase/migrations/20261215130500_social_profiles.sql`](./supabase/migrations/20261215130500_social_profiles.sql). If you already ran the initial schema, run only the new social profiles migration.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` from **Project Settings → API**. Never put a `service_role` key in the browser app.
4. In **Authentication → URL Configuration**, set the local app URL and allow the `/reset-password` redirect URL.
5. Start the app with `npm run dev`, then create an account.
6. Add a venue from **Create a match → Add a venue**. The migration seeds the initial sports list.

The database migration creates the ER entities, foreign keys, match/team capacity checks, signup trigger, and row-level security policies. `UTENTE.codice_fiscale` remains the profile primary key; passwords are stored only in Supabase Auth. The profile is associated with its Auth account by email, and the fiscal code and other private profile fields are not selectable by the public feed.

Each match has one associated `GRUPPO`; the group capacity is the maximum player count. A match registration references that match and its group. Match creation and registration use database functions so the group and match are created together and concurrent signups cannot exceed capacity.

## Current application flows

- Email/password sign-up, sign-in, and password reset email.
- Authenticated match feed and registration.
- Match and group creation, plus adding a field and its zone.
- Search player profiles, follow and unfollow players, and view follower/following lists and counts.
- Installable PWA with an offline app shell and a prompt for app updates. Supabase data is not cached and requires a connection.
- The database also includes the ER tables and RLS foundations for field reviews, chats, and messages; their interactive screens are not implemented yet.

For local PWA testing, run `npm run build` followed by `npm run preview`; installability and service workers require HTTPS or localhost.

## Development

```sh
npm run dev
npm run lint
npm run build
```
