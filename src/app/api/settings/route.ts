import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  fireWebhook,
  getWorkspaceSettings,
  listWebhooks,
  regenerateMcpApiKey,
  updateWorkspaceSettings,
} from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    settings: await getWorkspaceSettings(),
    webhooks: await listWebhooks(),
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const updated = await updateWorkspaceSettings({
      workspaceName: body.workspaceName,
      defaultWebhookUrl: body.defaultWebhookUrl,
    });
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (body?.action === 'regenerate_key') {
      const mcpApiKey = await regenerateMcpApiKey();
      return NextResponse.json({ mcpApiKey });
    }
    if (body?.action === 'test_webhook') {
      const url = String(body?.url || '').trim();
      if (!/^https?:\/\//i.test(url)) {
        return NextResponse.json(
          { error: 'Enter a valid http:// or https:// webhook URL.' },
          { status: 400 }
        );
      }
      const delivery = await fireWebhook('test', url, 'clientflow.test', {
        message: 'Hello from ClientFlow MCP! Zero AI inside, 100% live.',
      });
      return NextResponse.json({ delivery });
    }
    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}
