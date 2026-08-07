import { neon } from '@neondatabase/serverless';

// DATABASE_URL viene fornita automaticamente da Vercel quando colleghi
// un database Postgres (Neon) al progetto. In locale, va impostata a mano
// in .env.local (vedi .env.example).
function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL non impostata. Collega un database Postgres (Neon) al progetto Vercel, ' +
      'oppure impostala in .env.local per lo sviluppo locale.'
    );
  }
  return neon(url);
}

export const sql = getSql;
