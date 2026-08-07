import { sql } from './db';
import type { ProjectFull, VariantFamily, Variant, Prompt } from './types';

export async function getProjectRow(client: string, project: string) {
  const db = sql();
  const rows = await db`
    select * from projects where client = ${client} and project = ${project}
  `;
  return rows[0] ?? null;
}

export async function requireProjectId(client: string, project: string): Promise<string> {
  const row = await getProjectRow(client, project);
  if (!row) {
    throw new Error(`Progetto non trovato: ${client}/${project}`);
  }
  return row.id as string;
}

export async function getProjectFull(client: string, project: string): Promise<ProjectFull | null> {
  const db = sql();
  const projectRow = await getProjectRow(client, project);
  if (!projectRow) return null;

  const [kickoffRows, briefRows, familyRows, variantRows, promptRows, resultRows] = await Promise.all([
    db`select * from kickoffs where project_id = ${projectRow.id} order by created_at desc limit 1`,
    db`select * from briefs where project_id = ${projectRow.id} order by version desc limit 1`,
    db`select * from variant_families where project_id = ${projectRow.id} order by created_at asc`,
    db`select v.* from variants v
         join variant_families f on v.family_id = f.id
         where f.project_id = ${projectRow.id} order by v.created_at asc`,
    db`select p.* from prompts p
         join variants v on p.variant_id = v.id
         join variant_families f on v.family_id = f.id
         where f.project_id = ${projectRow.id} order by p.created_at asc`,
    db`select r.* from results r
         join prompts p on r.prompt_id = p.id
         join variants v on p.variant_id = v.id
         join variant_families f on v.family_id = f.id
         where f.project_id = ${projectRow.id} order by r.uploaded_at asc`,
  ]);

  const promptsByVariant = new Map<string, Prompt[]>();
  for (const p of promptRows) {
    const results = resultRows
      .filter((r) => r.prompt_id === p.id)
      .map((r) => ({
        id: r.id,
        prompt_id: r.prompt_id,
        uploaded_at: r.uploaded_at,
        blob_url: r.blob_url,
        approved: r.approved,
        notes: r.notes,
      }));
    const prompt: Prompt = {
      id: p.id,
      variant_id: p.variant_id,
      version: p.version,
      created_at: p.created_at,
      prompt_text: p.prompt_text,
      subject: p.subject,
      composition: p.composition,
      style: p.style,
      lighting: p.lighting,
      background: p.background,
      palette: p.palette,
      overlay_text: p.overlay_text,
      text_position: p.text_position,
      text_style: p.text_style,
      avoid: p.avoid,
      status: p.status,
      results,
    };
    const list = promptsByVariant.get(p.variant_id) ?? [];
    list.push(prompt);
    promptsByVariant.set(p.variant_id, list);
  }

  const variantsByFamily = new Map<string, Variant[]>();
  for (const v of variantRows) {
    const variant: Variant = {
      id: v.id,
      family_id: v.family_id,
      name: v.name,
      visual_direction: v.visual_direction,
      format: v.format,
      created_at: v.created_at,
      prompts: promptsByVariant.get(v.id) ?? [],
    };
    const list = variantsByFamily.get(v.family_id) ?? [];
    list.push(variant);
    variantsByFamily.set(v.family_id, list);
  }

  const families: VariantFamily[] = familyRows.map((f) => ({
    id: f.id,
    project_id: f.project_id,
    brief_id: f.brief_id,
    name: f.name,
    description: f.description,
    created_at: f.created_at,
    variants: variantsByFamily.get(f.id) ?? [],
  }));

  return {
    id: projectRow.id,
    client: projectRow.client,
    project: projectRow.project,
    created_at: projectRow.created_at,
    updated_at: projectRow.updated_at,
    kickoff: kickoffRows[0]
      ? {
          id: kickoffRows[0].id,
          project_id: kickoffRows[0].project_id,
          created_at: kickoffRows[0].created_at,
          objectives: kickoffRows[0].objectives,
          audience_description: kickoffRows[0].audience_description,
          audience_demographics: kickoffRows[0].audience_demographics,
          pain_points: kickoffRows[0].pain_points,
          brand_tone: kickoffRows[0].brand_tone,
          brand_constraints: kickoffRows[0].brand_constraints,
          competitors: kickoffRows[0].competitors,
          source_document: kickoffRows[0].source_document,
          notes: kickoffRows[0].notes,
        }
      : null,
    brief: briefRows[0]
      ? {
          id: briefRows[0].id,
          project_id: briefRows[0].project_id,
          kickoff_id: briefRows[0].kickoff_id,
          version: briefRows[0].version,
          created_at: briefRows[0].created_at,
          key_message: briefRows[0].key_message,
          formats_requested: briefRows[0].formats_requested,
          mandatory_elements: briefRows[0].mandatory_elements,
          forbidden_elements: briefRows[0].forbidden_elements,
          visual_references: briefRows[0].visual_references,
          brand_colors: briefRows[0].brand_colors,
          brand_fonts: briefRows[0].brand_fonts,
          notes: briefRows[0].notes,
        }
      : null,
    variant_families: families,
  };
}
