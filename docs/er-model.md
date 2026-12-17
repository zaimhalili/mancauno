# Mancauno: tema e modello ER

## Tema

Mancauno e un social network sportivo: i giocatori pubblicano partite aperte, si iscrivono alle squadre, seguono altri profili, commentano e reagiscono ai post e possono scrivere agli organizzatori. Il database conserva anche sport, campi, zone, gruppi e recensioni dei campi.

## Entita e attributi principali

| Entita | Attributi principali |
| --- | --- |
| `UTENTE` | `codice_fiscale` (PK), nome, cognome, email, username, telefono, Instagram, livello, data/sesso/luogo di nascita, avatar URL |
| `SPORT` | `nome_sport` (PK), descrizione, regole |
| `ZONA` | `nome_quartiere` (PK), CAP, citta |
| `CAMPO` | `id_campo` (PK), nome, via, immagine URL, tariffa oraria, stato, `nome_quartiere` (FK) |
| `GRUPPO` | `id_gruppo` (PK), nome, max giocatori |
| `POST_PARTITA` | `id_post_partita` (PK), titolo, stato, data/ora, descrizione opzionale, eta, posti, `codice_fiscale`/`id_campo`/`nome_sport`/`id_gruppo` (FK) |
| `ISCRIZIONE` | `id_iscrizione` (PK tecnico), data, stato, nota privata opzionale, reazione legacy, `codice_fiscale`/`id_post_partita`/`id_gruppo` (FK) |
| `COMMENTO_POST` | `id_commento` (PK), tipo, contenuto opzionale, reazione opzionale, data, `id_post_partita`/`codice_fiscale` (FK) |
| `REAZIONE_POST` | `id_post_partita` + `codice_fiscale` (PK composta), emoji, data |
| `RECENSIONE_CAMPO` | `id_recensione_campo` (PK), voto, descrizione, `codice_fiscale`/`id_campo` (FK) |
| `CHAT` | `id_chat` (PK), data creazione |
| `PARTECIPA` | `id_chat` + `codice_fiscale` (PK composta e FK) |
| `MESSAGGIO` | `id_messaggio` (PK), testo, data/ora, `codice_fiscale`/`id_chat` (FK) |
| `SEGUE` | `codice_fiscale_seguace` + `codice_fiscale_seguito` (PK composta e FK) |

Le password sono gestite da Supabase Auth e non sono memorizzate nella tabella `UTENTE`. Le immagini di profilo e dei campi sono URL pubblici di Supabase Storage, non dati binari nelle tabelle.

## Diagramma ER

