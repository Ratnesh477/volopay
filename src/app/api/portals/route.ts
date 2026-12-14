import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { createPortal, getAnalyticsSummary, listActivities, listPortals, listSubmissions } from '@/lib/store';
import type { PortalStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(req.url);
  const status = url.searchParams.get('status') as PortalStatus | null;
  const portals = await listPortals(status || undefined);
  const submissions = await listSubmissions();
  const analytics = await getAnalyticsSummary();
  const activities = await listActivities(20);

  const enriched = portals.map((p) => ({
    ...p,
    submissionCount: submissions.filter((s) => s.portalId === p.id).length,
  }));

  return NextResponse.json({ portals: enriched, analytics, activities });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.title || !body?.clientName) {
      return NextResponse.json(
        { error: 'Title and Client Name are required.' },
        { status: 400 }
      );
    }

    const portal = await createPortal({
      title: String(body.title),
      clientName: String(body.clientName),
      category: body.category ? String(body.category) : 'Client Onboarding',
      welcomeMessage: body.welcomeMessage ? String(body.welcomeMessage) : undefined,
      brandColor: body.brandColor ? String(body.brandColor) : '#4f46e5',
      status: body.status || 'draft',
      passcode: body.passcode ? String(body.passcode) : undefined,
      webhookUrl: body.webhookUrl ? String(body.webhookUrl) : undefined,
      slug: body.slug ? String(body.slug) : undefined,
      steps: Array.isArray(body.steps) && body.steps.length > 0 ? body.steps : [
        {
          id: 'step_1',
          title: 'Client Information',
          description: 'Tell us about your project and goals.',
          kind: 'form',
          fields: [
            {
              id: 'fld_name',
              label: 'Primary Contact Name',
              type: 'text',
              placeholder: 'Jane Doe',
              required: true,
            },
            {
              id: 'fld_email',
              label: 'Work Email',
              type: 'email',
              placeholder: 'jane@company.com',
              required: true,
            },
          ],
        },
      ],
      createdBy: 'studio_ui',
    });

    return NextResponse.json({ portal }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
