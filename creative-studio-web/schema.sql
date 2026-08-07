-- Schema Postgres per Creative Studio Web
-- Esegui questo file una volta sul database collegato (Neon/Vercel Postgres)
-- prima del primo deploy: es. tramite l'SQL editor di Neon, o
--   psql "$DATABASE_URL" -f schema.sql

create extension if not exists "pgcrypto";

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  client text not null,
  project text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client, project)
);

create table if not exists kickoffs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  objectives text[] not null default '{}',
  audience_description text default '',
  audience_demographics text default '',
  pain_points text[] not null default '{}',
  brand_tone text default '',
  brand_constraints text[] not null default '{}',
  competitors text[] not null default '{}',
  source_document text,
  notes text
);

create table if not exists briefs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  kickoff_id uuid not null references kickoffs(id),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  key_message text default '',
  formats_requested text[] not null default '{}',
  mandatory_elements text[] not null default '{}',
  forbidden_elements text[] not null default '{}',
  visual_references text[] not null default '{}',
  brand_colors text[] not null default '{}',
  brand_fonts text[] not null default '{}',
  notes text
);

create table if not exists variant_families (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  brief_id uuid not null references briefs(id),
  name text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists variants (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references variant_families(id) on delete cascade,
  name text not null,
  visual_direction text default '',
  format text not null check (format in ('1:1', '4:5', '9:16', 'carousel')),
  created_at timestamptz not null default now()
);

create table if not exists prompts (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references variants(id) on delete cascade,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  prompt_text text not null,
  subject text default '',
  composition text default '',
  style text default '',
  lighting text default '',
  background text default '',
  palette text default '',
  overlay_text text,
  text_position text,
  text_style text,
  avoid text default '',
  status text not null default 'draft'
    check (status in ('draft', 'exported', 'generated', 'approved', 'rejected'))
);

create table if not exists results (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  uploaded_at timestamptz not null default now(),
  blob_url text not null,
  approved boolean,
  notes text
);

create index if not exists idx_kickoffs_project on kickoffs(project_id);
create index if not exists idx_briefs_project on briefs(project_id);
create index if not exists idx_families_project on variant_families(project_id);
create index if not exists idx_variants_family on variants(family_id);
create index if not exists idx_prompts_variant on prompts(variant_id);
create index if not exists idx_results_prompt on results(prompt_id);