```mermaid
erDiagram
  UTENTE {
    text codice_fiscale PK
    text username UK
    text email UK
    text nome
    text cognome
    text avatar_url
  }
  SPORT {
    text nome_sport PK
    text descrizione
    text regole
  }
  ZONA {
    text nome_quartiere PK
    text cap
    text citta
  }
  CAMPO {
    bigint id_campo PK
    text nome
    text via
    text immagine
    numeric tariffa_oraria
    boolean chiuso_o_aperto
    text nome_quartiere FK
  }
  GRUPPO {
    bigint id_gruppo PK
    text nome
    integer max_giocatori
  }
  POST_PARTITA {
    bigint id_post_partita PK
    text titolo
    text descrizione "opzionale"
    text stato
    date data_partita
    time ora_partita
    text codice_fiscale FK
    bigint id_campo FK
    text nome_sport FK
    bigint id_gruppo FK
  }
  ISCRIZIONE {
    bigint id_iscrizione PK
    text codice_fiscale FK
    bigint id_post_partita FK
    bigint id_gruppo FK
    text stato
    text commento
  }
  COMMENTO_POST {
    bigint id_commento PK
    bigint id_post_partita FK
    text codice_fiscale FK
    text tipo
    text contenuto "opzionale per le attivita di reazione"
    text reazione "opzionale"
    timestamptz data_creato
  }
  REAZIONE_POST {
    bigint id_post_partita PK
    text codice_fiscale PK
    text reazione
    timestamptz data_creato
  }
  RECENSIONE_CAMPO {
    bigint id_recensione_campo PK
    text codice_fiscale FK
    bigint id_campo FK
    smallint voto
    text descrizione
  }
  CHAT {
    bigint id_chat PK
    timestamptz data_creazione
  }
  PARTECIPA {
    bigint id_chat PK
    text codice_fiscale PK
  }
  MESSAGGIO {
    bigint id_messaggio PK
    bigint id_chat FK
    text codice_fiscale FK
    text testo
    timestamptz data_ora
  }
  SEGUE {
    text codice_fiscale_seguace PK
    text codice_fiscale_seguito PK
  }

  UTENTE ||--o{ POST_PARTITA : organizza
  SPORT ||--o{ POST_PARTITA : classifica
  CAMPO ||--o{ POST_PARTITA : ospita
  ZONA ||--o{ CAMPO : contiene
  GRUPPO o|--|| POST_PARTITA : squadra
  UTENTE ||--o{ ISCRIZIONE : effettua
  POST_PARTITA ||--o{ ISCRIZIONE : riceve
  GRUPPO ||--o{ ISCRIZIONE : raccoglie
  UTENTE ||--o{ COMMENTO_POST : scrive
  POST_PARTITA ||--o{ COMMENTO_POST : riceve
  UTENTE ||--o{ REAZIONE_POST : esprime
  POST_PARTITA ||--o{ REAZIONE_POST : riceve
  UTENTE ||--o{ RECENSIONE_CAMPO : scrive
  CAMPO ||--o{ RECENSIONE_CAMPO : riceve
  UTENTE ||--o{ PARTECIPA : prende_parte
  CHAT ||--o{ PARTECIPA : include
  CHAT ||--o{ MESSAGGIO : contiene
  UTENTE ||--o{ MESSAGGIO : invia
  UTENTE ||--o{ SEGUE : segue
  UTENTE ||--o{ SEGUE : seguito_da
```

### Relazioni e cardinalita

- Un utente puo pubblicare zero o molte partite; ogni partita ha un solo organizzatore.
- Ogni partita usa un solo sport e un solo campo; uno sport o un campo puo comparire in molte partite.
- Una zona contiene zero o molti campi; ogni campo appartiene a una zona.
- Utente e partita sono in relazione N:M tramite `ISCRIZIONE`. Un utente puo iscriversi a molte partite e una partita puo avere molti iscritti; la coppia utente-partita e univoca.
- Utente e chat sono in relazione N:M tramite `PARTECIPA`; i messaggi sono collegati a una chat e al loro mittente.
- Il follow e una relazione N:M ricorsiva tra utenti, realizzata da `SEGUE`.
- `COMMENTO_POST`, `REAZIONE_POST` e `RECENSIONE_CAMPO` sono entita associative tra utente e post/campo. `COMMENTO_POST` distingue i commenti testuali dalle attivita di reazione tramite `tipo`; una reazione ha l'emoji valorizzata e il contenuto testuale nullo. `REAZIONE_POST` mantiene conteggi e selezione e impone una sola reazione per utente e post. Ogni utente puo invece scrivere piu commenti testuali allo stesso post.
- Un post ha un gruppo; un gruppo e associato al massimo a un post (vincolo univoco). La creazione applicativa crea entrambe le entita nella stessa transazione.

### Entita debole e N:M

`PARTECIPA` e l'entita associativa debole del modello: una riga non esiste senza una chat e un utente, non ha un identificatore autonomo e usa la chiave composta `(id_chat, codice_fiscale)` derivata dalle due entita proprietarie. Anche `ISCRIZIONE` dipende da utente e partita; la coppia `(codice_fiscale, id_post_partita)` e resa univoca dal vincolo `iscrizione_utente_partita_unique`, mentre `id_iscrizione` e una chiave tecnica per le funzioni. Il modello include piu di due relazioni N:M: iscrizioni utente-partita, partecipazione utente-chat e follow utente-utente.

## Pagine dell'app

La PWA organizza il modello in piu di tre schermate: feed partite (`/fyp`), ricerca giocatori (`/people`), profilo/connessioni (`/profile`), inbox/chat (`/chats`, `/chat/:username`) e impostazioni (`/settings`).
