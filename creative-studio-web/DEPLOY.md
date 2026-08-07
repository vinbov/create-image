# Deploy su Vercel — guida passo-passo

Nessuna protezione/login è configurata (scelta esplicita): l'URL finale sarà
raggiungibile da chiunque abbia il link. Contiene dati reali di clienti — se
in futuro vuoi aggiungere una password condivisa, è una modifica veloce.

## Prerequisiti

- Un account [GitHub](https://github.com) (gratuito)
- Un account [Vercel](https://vercel.com) (gratuito, puoi accedere anche con GitHub)
- Git installato sul tuo PC (di solito già presente su Windows con Git Bash)

## 1. Carica il codice su GitHub

Nella cartella `creative-studio-web`:

```bash
git add -A
git commit -m "Prima versione Creative Studio Web"
```

Poi crea un nuovo repository vuoto su [github.com/new](https://github.com/new)
(es. `creative-studio-web`, puoi tenerlo privato) e collega il repo locale
seguendo le istruzioni che GitHub mostra dopo la creazione, tipo:

```bash
git remote add origin https://github.com/TUO-UTENTE/creative-studio-web.git
git branch -M main
git push -u origin main
```

## 2. Importa il progetto su Vercel

1. Vai su [vercel.com/new](https://vercel.com/new)
2. Scegli "Import Git Repository" e seleziona il repo appena creato
3. Framework Preset: Vercel lo rileva da solo come **Next.js** — lascia i
   valori di default
4. Non premere ancora "Deploy": prima serve collegare il database (punto 3),
   altrimenti il primo deploy funziona ma l'app darà errore appena provi a
   creare un progetto

## 3. Aggiungi il database (Postgres via Neon)

1. Nella pagina del tuo progetto Vercel, vai su **Storage** → **Create Database**
2. Scegli **Postgres** (integrazione Neon, marketplace Vercel) → segui il
   wizard, region vicina a te (es. Frankfurt/eu-central)
3. Una volta creato, Vercel collega automaticamente la variabile d'ambiente
   `DATABASE_URL` al progetto — non serve copiarla a mano

## 4. Aggiungi lo storage immagini (Vercel Blob)

1. Sempre in **Storage** → **Create Database** → scegli **Blob**
2. Anche qui, Vercel imposta da solo la variabile `BLOB_READ_WRITE_TOKEN`

## 5. Crea le tabelle nel database

Il file `schema.sql` nella root del progetto contiene tutte le tabelle. Il
modo più semplice: dalla dashboard Vercel → **Storage** → il tuo database →
scheda **Query** (query editor integrato di Neon) → incolla tutto il
contenuto di `schema.sql` → esegui.

In alternativa, da terminale (se hai `psql` installato):

```bash
vercel env pull .env.local
psql "$(grep DATABASE_URL .env.local | cut -d '=' -f2- | tr -d '\"')" -f schema.sql
```

## 6. Fai il deploy

Se non l'hai già fatto al punto 2, ora premi **Deploy** sulla dashboard
Vercel. Ogni `git push` successivo su `main` farà un nuovo deploy
automatico.

## 7. Primo test

Apri l'URL che Vercel ti assegna (tipo `https://creative-studio-web-xxxx.vercel.app`):

1. Crea un progetto di prova (cliente/progetto)
2. Compila kickoff → brief → aggiungi una famiglia → una variante → genera
   un prompt
3. Copia il prompt, incollalo su Gemini (Nano Banana), scarica l'immagine
   risultante e ricaricala nella sezione "Carica immagine generata"

Se qualcosa non va al primo test, il messaggio d'errore mostrato in pagina
di solito indica già la causa (es. variabile d'ambiente mancante — verifica
che Storage → Postgres e Storage → Blob risultino entrambi "Connected" al
progetto).

## Sviluppo in locale (opzionale)

```bash
npm install
cp .env.example .env.local   # poi incolla i valori veri da Vercel (vercel env pull .env.local)
npm run dev
```
