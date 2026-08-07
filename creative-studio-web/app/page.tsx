'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ProjectSummary } from '@/lib/types';

export default function HomePage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [client, setClient] = useState('');
  const [project, setProject] = useState('');
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore nel caricamento');
      setProjects(data.projects);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client, project }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore nella creazione');
      setClient('');
      setProject('');
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-1">Creative Studio</h1>
      <p className="text-sm text-gray-500 mb-8">
        Knowledge base per cliente/progetto — kickoff → brief → varianti → prompt per Nano Banana / Gemini.
      </p>

      <form onSubmit={createProject} className="flex gap-2 mb-8 flex-wrap">
        <input
          className="border rounded px-3 py-2 flex-1 min-w-[160px]"
          placeholder="Cliente (es. fisiomove)"
          value={client}
          onChange={(e) => setClient(e.target.value)}
          required
        />
        <input
          className="border rounded px-3 py-2 flex-1 min-w-[160px]"
          placeholder="Progetto (es. lancio-2026)"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          required
        />
        <button
          type="submit"
          disabled={creating}
          className="bg-black text-white rounded px-4 py-2 disabled:opacity-50"
        >
          {creating ? 'Creo...' : 'Nuovo progetto'}
        </button>
      </form>

      {error && <p className="text-red-600 mb-4 text-sm">{error}</p>}

      {loading ? (
        <p className="text-gray-500">Carico...</p>
      ) : projects.length === 0 ? (
        <p className="text-gray-500">Nessun progetto ancora. Creane uno sopra.</p>
      ) : (
        <ul className="divide-y border rounded">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/${encodeURIComponent(p.client)}/${encodeURIComponent(p.project)}`}
                className="flex justify-between px-4 py-3 hover:bg-gray-50"
              >
                <span>
                  <strong>{p.client}</strong> / {p.project}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(p.updated_at).toLocaleString('it-IT')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
