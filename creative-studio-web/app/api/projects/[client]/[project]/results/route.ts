import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { sql } from '@/lib/db';
import { requireProjectId } from '@/lib/project';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ client: string; project: string }> }
) {
  try {
    const { client, project } = await params;
    await requireProjectId(decodeURIComponent(client), decodeURIComponent(project));

    const form = await req.formData();
    const promptId = String(form.get('prompt_id') || '').trim();
    const file = form.get('file') as File | null;
    const approvedRaw = form.get('approved');
    const notes = form.get('notes') ? String(form.get('notes')) : null;

    if (!promptId || !file) {
      return NextResponse.json({ error: 'prompt_id e file sono obbligatori' }, { status: 400 });
    }

    const db = sql();
    const promptExists = await db`select id from prompts where id = ${promptId}`;
    if (promptExists.length === 0) {
      return NextResponse.json({ error: 'Prompt non trovato' }, { status: 404 });
    }

    const blob = await put(
      `${client}/${project}/${promptId}-${Date.now()}-${file.name}`,
      file,
      { access: 'public' }
    );

    const approved = approvedRaw === null ? null : approvedRaw === 'true';

    const rows = await db`
      insert into results (prompt_id, blob_url, approved, notes)
      values (${promptId}, ${blob.url}, ${approved}, ${notes})
      returning *
    `;

    const newStatus = approved === true ? 'approved' : approved === false ? 'rejected' : 'generated';
    await db`update prompts set status = ${newStatus} where id = ${promptId}`;

    return NextResponse.json({ result: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
