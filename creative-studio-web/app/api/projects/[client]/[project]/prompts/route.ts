import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getProjectFull, getProjectRow } from '@/lib/project';
import { composePrompt } from '@/lib/prompt';
import type { MetaFormat } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ client: string; project: string }> }
) {
  try {
    const { client, project } = await params;
    const projectRow = await getProjectRow(decodeURIComponent(client), decodeURIComponent(project));
    if (!projectRow) {
      return NextResponse.json({ error: 'Progetto non trovato' }, { status: 404 });
    }
    const db = sql();

    const body = await req.json();
    const variantId = String(body.variant_id || '').trim();
    if (!variantId) {
      return NextResponse.json({ error: 'variant_id è obbligatorio' }, { status: 400 });
    }

    const variantRows = await db`select * from variants where id = ${variantId}`;
    if (variantRows.length === 0) {
      return NextResponse.json({ error: 'Variante non trovata' }, { status: 404 });
    }
    const variant = variantRows[0];
    const projectData = await getProjectFull(decodeURIComponent(client), decodeURIComponent(project));

    const fields = {
      subject: body.subject || variant.visual_direction || '',
      composition: body.composition || '',
      style: body.style || '',
      lighting: body.lighting || '',
      background: body.background || '',
      palette: body.palette || '',
      text: body.text || null,
      textPosition: body.text_position || null,
      textStyle: body.text_style || null,
      avoid: body.avoid || '',
    };

    const promptText = composePrompt(projectRow.client, variant.format as MetaFormat, fields, {
      kickoff: projectData?.kickoff
        ? {
            objectives: projectData.kickoff.objectives ?? [],
            audienceDescription: projectData.kickoff.audience_description ?? '',
            brandTone: projectData.kickoff.brand_tone ?? '',
            competitors: projectData.kickoff.competitors ?? [],
            notes: projectData.kickoff.notes ?? null,
          }
        : null,
      brief: projectData?.brief
        ? {
            keyMessage: projectData.brief.key_message ?? '',
            formatsRequested: projectData.brief.formats_requested ?? [],
            mandatoryElements: projectData.brief.mandatory_elements ?? [],
            forbiddenElements: projectData.brief.forbidden_elements ?? [],
            brandColors: projectData.brief.brand_colors ?? [],
            brandFonts: projectData.brief.brand_fonts ?? [],
            notes: projectData.brief.notes ?? null,
          }
        : null,
      websiteUrl: typeof body.website_url === 'string' ? body.website_url.trim() || null : null,
      adCopy: typeof body.ad_copy === 'string' ? body.ad_copy.trim() || null : null,
    });

    const countRows = await db`select count(*) as n from prompts where variant_id = ${variantId}`;
    const nextVersion = Number(countRows[0].n) + 1;

    const rows = await db`
      insert into prompts (
        variant_id, version, prompt_text, subject, composition, style,
        lighting, background, palette, overlay_text, text_position, text_style,
        avoid, status
      ) values (
        ${variantId}, ${nextVersion}, ${promptText},
        ${fields.subject}, ${fields.composition}, ${fields.style},
        ${fields.lighting}, ${fields.background}, ${fields.palette},
        ${fields.text}, ${fields.textPosition}, ${fields.textStyle},
        ${fields.avoid}, 'exported'
      )
      returning *
    `;
    await db`update projects set updated_at = now() where id = ${projectRow.id}`;
    return NextResponse.json({ prompt: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
