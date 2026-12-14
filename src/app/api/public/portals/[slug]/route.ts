import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  createSubmission,
  getPortalByIdOrSlug,
  incrementPortalViews,
} from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const url = new URL(req.url);
  const preview = url.searchParams.get('preview') === '1';
  const passcode = url.searchParams.get('passcode') || '';

  const portal = await getPortalByIdOrSlug(slug);
  if (!portal) {
    return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
  }

  if (portal.status !== 'published') {
    const user = preview ? await getSessionUser() : null;
    if (!user) {
      return NextResponse.json(
        { error: 'This portal is currently in draft or archived.' },
        { status: 403 }
      );
    }
  }

  if (portal.passcode && portal.passcode !== passcode && !preview) {
    return NextResponse.json({
      locked: true,
      title: portal.title,
      clientName: portal.clientName,
      brandColor: portal.brandColor,
    });
  }

  if (!preview) {
    await incrementPortalViews(portal.slug);
  }

  const { passcode: _hidden, webhookUrl: _wh, ...safePortal } = portal;
  return NextResponse.json({ locked: false, portal: safePortal });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const portal = await getPortalByIdOrSlug(slug);

  if (!portal) {
    return NextResponse.json({ error: 'Portal not found' }, { status: 404 });
  }

  if (portal.status !== 'published') {
    return NextResponse.json(
      { error: 'This portal is not published for submissions.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();

    if (portal.passcode && body?.passcode !== portal.passcode) {
      return NextResponse.json({ error: 'Invalid portal passcode.' }, { status: 403 });
    }

    const clientName = String(body?.clientName || '').trim();
    const clientEmail = String(body?.clientEmail || '').trim();
    if (!clientName || !clientEmail) {
      return NextResponse.json(
        { error: 'Your name and email address are required to submit.' },
        { status: 400 }
      );
    }

    const submission = await createSubmission({
      portalIdOrSlug: portal.id,
      clientName,
      clientEmail,
      answers: body?.answers || {},
      completedChecklistIds: Array.isArray(body?.completedChecklistIds)
        ? body.completedChecklistIds
        : [],
      signatureName: body?.signatureName ? String(body.signatureName).trim() : undefined,
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid submission payload' }, { status: 400 });
  }
}
