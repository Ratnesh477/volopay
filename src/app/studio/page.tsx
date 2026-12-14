import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getAnalyticsSummary, listActivities, listPortals, listSubmissions } from '@/lib/store';
import StudioShell from '@/components/StudioShell';
import StudioDashboardClient from '@/components/StudioDashboardClient';

export const dynamic = 'force-dynamic';

export default async function StudioPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const portals = listPortals();
  const submissions = listSubmissions();
  const enriched = portals.map((p) => ({
    ...p,
    submissionCount: submissions.filter((s) => s.portalId === p.id).length,
  }));
  const analytics = getAnalyticsSummary();
  const activities = listActivities(15);

  return (
    <StudioShell>
      <StudioDashboardClient
        initialPortals={enriched}
        initialAnalytics={analytics}
        initialActivities={activities}
      />
    </StudioShell>
  );
}
