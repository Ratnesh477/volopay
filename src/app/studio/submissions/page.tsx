import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { listSubmissions } from '@/lib/store';
import StudioShell from '@/components/StudioShell';
import SubmissionsClient from '@/components/SubmissionsClient';

export const dynamic = 'force-dynamic';

export default async function SubmissionsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const submissions = await listSubmissions();

  return (
    <StudioShell>
      <SubmissionsClient initialSubmissions={submissions} />
    </StudioShell>
  );
}
