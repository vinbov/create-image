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
    const db = sql();

    const kickoffRows = await db`
      select id from kickoffs where project_id = ${projectId} order by created_at desc limit 1
    `;
    if (kickoffRows.length === 0) {
      return NextResponse.json(
        { error: 'Serve prima un kickoff prima del brief.' },
        { status: 400 }
      );
    }
    const kickoffId = kickoffRows[0].id;

    const prevBrief = await db`
      select version from briefs where project_id = ${projectId} order by version desc limit 1
    `;
    const nextVersion = (prevBrief[0]?.version ?? 0) + 1;

    const body = await req.json();
    const rows = await db`
      insert into briefs (
        project_id, kickoff_id, version, key_message, formats_requested,
        mandatory_elements, forbidden_elements, visual_references,
        brand_colors, brand_fonts, notes
      ) values (
        ${projectId}, ${kickoffId}, ${nextVersion},
        ${body.key_message || ''},
        ${body.formats_requested || []},
        ${body.mandatory_elements || []},
        ${body.forbidden_elements || []},
        ${body.visual_references || []},
        ${body.brand_colors || []},
        ${body.brand_fonts || []},
        ${body.notes || null}
      )
      returning *
    `;
    await db`update projects set updated_at = now() where id = ${projectId}`;
    return NextResponse.json({ brief: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
