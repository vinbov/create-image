import { NextResponse } from 'next/server';
import { getProjectFull } from '@/lib/project';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ client: string; project: string }> }
) {
  try {
    const { client, project } = await params;
    const full = await getProjectFull(decodeURIComponent(client), decodeURIComponent(project));
    if (!full) {
      return NextResponse.json({ error: 'Progetto non trovato' }, { status: 404 });
    }
    return NextResponse.json({ project: full });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
