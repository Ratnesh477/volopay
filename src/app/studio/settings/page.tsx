import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getWorkspaceSettings, listWebhooks } from '@/lib/store';
import StudioShell from '@/components/StudioShell';
import SettingsClient from '@/components/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const settings = await getWorkspaceSettings();
  const webhooks = await listWebhooks();

  return (
    <StudioShell>
      <SettingsClient initialSettings={settings} initialWebhooks={webhooks} />
    </StudioShell>
  );
}
