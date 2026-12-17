# Mancauno

Mancauno helps players find open sports matches, publish a match with its team capacity, and register for an available place.

## Supabase setup

1. In the Supabase project, open **SQL Editor** and run the migrations in order: [`supabase/migrations/20261215000000_initial_schema.sql`](./supabase/migrations/20261215000000_initial_schema.sql), [`supabase/migrations/20261215130500_social_profiles.sql`](./supabase/migrations/20261215130500_social_profiles.sql), [`supabase/migrations/20261217150000_profile_birth_details_and_feed_security.sql`](./supabase/migrations/20261217150000_profile_birth_details_and_feed_security.sql), [`supabase/migrations/20261217170000_fix_partite_feed_invoker_access.sql`](./supabase/migrations/20261217170000_fix_partite_feed_invoker_access.sql), [`supabase/migrations/20261217180000_match_chat_features.sql`](./supabase/migrations/20261217180000_match_chat_features.sql), [`supabase/migrations/20261217190000_profiles_chats_reactions.sql`](./supabase/migrations/20261217190000_profiles_chats_reactions.sql), [`supabase/migrations/20261217200000_match_post_management.sql`](./supabase/migrations/20261217200000_match_post_management.sql), and [`supabase/migrations/20261217210000_post_comments_and_reactions.sql`](./supabase/migrations/20261217210000_post_comments_and_reactions.sql). Existing installations should run only migrations they have not already applied, in order.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` from **Project Settings → API**. Never put a `service_role` key in the browser app.
4. In **Authentication → URL Configuration**, set the local app URL and allow the `/reset-password` redirect URL. If using GitHub Pages, also allow `https://zaimhalili.github.io/mancauno/reset-password`.
5. To load clearly fictional local demo profiles, venues, follows, and upcoming matches, run [`supabase/seed.sql`](./supabase/seed.sql) in the SQL Editor using the `postgres` role after the migrations. Do not run this development seed with the browser's `anon` or `authenticated` role.
6. Start the app with `npm run dev`, then create an account.
7. Add a venue from **Create a match → Add a venue**. The initial migration seeds the sports list.

The database migrations create the ER entities, foreign keys, match/team capacity checks, signup trigger, and row-level security policies. `UTENTE.codice_fiscale` remains the profile primary key; passwords are stored only in Supabase Auth. The profile is associated with its Auth account by email. `partite_feed` is a security-invoker view, so base-table RLS applies to the querying user. A restricted authenticated helper resolves only an author's public name and username; the view does not require granting access to the private fiscal-code join columns. The fiscal code, birth date, sex, and birthplace are not returned by the public profile RPC or selectable by the feed.

Signup calculates the codice fiscale in the browser using name, surname, birth date, sex, and country of birth. Italian birthplaces use the municipality, with an optional province to disambiguate duplicate names; foreign birthplaces use the country. The code is not an official validation and should be checked against the user's documents.

Each match has one associated `GRUPPO`; the group capacity is the maximum player count. A match registration references that match and its group. Match creation, joining, and leaving use database functions so concurrent signups cannot exceed capacity and a rejoin reuses the existing registration. `ISCRIZIONE.commento` is an optional private-to-the-participant team note. Post comments and reactions visible to authenticated users are separate `COMMENTO_POST` and `REAZIONE_POST` entities; users can interact without joining a match. The older `ISCRIZIONE.reazione` field is retained for schema compatibility.

The entity attributes, relationship cardinalities, and weak-entity mapping are documented in [`docs/er-model.md`](./docs/er-model.md). Suggested manual acceptance/security cases are in [`docs/test-checklist.md`](./docs/test-checklist.md).

Venue photos are represented by the `campo.immagine` text column, which stores an image URL, not binary image data. Uploaded venue photos are stored in the public Supabase Storage `venues` bucket under the uploader's Auth user-ID folder; the resulting URL is saved in `campo.immagine`. The venue form also accepts an optional public image URL. The bundled `src/assets` images are local feed fallbacks and are not database records.

Profile photos are stored in the public Supabase Storage `avatars` bucket; only the authenticated owner can upload or replace files under their own user-ID folder. The `utente.avatar_url` value and profile/social/chat RPCs expose the resulting public URL without exposing fiscal codes.

## Current application flows

- Email/password sign-up, sign-in, and password reset email.
- Authenticated match feed and registration.
- Match unsubscription and rejoining, with team capacity updated transactionally.
- Match and group creation, plus adding a field and its zone.
- Optional match descriptions, owner-only match cancellation/deletion, and venue photo uploads.
- Comments and reactions on match posts, independent of match registration.
- Search player profiles, follow and unfollow players, and view follower/following lists and counts.
- Search by username, first or last name, or full name.
- Direct messages with match organizers, with an inbox, profile links, and chat history visible only to chat participants.
- Upload a profile photo and browse other players' profiles, followers, and following lists.
- Light/dark appearance setting, saved in the browser.
- Installable PWA with an offline app shell and a prompt for app updates. Supabase data is not cached and requires a connection.
- Field reviews remain part of the ER schema but do not yet have an interactive screen.

For local PWA testing, run `npm run build` followed by `npm run preview`; installability and service workers require HTTPS or localhost.

## GitHub Pages deployment

The workflow in [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) builds and deploys the app to `https://zaimhalili.github.io/mancauno/` after a push to `main`. In the repository settings, choose **Pages → Build and deployment → GitHub Actions** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Actions secrets. The workflow fails rather than publishing an app without its database configuration. The repository owner still needs to push the changes and enable Pages; the workflow cannot publish from this local worktree.

## Development

```sh
npm run dev
npm run lint
npm test
npm run build
```
