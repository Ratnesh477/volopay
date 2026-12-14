import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getWorkspaceSettings } from '@/lib/store';
import StudioShell from '@/components/StudioShell';
import McpGuideClient from '@/components/McpGuideClient';

export const dynamic = 'force-dynamic';

export default async function McpGuidePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const settings = await getWorkspaceSettings();

  return (
    <StudioShell>
      <McpGuideClient mcpApiKey={settings.mcpApiKey} />
    </StudioShell>
  );
}
