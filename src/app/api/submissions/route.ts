import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { listSubmissions, updateSubmission } from '@/lib/store';
import type { SubmissionStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

function escapeCsv(val: unknown): string {
  const s = typeof val === 'string' ? val : JSON.stringify(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(req.url);
  const portalIdOrSlug = url.searchParams.get('portal') || undefined;
  const status = (url.searchParams.get('status') || undefined) as SubmissionStatus | undefined;
  const format = url.searchParams.get('format');

  const submissions = await listSubmissions({ portalIdOrSlug, status });

  if (format === 'csv') {
    const headers = [
      'ID',
      'Portal',
      'Client Name',
      'Client Email',
      'Status',
      'Signature',
      'Submitted At',
      'Reviewer Note',
      'Answers JSON',
    ];
    const rows = submissions.map((s) =>
      [
        s.id,
        s.portalTitle,
        s.clientName,
        s.clientEmail,
        s.status,
        s.signatureName || '',
        s.submittedAt,
        s.reviewerNote || '',
        JSON.stringify(s.answers),
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="clientflow-submissions.csv"',
      },
    });
  }

  return NextResponse.json({ submissions });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const id = String(body?.id || '');
    if (!id) {
      return NextResponse.json({ error: 'Submission ID is required' }, { status: 400 });
    }
    const updated = await updateSubmission(
      id,
      {
        status: body.status,
        reviewerNote: body.reviewerNote,
      },
      'studio_user'
    );
    if (!updated) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }
    return NextResponse.json({ submission: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}
