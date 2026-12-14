import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getPortalByIdOrSlug } from '@/lib/store';
import StudioShell from '@/components/StudioShell';
import PortalEditorClient from '@/components/PortalEditorClient';

export const dynamic = 'force-dynamic';

export default async function PortalEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;
  const portal = await getPortalByIdOrSlug(id);
  if (!portal) {
    notFound();
  }

  return (
    <StudioShell>
      <PortalEditorClient initialPortal={portal} />
    </StudioShell>
  );
}
