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

    const briefRows = await db`
      select id from briefs where project_id = ${projectId} order by version desc limit 1
    `;
    if (briefRows.length === 0) {
      return NextResponse.json(
        { error: 'Serve prima un brief prima di creare famiglie di varianti.' },
        { status: 400 }
      );
    }
    const briefId = briefRows[0].id;

    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'name è obbligatorio' }, { status: 400 });
    }

    const rows = await db`
      insert into variant_families (project_id, brief_id, name, description)
      values (${projectId}, ${briefId}, ${name}, ${body.description || ''})
      returning *
    `;
    await db`update projects set updated_at = now() where id = ${projectId}`;
    return NextResponse.json({ family: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
