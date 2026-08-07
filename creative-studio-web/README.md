# Creative Studio Web

Versione web (Next.js) del tool per creare knowledge base cliente/progetto e
comporre prompt strutturati per Nano Banana (Gemini) — sostituisce la CLI
Python del repo `creativeimage-main`, pensata per essere pubblicata su
Vercel.

## Stack

- **Next.js** (App Router) — frontend + API routes
- **Postgres** (via Neon, integrazione Vercel) — dati strutturati (kickoff,
  brief, famiglie, varianti, prompt)
- **Vercel Blob** — storage delle immagini caricate manualmente dopo la
  generazione su Gemini

## Flusso

Identico alla CLI: Kickoff → Brief → Famiglie di varianti → Varianti →
Genera prompt (esportato pronto da copiare) → carica l'immagine generata a
mano su Gemini/Nano Banana e riagganciala al prompt.

## File principali

```
schema.sql                  Schema del database (da eseguire una volta, vedi DEPLOY.md)
lib/db.ts                   Connessione al database (Neon)
lib/project.ts               Query per leggere/scrivere un progetto completo
lib/prompt.ts                Compositore di prompt (stesso output della CLI Python)
lib/types.ts                 Tipi TypeScript condivisi
app/api/projects/...         API routes (create progetto, kickoff, brief, famiglie, varianti, prompt, risultati)
app/page.tsx                  Home: lista progetti + creazione
app/[client]/[project]/page.tsx  Dashboard del progetto (tutte le fasi)
```

## Deploy

Vedi [DEPLOY.md](DEPLOY.md) per la guida passo-passo (GitHub → Vercel →
Postgres → Blob → primo deploy).

## Sviluppo locale

```bash
npm install
cp .env.example .env.local   # poi incolla le variabili vere (vercel env pull .env.local)
npm run dev
```
