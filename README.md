# Mancauno

<p align="center">
  <img src="./src/assets/feed/football1.jpg" alt="Players meeting for a football match" width="760">
</p>

<p align="center">
  <strong>Find a team. Fill the missing spot. Play.</strong><br>
  A responsive sports community for open matches, player profiles, and team chat.
</p>

<p align="center">
  <a href="https://mancauno-navy.vercel.app">Open Mancauno</a>
  ·
  <a href="./docs/er-model.md">ER model</a>
  ·
  <a href="./docs/test-checklist.md">Acceptance checklist</a>
</p>

## English

### Project overview

Mancauno is a sports-focused social network for people looking to organize or join casual matches. A player can publish an upcoming match with its sport, venue, date, time, age range, and number of open places. Other players can join, leave, comment on, and react to the post. Profiles, following, venue reviews, and direct conversations help players coordinate before game day.

The public Vercel deployment is [mancauno-navy.vercel.app](https://mancauno-navy.vercel.app). The frontend requires a Supabase project configured in the deployment environment. If the site reports that Supabase is not configured, add the two public client variables listed below to the Vercel project and redeploy. Never put a Supabase service-role key in the browser or in a Vite environment variable.

### Product images

The following local image assets are used by the app as visual content and feed fallbacks:

| Football | Basketball | Volleyball |
| --- | --- | --- |
| ![Football pitch](./src/assets/feed/football1.jpg) | ![Basketball court](./src/assets/feed/basketballCourt.jpg) | ![Volleyball court](./src/assets/feed/volleyball1.jpg) |

These are bundled frontend files. User-provided venue and profile images are stored separately in Supabase Storage.

### Main features

- **Authentication and profiles:** email and password registration, sign-in, sign-out, password recovery, a public username, a profile photo, and optional player details.
- **Codice fiscale calculation:** signup derives an Italian tax code from the name, surname, birth date, sex, and birthplace details supplied by the user. It is an application convenience, not an official identity verification.
- **Match feed:** browse upcoming matches and see the organizer, sport, venue, match date and time, remaining places, age range, and hourly venue rate.
- **Match publishing:** create a match with an optional description, select or add a venue, and choose a public image URL or upload a venue photo.
- **Registration:** join, leave, and rejoin a match. Database-side checks keep concurrent registrations within the group's capacity.
- **Post interactions:** comment and react without joining the match. A reaction also appears as an activity in the post's comment thread. Users can delete their own text comments.
- **Player discovery:** search by username, first name, surname, or full name. Follow and unfollow players and browse follower and following lists.
- **Direct chat:** start a private conversation with a match organizer, view an inbox, and send messages using Enter or the send button.
- **Appearance:** switch between light and dark themes. The preference is saved locally in the browser.
- **Progressive Web App:** install the app on supported devices. The app shell can load offline, while authenticated Supabase data requires a network connection.
- **Responsive layout:** feed, profile, venue and match forms, chat, and navigation adapt to phone and desktop sizes.
- **User feedback:** success notices appear at the top center and dismiss automatically. Application errors are written to the browser console, not displayed in the interface.

### Application routes

| Route | Purpose |
| --- | --- |
| `/login` | Sign in |
| `/signup` | Create an account and profile |
| `/reset-password` | Set a new password from a recovery link |
| `/fyp` | Browse, create, and interact with match posts |
| `/people` | Search for players |
| `/profile` | View or manage your profile |
| `/profile/:username` | View another player's public profile |
| `/profile/:username/followers` | Browse a player's followers |
| `/profile/:username/following` | Browse the accounts a player follows |
| `/chats` | View conversations |
| `/chat/:username` | Chat with a match organizer |
| `/settings` | Change the color theme and access account settings |

### Technology and architecture

- React and React DOM provide the component-based interface.
- Vite builds and serves the application.
- Tailwind CSS and the project's CSS variables provide responsive styling and theme colors.
- Supabase Auth manages account credentials and sessions.
- Supabase Postgres stores the relational model, constraints, RPC functions, and row-level security policies.
- Supabase Storage stores user-uploaded venue and profile images.
- `vite-plugin-pwa` generates the web app manifest, service worker, and offline app shell.

The application separates UI components from data access. Match, social, chat, authentication, and image operations are grouped under `src/services`. Errors are normalized and logged in `src/lib/userFacingError.js`; failures are not rendered in the interface.

### Relational model

The database follows the project's initial ER model. The primary entities and relationships are:

| Entity | Purpose and key relationships |
| --- | --- |
| `UTENTE` | Player identity and profile. The codice fiscale is the primary key; the Supabase Auth account is associated by email. |
| `SPORT` | Sports available for match posts. One sport can be used by many posts. |
| `ZONA` | Neighborhood, postal code, and city. A zone contains many venues. |
| `CAMPO` | Venue details, hourly rate, open status, image URL, and its zone. |
| `GRUPPO` | Team capacity for a match. Each match has one group, and a group is associated with at most one match. |
| `POST_PARTITA` | Match post, organizer, venue, sport, date and time, capacity, and optional description. |
| `ISCRIZIONE` | Associative entity between a player and a match, with an optional private note for the team. |
| `COMMENTO_POST` | Text comments and reaction activity entries associated with a player and a post. |
| `REAZIONE_POST` | Current reaction selection for a player and a post. Its composite key permits one current reaction per player per post. |
| `RECENSIONE_CAMPO` | A player's rating and review of a venue. It is part of the ER model; an interactive review screen is not currently exposed. |
| `CHAT`, `PARTECIPA`, `MESSAGGIO` | Private conversations, their participants, and their messages. |
| `SEGUE` | Recursive many-to-many relationship between players who follow one another. |

`COMMENTO_POST.tipo` distinguishes a text comment from a reaction activity. Text comments contain `contenuto`; reaction activities contain `reazione`. `REAZIONE_POST` remains the canonical current selection used for reaction counts. The RPC keeps the activity and current selection synchronized.

The complete entity attributes, keys, relationship cardinalities, and weak-entity explanation are documented in the [ER model](./docs/er-model.md). `PARTECIPA` is a weak associative entity with the composite key `(id_chat, codice_fiscale)`. `ISCRIZIONE` is also an associative entity, uniquely constrained by player and match.

### Security and privacy

- `partite_feed` is a security-invoker view, so base-table permissions and row-level security are evaluated for the querying user.
- Sensitive profile fields, including codice fiscale and birthplace details, are not exposed through public profile data or the feed.
- Match registration, match creation, comments, reactions, and social/chat actions use constrained database functions where appropriate.
- Chat access is limited to conversation participants.
- Storage upload policies restrict authenticated users to their own user-ID folder.
- The browser uses only the Supabase URL and publishable/anon key. Row-level security is required; the anon key is not a substitute for access policies.
- Use fictional data in development and staging. Do not seed real identity or tax information.

### Image storage

Venue images are not stored as binary data in the `CAMPO` row. The `campo.immagine` column stores a URL:

1. An uploaded venue photo is placed in the public Supabase Storage bucket named `venues`, in the authenticated uploader's user-ID folder.
2. The app saves the resulting public URL in `campo.immagine`.
3. A public image URL can also be entered directly when creating a venue. It takes precedence if entered after choosing a file; selecting a file clears the URL field.
4. The match feed and venue selector read that URL. If a feed image fails to load, the app uses a bundled sport-specific fallback.

Profile photos are stored in the `avatars` bucket under the owner's user-ID folder. The `utente.avatar_url` value stores the resulting public URL.

### Local development

#### Requirements

- Node.js compatible with the installed Vite version.
- npm.
- A Supabase project with the SQL migrations applied.

#### Install and configure

```bash
npm install
```

Copy `.env.example` to `.env.local` and set:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

These are browser-visible configuration values. Do not add a service-role key or other secret to a `VITE_` variable. The client also accepts `NEXT_PUBLIC_SUPABASE_URL` with either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_URL` with either `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY`. Only public client keys are read.

#### Database setup

Apply the SQL files below in order in the Supabase SQL Editor, or use the Supabase CLI migration workflow. An existing database should only receive migrations that have not already been applied.

1. [`20261215000000_initial_schema.sql`](./supabase/migrations/20261215000000_initial_schema.sql)
2. [`20261215130500_social_profiles.sql`](./supabase/migrations/20261215130500_social_profiles.sql)
3. [`20261217150000_profile_birth_details_and_feed_security.sql`](./supabase/migrations/20261217150000_profile_birth_details_and_feed_security.sql)
4. [`20261217170000_fix_partite_feed_invoker_access.sql`](./supabase/migrations/20261217170000_fix_partite_feed_invoker_access.sql)
5. [`20261217180000_match_chat_features.sql`](./supabase/migrations/20261217180000_match_chat_features.sql)
6. [`20261217190000_profiles_chats_reactions.sql`](./supabase/migrations/20261217190000_profiles_chats_reactions.sql)
7. [`20261217200000_match_post_management.sql`](./supabase/migrations/20261217200000_match_post_management.sql)
8. [`20261217210000_post_comments_and_reactions.sql`](./supabase/migrations/20261217210000_post_comments_and_reactions.sql)
9. [`20261217220000_post_reaction_activities.sql`](./supabase/migrations/20261217220000_post_reaction_activities.sql)

The migrations create the schema, constraints, RPC functions, row-level security policies, and `avatars` and `venues` Storage buckets. After applying new RPC migrations, PostgREST is asked to reload its schema cache.

To load the clearly fictional demo profiles, venues, matches, follows, comments, and reactions, run [`supabase/seed.sql`](./supabase/seed.sql) from the SQL Editor as the `postgres` role after migrations. The seed intentionally refuses to run using browser roles. Demo rows do not create Supabase Auth users, so create real test accounts through the signup page.

In Supabase Authentication URL Configuration, set the local development URL and allow the password recovery redirect at `http://localhost:5173/reset-password`. For deployment, allow `https://mancauno-navy.vercel.app/reset-password`.

#### Run and verify

```bash
npm run dev
npm run lint
npm test
npm run build
```

To test the production build and PWA locally:

```bash
npm run build
npm run preview
```

The automated tests cover codice fiscale calculation and user-facing database error handling. Authenticated integration flows, RLS behavior, storage policies, and concurrent match registration need a configured Supabase staging project. Use the [manual acceptance checklist](./docs/test-checklist.md) for those cases.

### Vercel deployment

The project is configured for a root-path Vercel deployment:

1. Import the Git repository into Vercel and select the Vite framework preset.
2. Use `npm run build` as the build command and `dist` as the output directory.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel Production environment, or ensure the Supabase integration provides either the `SUPABASE_*` or `NEXT_PUBLIC_SUPABASE_*` URL and public client key pair.
4. Add the deployed password recovery URL to Supabase Auth's allowed redirect URLs.
5. Redeploy after changing environment variables.

The deployment uses the publishable/anon key in the browser. Do not configure a service-role key for frontend access.

### Project structure

```text
src/
  components/       Shared authentication, feed, navigation, social, and toast UI
  context/          Authentication and appearance providers
  lib/              Supabase client, notifications, and error normalization
  pages/            Route-level pages for feed, profiles, chat, and settings
  services/         Authentication, match, social, chat, and image operations
  assets/           Bundled local images and feed fallbacks
public/             PWA icons and static browser assets
supabase/
  migrations/       Ordered schema, security, and feature migrations
  seed.sql          Fictional development data
docs/               ER model and manual acceptance checklist
tests/              Node test-runner unit tests
```

## Italiano

### Panoramica del progetto

Mancauno è un social network dedicato allo sport, pensato per chi vuole organizzare o trovare una partita amichevole. Un giocatore può pubblicare una partita futura indicando sport, campo, data, orario, fascia di età e posti disponibili. Gli altri giocatori possono iscriversi, lasciare la partita, commentare e reagire al post. Profili, follower, recensioni dei campi e chat private aiutano a coordinarsi prima della partita.

La versione pubblicata è disponibile su [mancauno-navy.vercel.app](https://mancauno-navy.vercel.app). Il frontend richiede un progetto Supabase configurato nell'ambiente di deploy. Se il sito segnala che Supabase non è configurato, aggiungere a Vercel le due variabili pubbliche indicate sotto e avviare un nuovo deploy. Non inserire mai nel browser o in una variabile Vite la chiave `service_role` di Supabase.

### Immagini del progetto

Le seguenti immagini locali sono utilizzate nell'interfaccia e come fallback del feed:

| Calcio | Basket | Pallavolo |
| --- | --- | --- |
| ![Campo da calcio](./src/assets/feed/football1.jpg) | ![Campo da basket](./src/assets/feed/basketballCourt.jpg) | ![Campo da pallavolo](./src/assets/feed/volleyball1.jpg) |

Questi file appartengono al frontend. Le immagini caricate dagli utenti per i campi e i profili vengono invece salvate in Supabase Storage.

### Funzionalità principali

- **Autenticazione e profili:** registrazione con email e password, accesso, uscita, recupero password, username pubblico, foto profilo e dettagli facoltativi sul giocatore.
- **Calcolo del codice fiscale:** durante la registrazione viene calcolato a partire da nome, cognome, data di nascita, sesso e luogo di nascita. È un ausilio applicativo, non una verifica ufficiale dell'identità.
- **Feed delle partite:** mostra organizzatore, sport, campo, data e ora, posti disponibili, fascia di età e tariffa oraria.
- **Pubblicazione:** crea partite con descrizione facoltativa, seleziona o aggiunge un campo e sceglie un URL pubblico o un'immagine caricata.
- **Iscrizioni:** permette di iscriversi, annullare l'iscrizione e iscriversi di nuovo. I controlli nel database impediscono che iscrizioni simultanee superino la capienza del gruppo.
- **Interazioni sui post:** commenti e reazioni funzionano anche senza iscriversi alla partita. La reazione appare anche come attività nel thread dei commenti. Ogni utente può eliminare i propri commenti testuali.
- **Ricerca giocatori:** ricerca per username, nome, cognome o nome completo. È possibile seguire o smettere di seguire altri giocatori e consultare le liste dei follower.
- **Chat diretta:** avvia conversazioni private con gli organizzatori, consulta la posta in arrivo e invia messaggi con Invio o con il pulsante di invio.
- **Aspetto:** alterna tema chiaro e scuro, con preferenza salvata nel browser.
- **Progressive Web App:** installabile sui dispositivi compatibili. La shell dell'app può caricarsi offline, mentre i dati Supabase autenticati richiedono la connessione.
- **Interfaccia adattiva:** feed, profilo, moduli, chat e navigazione si adattano a smartphone e desktop.
- **Messaggi all'utente:** le conferme di successo appaiono in alto al centro e scompaiono automaticamente. Gli errori applicativi sono registrati nella console del browser, non mostrati nell'interfaccia.

### Percorsi dell'applicazione

| Percorso | Funzione |
| --- | --- |
| `/login` | Accesso |
| `/signup` | Creazione account e profilo |
| `/reset-password` | Impostazione di una nuova password dal link di recupero |
| `/fyp` | Consultazione, creazione e interazione con i post partita |
| `/people` | Ricerca giocatori |
| `/profile` | Visualizzazione o gestione del proprio profilo |
| `/profile/:username` | Profilo pubblico di un altro giocatore |
| `/profile/:username/followers` | Elenco dei follower |
| `/profile/:username/following` | Elenco dei profili seguiti |
| `/chats` | Elenco delle conversazioni |
| `/chat/:username` | Chat con l'organizzatore |
| `/settings` | Tema e impostazioni dell'account |

### Tecnologie e architettura

- React e React DOM gestiscono l'interfaccia a componenti.
- Vite serve l'app in sviluppo e produce la build.
- Tailwind CSS e le variabili CSS del progetto gestiscono layout adattivo e temi.
- Supabase Auth gestisce credenziali e sessioni.
- Supabase Postgres contiene il modello relazionale, i vincoli, le funzioni RPC e le policy di sicurezza a livello di riga.
- Supabase Storage contiene le immagini caricate dagli utenti.
- `vite-plugin-pwa` genera manifest, service worker e shell offline.

I componenti dell'interfaccia sono separati dall'accesso ai dati. Le operazioni per partite, social, chat, autenticazione e immagini sono raccolte in `src/services`. Gli errori vengono normalizzati e registrati in `src/lib/userFacingError.js`; i problemi non vengono mostrati nell'interfaccia.

### Modello relazionale

Il database segue il modello ER iniziale del progetto. Le entità principali sono:

| Entità | Scopo e relazioni principali |
| --- | --- |
| `UTENTE` | Identità e profilo. Il codice fiscale è la chiave primaria; l'account Supabase Auth è associato tramite email. |
| `SPORT` | Sport disponibili per i post. Uno sport può essere usato da molti post. |
| `ZONA` | Quartiere, CAP e città. Una zona contiene più campi. |
| `CAMPO` | Dati del campo, tariffa oraria, stato, URL dell'immagine e zona. |
| `GRUPPO` | Capienza della squadra. Ogni partita ha un gruppo e ogni gruppo è associato al massimo a una partita. |
| `POST_PARTITA` | Post con organizzatore, campo, sport, data e ora, capienza e descrizione facoltativa. |
| `ISCRIZIONE` | Entità associativa tra giocatore e partita, con una nota privata facoltativa per la squadra. |
| `COMMENTO_POST` | Commenti testuali e attività di reazione collegati a un giocatore e a un post. |
| `REAZIONE_POST` | Reazione corrente scelta da un giocatore per un post. La chiave composta permette una sola reazione per coppia giocatore-post. |
| `RECENSIONE_CAMPO` | Voto e recensione di un campo scritti da un giocatore. Fa parte del modello ER, ma non è ancora disponibile una schermata interattiva. |
| `CHAT`, `PARTECIPA`, `MESSAGGIO` | Conversazioni private, partecipanti e messaggi. |
| `SEGUE` | Relazione ricorsiva molti-a-molti tra giocatori che si seguono. |

`COMMENTO_POST.tipo` distingue il commento testuale dall'attività di reazione. I commenti testuali valorizzano `contenuto`; le attività valorizzano `reazione`. `REAZIONE_POST` resta la fonte canonica della selezione corrente e dei conteggi. Le funzioni RPC mantengono sincronizzate le due rappresentazioni.

Attributi, chiavi, cardinalità e spiegazione dell'entità debole sono descritti nel [modello ER completo](./docs/er-model.md). `PARTECIPA` è un'entità associativa debole con chiave composta `(id_chat, codice_fiscale)`. Anche `ISCRIZIONE` è associativa ed è resa univoca dalla coppia giocatore-partita.

### Sicurezza e privacy

- La vista `partite_feed` usa `security_invoker`: permessi delle tabelle e policy RLS sono valutati per l'utente che interroga la vista.
- I dati sensibili del profilo, inclusi codice fiscale e luogo di nascita, non sono esposti nei profili pubblici o nel feed.
- Iscrizioni, creazione partite, commenti, reazioni e azioni social/chat usano funzioni database con controlli specifici dove opportuno.
- Solo i partecipanti possono accedere alla chat.
- Le policy Storage limitano i caricamenti degli utenti alla cartella identificata dal proprio ID.
- Il browser usa soltanto URL Supabase e chiave publishable/anon. La chiave pubblica non sostituisce le policy RLS.
- In sviluppo e staging usare dati fittizi. Non inserire dati fiscali o identificativi reali nei seed.

### Salvataggio delle immagini

Le immagini dei campi non sono salvate come dati binari nella riga `CAMPO`. La colonna `campo.immagine` contiene un URL:

1. Le foto caricate sono inserite nel bucket pubblico Supabase Storage `venues`, nella cartella dell'utente autenticato.
2. L'URL pubblico risultante viene salvato in `campo.immagine`.
3. Quando si crea un campo si può inserire anche un URL pubblico. Se viene inserito dopo la scelta di un file, prevale l'URL; scegliere un file azzera il campo URL.
4. Selettore campi e feed leggono questo URL. Se l'immagine del feed non è disponibile, viene mostrato un fallback locale specifico per sport.

Le foto profilo sono salvate nel bucket `avatars`, nella cartella del proprietario. La colonna `utente.avatar_url` contiene l'URL pubblico risultante.

### Sviluppo in locale

#### Requisiti

- Node.js compatibile con la versione Vite installata.
- npm.
- Un progetto Supabase con le migrazioni SQL applicate.

#### Installazione e configurazione

```bash
npm install
```

Copiare `.env.example` in `.env.local` e impostare:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Questi valori sono visibili nel browser. Non inserire una chiave `service_role` o altri segreti in una variabile `VITE_`. Il client accetta anche `NEXT_PUBLIC_SUPABASE_URL` insieme a `NEXT_PUBLIC_SUPABASE_ANON_KEY` oppure `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, e `SUPABASE_URL` insieme a `SUPABASE_ANON_KEY` oppure `SUPABASE_PUBLISHABLE_KEY`. Vengono lette soltanto chiavi client pubbliche.

#### Configurazione del database

Applicare i file SQL nell'ordine indicato usando SQL Editor di Supabase o il flusso migrazioni di Supabase CLI. Su un database già aggiornato applicare soltanto le migrazioni non ancora eseguite.

1. [`20261215000000_initial_schema.sql`](./supabase/migrations/20261215000000_initial_schema.sql)
2. [`20261215130500_social_profiles.sql`](./supabase/migrations/20261215130500_social_profiles.sql)
3. [`20261217150000_profile_birth_details_and_feed_security.sql`](./supabase/migrations/20261217150000_profile_birth_details_and_feed_security.sql)
4. [`20261217170000_fix_partite_feed_invoker_access.sql`](./supabase/migrations/20261217170000_fix_partite_feed_invoker_access.sql)
5. [`20261217180000_match_chat_features.sql`](./supabase/migrations/20261217180000_match_chat_features.sql)
6. [`20261217190000_profiles_chats_reactions.sql`](./supabase/migrations/20261217190000_profiles_chats_reactions.sql)
7. [`20261217200000_match_post_management.sql`](./supabase/migrations/20261217200000_match_post_management.sql)
8. [`20261217210000_post_comments_and_reactions.sql`](./supabase/migrations/20261217210000_post_comments_and_reactions.sql)
9. [`20261217220000_post_reaction_activities.sql`](./supabase/migrations/20261217220000_post_reaction_activities.sql)

Le migrazioni creano schema, vincoli, funzioni RPC, policy RLS e bucket Storage `avatars` e `venues`. Dopo nuove funzioni RPC viene richiesto l'aggiornamento della cache schema di PostgREST.

Per aggiungere profili, campi, partite, follow, commenti e reazioni di esempio, eseguire [`supabase/seed.sql`](./supabase/seed.sql) da SQL Editor come ruolo `postgres`, dopo le migrazioni. Il seed impedisce l'esecuzione con i ruoli usati dal browser. I record demo non creano utenti Supabase Auth: creare gli account di test dalla pagina di registrazione.

In Supabase Authentication URL Configuration impostare l'URL locale e autorizzare il redirect di recupero password `http://localhost:5173/reset-password`. Per il deploy autorizzare anche `https://mancauno-navy.vercel.app/reset-password`.

#### Avvio e verifiche

```bash
npm run dev
npm run lint
npm test
npm run build
```

Per verificare localmente la build di produzione e la PWA:

```bash
npm run build
npm run preview
```

I test automatici verificano il calcolo del codice fiscale e la normalizzazione degli errori database. I flussi autenticati, RLS, Storage e iscrizioni simultanee richiedono un progetto Supabase staging configurato. Per questi scenari consultare la [checklist manuale](./docs/test-checklist.md).

### Deploy su Vercel

Il progetto è configurato per un deploy Vercel dalla root del dominio:

1. Importare il repository in Vercel e selezionare il preset Vite.
2. Usare `npm run build` come comando di build e `dist` come cartella di output.
3. Aggiungere `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` all'ambiente Production di Vercel, oppure verificare che l'integrazione Supabase fornisca una coppia URL/chiave pubblica `SUPABASE_*` o `NEXT_PUBLIC_SUPABASE_*`.
4. Inserire l'URL di recupero password del deploy tra i redirect consentiti in Supabase Auth.
5. Avviare un nuovo deploy dopo aver modificato le variabili ambiente.

Il frontend usa la chiave publishable/anon. Non configurare una chiave service-role per l'accesso dal browser.

### Struttura del progetto

```text
src/
  components/       Componenti condivisi per auth, feed, navigazione, social e notifiche
  context/          Provider per autenticazione e aspetto
  lib/              Client Supabase, notifiche e normalizzazione degli errori
  pages/            Pagine per feed, profili, chat e impostazioni
  services/         Operazioni per auth, partite, social, chat e immagini
  assets/           Immagini locali e fallback del feed
public/             Icone PWA e risorse statiche del browser
supabase/
  migrations/       Migrazioni ordinate per schema, sicurezza e funzionalità
  seed.sql          Dati fittizi per lo sviluppo
docs/               Modello ER e checklist di accettazione manuale
tests/              Test unitari con Node test runner
```
