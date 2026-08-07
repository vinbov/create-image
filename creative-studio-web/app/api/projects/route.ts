import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = sql();
    const rows = await db`select * from projects order by updated_at desc`;
    return NextResponse.json({ projects: rows });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const client = String(body.client || '').trim();
    const project = String(body.project || '').trim();
    if (!client || !project) {
      return NextResponse.json({ error: 'client e project sono obbligatori' }, { status: 400 });
    }
    const db = sql();
    const rows = await db`
      insert into projects (client, project)
      values (${client}, ${project})
      on conflict (client, project) do nothing
      returning *
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Progetto già esistente per questo cliente' }, { status: 409 });
    }
    return NextResponse.json({ project: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
