import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { requireProjectId } from '@/lib/project';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ client: string; project: string }> }
) {
  try {
    const { client, project } = await params;
    const projectId = await requireProjectId(decodeURIComponent(client), decodeURIComponent(project));
    const body = await req.json();
    const db = sql();
    const rows = await db`
      insert into kickoffs (
        project_id, objectives, audience_description, audience_demographics,
        pain_points, brand_tone, brand_constraints, competitors, source_document, notes
      ) values (
        ${projectId},
        ${body.objectives || []},
        ${body.audience_description || ''},
        ${body.audience_demographics || ''},
        ${body.pain_points || []},
        ${body.brand_tone || ''},
        ${body.brand_constraints || []},
        ${body.competitors || []},
        ${body.source_document || null},
        ${body.notes || null}
      )
      returning *
    `;
    await db`update projects set updated_at = now() where id = ${projectId}`;
    return NextResponse.json({ kickoff: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
