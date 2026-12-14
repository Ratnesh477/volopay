import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  deletePortal,
  duplicatePortal,
  getPortalByIdOrSlug,
  listSubmissions,
  updatePortal,
} from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const portal = await getPortalByIdOrSlug(id);
  if (!portal) {
    return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
  }

  const submissions = await listSubmissions({ portalIdOrSlug: portal.id });
  return NextResponse.json({ portal, submissions });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const updated = await updatePortal(id, body, 'studio_user');
    if (!updated) {
      return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
    }
    return NextResponse.json({ portal: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  if (body?.action === 'duplicate') {
    const copy = await duplicatePortal(id);
    if (!copy) {
      return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
    }
    return NextResponse.json({ portal: copy }, { status: 201 });
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = await deletePortal(id);
  if (!ok) {
    return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
