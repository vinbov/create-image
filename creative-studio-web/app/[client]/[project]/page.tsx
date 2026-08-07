'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import type { ProjectFull, MetaFormat, Variant, VariantFamily } from '@/lib/types';

const FORMATS: MetaFormat[] = ['1:1', '4:5', '9:16', 'carousel'];

function listField(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ client: string; project: string }>;
}) {
  const { client, project } = use(params);
  const [data, setData] = useState<ProjectFull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Errore nel caricamento');
      setData(json.project);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, project]);

  if (loading) return <main className="max-w-4xl mx-auto p-8">Carico...</main>;
  if (error || !data)
    return (
      <main className="max-w-4xl mx-auto p-8">
        <p className="text-red-600">{error || 'Progetto non trovato'}</p>
        <Link href="/" className="text-blue-600 underline text-sm">
          ← Torna alla lista
        </Link>
      </main>
    );

  return (
    <main className="max-w-4xl mx-auto p-8 space-y-10">
      <div>
        <Link href="/" className="text-blue-600 underline text-sm">
          ← Tutti i progetti
        </Link>
        <h1 className="text-2xl font-semibold mt-2">
          {data.client} / {data.project}
        </h1>
      </div>

      <KickoffSection client={client} project={project} kickoff={data.kickoff} onSaved={load} />

      {data.kickoff && (
        <BriefSection client={client} project={project} brief={data.brief} onSaved={load} />
      )}

      {data.brief && (
        <FamiliesSection
          client={client}
          project={project}
          families={data.variant_families}
          onSaved={load}
        />
      )}
    </main>
  );
}

// ---------------------------------------------------------------- Kickoff --

