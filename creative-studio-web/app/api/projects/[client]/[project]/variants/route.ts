import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { requireProjectId } from '@/lib/project';

export const dynamic = 'force-dynamic';

const VALID_FORMATS = new Set(['1:1', '4:5', '9:16', 'carousel']);

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ client: string; project: string }> }
) {
  try {
    const { client, project } = await params;
    // verifica che il progetto esista (e quindi che la famiglia gli appartenga)
    await requireProjectId(decodeURIComponent(client), decodeURIComponent(project));
    const db = sql();

    const body = await req.json();
    const familyId = String(body.family_id || '').trim();
    const name = String(body.name || '').trim();
    const format = String(body.format || '').trim();

    if (!familyId || !name || !format) {
      return NextResponse.json({ error: 'family_id, name e format sono obbligatori' }, { status: 400 });
    }
    if (!VALID_FORMATS.has(format)) {
      return NextResponse.json({ error: 'format non valido (usa 1:1, 4:5, 9:16 o carousel)' }, { status: 400 });
    }

    const familyExists = await db`select id from variant_families where id = ${familyId}`;
    if (familyExists.length === 0) {
      return NextResponse.json({ error: 'Famiglia non trovata' }, { status: 404 });
    }

    const rows = await db`
      insert into variants (family_id, name, visual_direction, format)
      values (${familyId}, ${name}, ${body.visual_direction || ''}, ${format})
      returning *
    `;
    return NextResponse.json({ variant: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