function KickoffSection({
  client,
  project,
  kickoff,
  onSaved,
}: {
  client: string;
  project: string;
  kickoff: ProjectFull['kickoff'];
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(!kickoff);
  const [objectives, setObjectives] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/kickoff`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            objectives: listField(objectives),
            audience_description: audience,
            brand_tone: tone,
            competitors: listField(competitors),
            notes,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setEditing(false);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="border rounded p-5">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold">1. Kickoff</h2>
        {kickoff && !editing && (
          <button className="text-sm text-blue-600 underline" onClick={() => setEditing(true)}>
            Aggiorna
          </button>
        )}
      </div>

      {!editing && kickoff && (
        <div className="text-sm space-y-1 text-gray-700">
          <p><strong>Obiettivi:</strong> {kickoff.objectives.join(', ') || '—'}</p>
          <p><strong>Target:</strong> {kickoff.audience_description || '—'}</p>
          <p><strong>Tono:</strong> {kickoff.brand_tone || '—'}</p>
          <p><strong>Competitor:</strong> {kickoff.competitors.join(', ') || '—'}</p>
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="space-y-3">
          <Field label="Obiettivi (separati da virgola)">
            <input className="input" value={objectives} onChange={(e) => setObjectives(e.target.value)} />
          </Field>
          <Field label="Target audience">
            <input className="input" value={audience} onChange={(e) => setAudience(e.target.value)} />
          </Field>
          <Field label="Tono di voce">
            <input className="input" value={tone} onChange={(e) => setTone(e.target.value)} />
          </Field>
          <Field label="Competitor (separati da virgola)">
            <input className="input" value={competitors} onChange={(e) => setCompetitors(e.target.value)} />
          </Field>
          <Field label="Note">
            <textarea className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          {err && <p className="text-red-600 text-sm">{err}</p>}
          <button disabled={saving} className="btn">{saving ? 'Salvo...' : 'Salva kickoff'}</button>
        </form>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ Brief --

function BriefSection({
  client,
  project,
  brief,
  onSaved,
}: {
  client: string;
  project: string;
  brief: ProjectFull['brief'];
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(!brief);
  const [keyMessage, setKeyMessage] = useState('');
  const [formats, setFormats] = useState<MetaFormat[]>([]);
  const [mandatory, setMandatory] = useState('');
  const [forbidden, setForbidden] = useState('');
  const [colors, setColors] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function toggleFormat(f: MetaFormat) {
    setFormats((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/brief`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            key_message: keyMessage,
            formats_requested: formats,
            mandatory_elements: listField(mandatory),
            forbidden_elements: listField(forbidden),
            brand_colors: listField(colors),
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setEditing(false);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="border rounded p-5">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold">2. Brief creativo</h2>
        {brief && !editing && (
          <button className="text-sm text-blue-600 underline" onClick={() => setEditing(true)}>
            Nuova versione
          </button>
        )}
      </div>

      {!editing && brief && (
        <div className="text-sm space-y-1 text-gray-700">
          <p><strong>Messaggio chiave (v{brief.version}):</strong> {brief.key_message || '—'}</p>
          <p><strong>Formati:</strong> {brief.formats_requested.join(', ') || '—'}</p>
          <p><strong>Colori brand:</strong> {brief.brand_colors.join(', ') || '—'}</p>
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="space-y-3">
          <Field label="Messaggio chiave">
            <input className="input" value={keyMessage} onChange={(e) => setKeyMessage(e.target.value)} />
          </Field>
          <Field label="Formati richiesti">
            <div className="flex gap-3">
              {FORMATS.map((f) => (
                <label key={f} className="text-sm flex items-center gap-1">
                  <input type="checkbox" checked={formats.includes(f)} onChange={() => toggleFormat(f)} />
                  {f}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Elementi obbligatori (separati da virgola)">
            <input className="input" value={mandatory} onChange={(e) => setMandatory(e.target.value)} />
          </Field>
          <Field label="Elementi vietati (separati da virgola)">
            <input className="input" value={forbidden} onChange={(e) => setForbidden(e.target.value)} />
          </Field>
          <Field label="Colori brand (es. #2E8B8B, #FFFFFF)">
            <input className="input" value={colors} onChange={(e) => setColors(e.target.value)} />
          </Field>
          {err && <p className="text-red-600 text-sm">{err}</p>}
          <button disabled={saving} className="btn">{saving ? 'Salvo...' : 'Salva brief'}</button>
        </form>
      )}
    </section>
  );
}

// --------------------------------------------------------------- Families --

function FamiliesSection({
  client,
  project,
  families,
  onSaved,
}: {
  client: string;
  project: string;
  families: VariantFamily[];
  onSaved: () => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function addFamily(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/families`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setName('');
      setDescription('');
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="border rounded p-5 space-y-6">
      <h2 className="font-semibold">3. Famiglie di varianti</h2>

      {families.map((family) => (
        <FamilyCard key={family.id} client={client} project={project} family={family} onSaved={onSaved} />
      ))}

      <form onSubmit={addFamily} className="space-y-3 border-t pt-4">
        <p className="text-sm font-medium">Nuova famiglia</p>
        <Field label="Nome (es. Angle emotivo)">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Descrizione">
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={saving} className="btn">{saving ? 'Creo...' : 'Aggiungi famiglia'}</button>
      </form>
    </section>
  );
}

function FamilyCard({
  client,
  project,
  family,
  onSaved,
}: {
  client: string;
  project: string;
  family: VariantFamily;
  onSaved: () => void;
}) {
  const [showAddVariant, setShowAddVariant] = useState(false);
  const [name, setName] = useState('');
  const [format, setFormat] = useState<MetaFormat>('1:1');
  const [visualDirection, setVisualDirection] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function addVariant(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/variants`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ family_id: family.id, name, format, visual_direction: visualDirection }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setName('');
      setVisualDirection('');
      setShowAddVariant(false);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-gray-50 rounded p-4 space-y-3">
      <p className="font-medium">
        {family.name} <span className="text-gray-400 text-xs">{family.description}</span>
      </p>

      {family.variants.map((variant) => (
        <VariantCard key={variant.id} client={client} project={project} variant={variant} onSaved={onSaved} />
      ))}

      {!showAddVariant ? (
        <button className="text-sm text-blue-600 underline" onClick={() => setShowAddVariant(true)}>
          + Aggiungi variante
        </button>
      ) : (
        <form onSubmit={addVariant} className="space-y-2 border-t pt-3">
          <Field label="Nome variante">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Formato">
            <select className="input" value={format} onChange={(e) => setFormat(e.target.value as MetaFormat)}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </Field>
          <Field label="Direzione visiva">
            <input className="input" value={visualDirection} onChange={(e) => setVisualDirection(e.target.value)} />
          </Field>
          {err && <p className="text-red-600 text-sm">{err}</p>}
          <button disabled={saving} className="btn">{saving ? 'Creo...' : 'Salva variante'}</button>
        </form>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Variant --

function VariantCard({
  client,
  project,
  variant,
  onSaved,
}: {
  client: string;
  project: string;
  variant: Variant;
  onSaved: () => void;
}) {
  const [showPromptForm, setShowPromptForm] = useState(false);
  const [fields, setFields] = useState({
    subject: variant.visual_direction || '',
    composition: '',
    style: '',
    lighting: '',
    background: '',
    palette: '',
    text: '',
    text_position: '',
    text_style: '',
    website_url: '',
    ad_copy: '',
    avoid: '',
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function setF<K extends keyof typeof fields>(key: K, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/prompts`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ variant_id: variant.id, ...fields }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setShowPromptForm(false);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border rounded p-3 bg-white space-y-2">
      <p className="text-sm font-medium">
        {variant.name} <span className="text-gray-400">[{variant.format}]</span>
      </p>

      {variant.prompts.map((prompt) => (
        <PromptCard key={prompt.id} client={client} project={project} prompt={prompt} onSaved={onSaved} />
      ))}

      {!showPromptForm ? (
        <button className="text-sm text-blue-600 underline" onClick={() => setShowPromptForm(true)}>
          + Genera prompt
        </button>
      ) : (
        <form onSubmit={generate} className="space-y-2 border-t pt-3 text-sm">
          <Field label="Soggetto"><input className="input" value={fields.subject} onChange={(e) => setF('subject', e.target.value)} /></Field>
          <Field label="Composizione"><input className="input" value={fields.composition} onChange={(e) => setF('composition', e.target.value)} /></Field>
          <Field label="Stile visivo"><input className="input" value={fields.style} onChange={(e) => setF('style', e.target.value)} /></Field>
          <Field label="Illuminazione"><input className="input" value={fields.lighting} onChange={(e) => setF('lighting', e.target.value)} /></Field>
          <Field label="Ambientazione"><input className="input" value={fields.background} onChange={(e) => setF('background', e.target.value)} /></Field>
          <Field label="Palette colori"><input className="input" value={fields.palette} onChange={(e) => setF('palette', e.target.value)} /></Field>
          <Field label="Testo nell'immagine (opzionale)"><input className="input" value={fields.text} onChange={(e) => setF('text', e.target.value)} /></Field>
          <Field label="URL landing/sito"><input className="input" value={fields.website_url} onChange={(e) => setF('website_url', e.target.value)} /></Field>
          <Field label="Copy ads"><textarea className="input" rows={4} value={fields.ad_copy} onChange={(e) => setF('ad_copy', e.target.value)} /></Field>
          <Field label="Da evitare"><input className="input" value={fields.avoid} onChange={(e) => setF('avoid', e.target.value)} /></Field>
          {err && <p className="text-red-600">{err}</p>}
          <button disabled={saving} className="btn">{saving ? 'Genero...' : 'Genera prompt'}</button>
        </form>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- Prompt --

function PromptCard({
  client,
  project,
  prompt,
  onSaved,
}: {
  client: string;
  project: string;
  prompt: Variant['prompts'][number];
  onSaved: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [approved, setApproved] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function copy() {
    await navigator.clipboard.writeText(prompt.prompt_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function uploadResult(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const form = new FormData();
      form.append('prompt_id', prompt.id);
      form.append('file', file);
      if (approved) form.append('approved', approved);
      if (notes) form.append('notes', notes);
      const res = await fetch(
        `/api/projects/${encodeURIComponent(client)}/${encodeURIComponent(project)}/results`,
        { method: 'POST', body: form }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setFile(null);
      setNotes('');
      setApproved('');
      setShowUpload(false);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="bg-gray-50 rounded p-3 text-xs space-y-2">
      <div className="flex justify-between items-center">
        <span className="font-medium">Prompt v{prompt.version} — status: {prompt.status}</span>
        <button onClick={copy} className="text-blue-600 underline">
          {copied ? 'Copiato!' : 'Copia'}
        </button>
      </div>
      <pre className="whitespace-pre-wrap bg-white border rounded p-2">{prompt.prompt_text}</pre>

      {prompt.results.map((r) => (
        <div key={r.id} className="flex items-center gap-2">
          <a href={r.blob_url} target="_blank" rel="noreferrer">
            <img src={r.blob_url} alt="risultato" className="h-16 rounded border" />
          </a>
          <span>{r.approved === true ? '✅ approvata' : r.approved === false ? '❌ scartata' : 'da valutare'}</span>
        </div>
      ))}

      {!showUpload ? (
        <button className="text-blue-600 underline" onClick={() => setShowUpload(true)}>
          + Carica immagine generata
        </button>
      ) : (
        <form onSubmit={uploadResult} className="space-y-2 border-t pt-2">
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <select className="input" value={approved} onChange={(e) => setApproved(e.target.value)}>
            <option value="">Da valutare</option>
            <option value="true">Approvata</option>
            <option value="false">Scartata</option>
          </select>
          <input className="input" placeholder="Note" value={notes} onChange={(e) => setNotes(e.target.value)} />
          {err && <p className="text-red-600">{err}</p>}
          <button disabled={uploading || !file} className="btn">{uploading ? 'Carico...' : 'Salva risultato'}</button>
        </form>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Field --

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-gray-600 block mb-1">{label}</span>
      {children}
    </label>
  );
}
