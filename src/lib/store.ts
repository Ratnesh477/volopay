import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  ActivityEvent,
  DatabaseSchema,
  Portal,
  PortalStatus,
  PortalStep,
  PortalSubmission,
  SubmissionStatus,
  UserAccount,
  WebhookDelivery,
  WorkspaceSettings,
} from './types';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function resolveDbPath(): string {
  const localDir = path.join(process.cwd(), 'data');
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    const testFile = path.join(localDir, '.write-test');
    fs.writeFileSync(testFile, 'ok');
    fs.unlinkSync(testFile);
    return path.join(localDir, 'clientflow-db.json');
  } catch {
    return path.join('/tmp', 'clientflow-db.json');
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `portal-${crypto.randomBytes(3).toString('hex')}`;
}

function createSeedData(): DatabaseSchema {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  const portals: Portal[] = [
    {
      id: 'ptl_acme_brand_01',
      slug: 'acme-brand-onboarding',
      title: 'Acme Corp — Brand Identity & Web Onboarding',
      clientName: 'Acme Corp',
      category: 'Agency Onboarding',
      welcomeMessage:
        'Welcome to Studio Nova! Please complete this 3-step onboarding portal so our design & engineering team can kick off your rebrand on Monday.',
      brandColor: '#4f46e5',
      status: 'published',
      views: 42,
      createdBy: 'claude_mcp',
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(6),
      steps: [
        {
          id: 'step_discovery',
          title: 'Company & Brand Discovery',
          description: 'Help us understand your positioning, audience, and visual goals.',
          kind: 'form',
          fields: [
            {
              id: 'fld_contact_name',
              label: 'Primary Point of Contact',
              type: 'text',
              placeholder: 'e.g. Elena Rostova, VP of Marketing',
              required: true,
            },
            {
              id: 'fld_contact_email',
              label: 'Work Email',
              type: 'email',
              placeholder: 'elena@acmecorp.io',
              required: true,
            },
            {
              id: 'fld_target_launch',
              label: 'Target Launch Date',
              type: 'date',
              required: true,
            },
            {
              id: 'fld_brand_tone',
              label: 'Desired Brand Personality',
              type: 'select',
              options: [
                'Bold & Disruptive',
                'Minimal & Architectural',
                'Warm & Human-Centric',
                'Enterprise & Trustworthy',
              ],
              required: true,
            },
            {
              id: 'fld_competitors',
              label: 'Top 3 Competitors & Inspiration Links',
              type: 'textarea',
              placeholder: 'Share URLs and what you admire or want to avoid...',
              required: true,
            },
          ],
        },
        {
          id: 'step_assets',
          title: 'Pre-Kickoff Asset Checklist',
          description: 'Confirm the items you have ready before our kickoff call.',
          kind: 'checklist',
          checklist: [
            {
              id: 'chk_logo_svg',
              title: 'Existing Logo Files (SVG / AI / EPS)',
              description: 'Current wordmark and icon assets for reference.',
              required: true,
            },
            {
              id: 'chk_brand_deck',
              title: 'Pitch Deck or Product One-Pager',
              description: 'Latest messaging and value proposition slides.',
              required: true,
            },
            {
              id: 'chk_domain_access',
              title: 'DNS / Staging Domain Access',
              description: 'Confirm IT contact for staging subdomain setup.',
              required: false,
            },
          ],
        },
        {
          id: 'step_signoff',
          title: 'Scope & Timeline Sign-Off',
          description: 'Review and digitally sign to lock in your kickoff sprint.',
          kind: 'signoff',
          signoffStatement:
            'I confirm the discovery details above are accurate and approve the 4-week Brand Identity & Web Sprint milestone schedule ($12,500 fixed scope, 50% kickoff deposit).',
        },
      ],
    },
    {
      id: 'ptl_fintech_kyc_02',
      slug: 'partner-compliance-intake',
      title: 'FinTech Partner & Vendor Compliance Intake',
      clientName: 'Northstar Payments',
      category: 'Vendor & KYC',
      welcomeMessage:
        'Complete this compliance & security intake to activate your enterprise vendor account and API sandbox.',
      brandColor: '#0f766e',
      status: 'published',
      views: 27,
      createdBy: 'claude_mcp',
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(3),
      steps: [
        {
          id: 'step_legal',
          title: 'Entity & Security Details',
          description: 'Standard KYB and SOC2 verification fields.',
          kind: 'form',
          fields: [
            {
              id: 'fld_legal_name',
              label: 'Registered Legal Entity Name',
              type: 'text',
              placeholder: 'Northstar Payments Pte. Ltd.',
              required: true,
            },
            {
              id: 'fld_reg_number',
              label: 'Registration / EIN / UEN',
              type: 'text',
              placeholder: '202145982K',
              required: true,
            },
            {
              id: 'fld_soc2_url',
              label: 'Trust Center or SOC2 Report Link',
              type: 'url',
              placeholder: 'https://trust.northstar.io',
              required: false,
            },
          ],
        },
        {
          id: 'step_compliance_chk',
          title: 'Compliance Confirmations',
          kind: 'checklist',
          checklist: [
            {
              id: 'chk_dpa',
              title: 'Data Processing Addendum (DPA) Reviewed',
              required: true,
            },
            {
              id: 'chk_w8',
              title: 'Tax Form (W-9 / W-8BEN-E) Prepared',
              required: true,
            },
          ],
        },
        {
          id: 'step_kyc_sign',
          title: 'Authorized Signatory Attestation',
          kind: 'signoff',
          signoffStatement:
            'I attest that I am an authorized representative of the vendor entity and all compliance disclosures provided are true and complete.',
        },
      ],
    },
    {
      id: 'ptl_coaching_03',
      slug: 'executive-coaching-90-day',
      title: 'Executive Leadership Coaching — 90-Day Kickoff',
      clientName: 'Draft Template',
      category: 'Consulting & Coaching',
      welcomeMessage:
        'Before our first 1:1 session, take 5 minutes to map your top 90-day leadership priorities.',
      brandColor: '#b45309',
      status: 'draft',
      views: 4,
      createdBy: 'studio_ui',
      createdAt: hoursAgo(10),
      updatedAt: hoursAgo(2),
      steps: [
        {
          id: 'step_goals',
          title: '90-Day Objectives',
          kind: 'form',
          fields: [
            {
              id: 'fld_role',
              label: 'Current Role & Team Size',
              type: 'text',
              placeholder: 'VP Engineering, 45 reports',
              required: true,
            },
            {
              id: 'fld_top_goal',
              label: 'If this 90-day engagement is a 10/10, what changes?',
              type: 'textarea',
              required: true,
            },
          ],
        },
      ],
    },
  ];

  const submissions: PortalSubmission[] = [
    {
      id: 'sub_acme_01',
      portalId: 'ptl_acme_brand_01',
      portalSlug: 'acme-brand-onboarding',
      portalTitle: 'Acme Corp — Brand Identity & Web Onboarding',
      clientName: 'Elena Rostova',
      clientEmail: 'elena@acmecorp.io',
      answers: {
        fld_contact_name: 'Elena Rostova, VP of Marketing',
        fld_contact_email: 'elena@acmecorp.io',
        fld_target_launch: '2027-01-18',
        fld_brand_tone: 'Minimal & Architectural',
        fld_competitors: 'Linear.app (love the crisp typography), Stripe.com (clear hierarchy), avoid generic purple gradients.',
      },
      completedChecklistIds: ['chk_logo_svg', 'chk_brand_deck', 'chk_domain_access'],
      signatureName: 'Elena Rostova',
      signedAt: hoursAgo(5),
      status: 'approved',
      reviewerNote: 'All assets verified. Kickoff scheduled for Monday 10:00 AM.',
      submittedAt: hoursAgo(5),
      updatedAt: hoursAgo(4),
    },
    {
      id: 'sub_fintech_01',
      portalId: 'ptl_fintech_kyc_02',
      portalSlug: 'partner-compliance-intake',
      portalTitle: 'FinTech Partner & Vendor Compliance Intake',
      clientName: 'Marcus Tan',
      clientEmail: 'marcus.tan@northstar.io',
      answers: {
        fld_legal_name: 'Northstar Payments Pte. Ltd.',
        fld_reg_number: '202145982K',
        fld_soc2_url: 'https://trust.northstar.io',
      },
      completedChecklistIds: ['chk_dpa', 'chk_w8'],
      signatureName: 'Marcus Tan',
      signedAt: hoursAgo(2),
      status: 'new',
      submittedAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },
  ];

  const activities: ActivityEvent[] = [
    {
      id: 'act_1',
      actor: 'client',
      action: 'Submitted portal',
      targetTitle: 'FinTech Partner & Vendor Compliance Intake',
      detail: 'Marcus Tan (marcus.tan@northstar.io) completed KYC intake & signed.',
      timestamp: hoursAgo(2),
    },
    {
      id: 'act_2',
      actor: 'studio_user',
      action: 'Approved submission',
      targetTitle: 'Acme Corp — Brand Identity & Web Onboarding',
      detail: 'Marked Elena Rostova submission as Approved.',
      timestamp: hoursAgo(4),
    },
    {
      id: 'act_3',
      actor: 'claude_mcp',
      action: 'Created portal via MCP',
      targetTitle: 'FinTech Partner & Vendor Compliance Intake',
      detail: 'Claude called create_portal with 3 steps and published live.',
      timestamp: hoursAgo(24),
    },
    {
      id: 'act_4',
      actor: 'claude_mcp',
      action: 'Created portal via MCP',
      targetTitle: 'Acme Corp — Brand Identity & Web Onboarding',
      detail: 'Claude generated discovery form, checklist, and sign-off agreement.',
      timestamp: hoursAgo(48),
    },
  ];

  const demoEmail = (process.env.DEMO_USER_EMAIL || 'demo@clientflow.app').toLowerCase();
  const demoPassword = process.env.DEMO_USER_PASSWORD || 'demo1234';

  return {
    settings: {
      workspaceName: 'Studio Nova',
      ownerEmail: demoEmail,
      mcpApiKey: 'cf_live_demo_9f8e7d6c5b4a3210',
      defaultWebhookUrl: '',
    },
    users: [
      {
        id: 'usr_demo_01',
        name: 'Demo Founder',
        email: demoEmail,
        passwordHash: hashPassword(demoPassword),
        createdAt: hoursAgo(72),
      },
    ],
    portals,
    submissions,
    webhooks: [],
    activities,
  };
}

const globalForDb = globalThis as unknown as {
  __clientflowDb?: DatabaseSchema;
  __clientflowDbPath?: string;
};

const REDIS_KEY = 'clientflow_db_v1';

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ''), token };
  }
  return null;
}

async function redisGet(): Promise<DatabaseSchema | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/get/${REDIS_KEY}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | DatabaseSchema | null };
    if (!data?.result) return null;
    const parsed =
      typeof data.result === 'string'
        ? (JSON.parse(data.result) as DatabaseSchema)
        : data.result;
    return parsed && Array.isArray(parsed.portals) ? parsed : null;
  } catch {
    return null;
  }
}

async function redisSet(db: DatabaseSchema): Promise<void> {
  const cfg = getRedisConfig();
  if (!cfg) return;
  try {
    await fetch(`${cfg.url}/set/${REDIS_KEY}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(db),
    });
  } catch {
    // Ignore transient network errors
  }
}

async function loadDb(): Promise<DatabaseSchema> {
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const remote = await redisGet();
    if (remote) {
      if (!Array.isArray(remote.users) || remote.users.length === 0) {
        remote.users = createSeedData().users;
        await saveDb(remote);
      }
      return remote;
    }
    const seed = createSeedData();
    await saveDb(seed);
    return seed;
  }

  if (!globalForDb.__clientflowDbPath) {
    globalForDb.__clientflowDbPath = resolveDbPath();
  }
  const dbPath = globalForDb.__clientflowDbPath;

  if (globalForDb.__clientflowDb) {
    if (!Array.isArray(globalForDb.__clientflowDb.users) || globalForDb.__clientflowDb.users.length === 0) {
      globalForDb.__clientflowDb.users = createSeedData().users;
      await saveDb(globalForDb.__clientflowDb);
    }
    return globalForDb.__clientflowDb;
  }

  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && Array.isArray(parsed.portals)) {
        if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
          parsed.users = createSeedData().users;
          await saveDb(parsed);
        }
        globalForDb.__clientflowDb = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data
  }

  const seed = createSeedData();
  globalForDb.__clientflowDb = seed;
  await saveDb(seed);
  return seed;
}

async function saveDb(db: DatabaseSchema): Promise<void> {
  if (getRedisConfig()) {
    await redisSet(db);
    return;
  }
  globalForDb.__clientflowDb = db;
  const dbPath = globalForDb.__clientflowDbPath || resolveDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Ignore write failure on read-only FS
  }
}

export async function getWorkspaceSettings(): Promise<WorkspaceSettings> {
  return (await loadDb()).settings;
}

export async function updateWorkspaceSettings(
  patch: Partial<WorkspaceSettings>
): Promise<WorkspaceSettings> {
  const db = await loadDb();
  db.settings = { ...db.settings, ...patch };
  await saveDb(db);
  return db.settings;
}

export async function regenerateMcpApiKey(): Promise<string> {
  const db = await loadDb();
  const nextKey = `cf_live_${crypto.randomBytes(10).toString('hex')}`;
  db.settings.mcpApiKey = nextKey;
  await saveDb(db);
  return nextKey;
}

export async function listPortals(statusFilter?: PortalStatus): Promise<Portal[]> {
  const db = await loadDb();
  const items = statusFilter
    ? db.portals.filter((p) => p.status === statusFilter)
    : db.portals;
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPortalByIdOrSlug(idOrSlug: string): Promise<Portal | undefined> {
  const db = await loadDb();
  return db.portals.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
}

export interface CreatePortalInput {
  title: string;
  clientName: string;
  category?: string;
  welcomeMessage?: string;
  brandColor?: string;
  status?: PortalStatus;
  passcode?: string;
  webhookUrl?: string;
  slug?: string;
  steps: PortalStep[];
  createdBy: 'claude_mcp' | 'studio_ui';
}

export async function createPortal(input: CreatePortalInput): Promise<Portal> {
  const db = await loadDb();
  const baseSlug = slugify(input.slug || input.title);
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (db.portals.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const portal: Portal = {
    id: `ptl_${crypto.randomBytes(5).toString('hex')}`,
    slug: uniqueSlug,
    title: input.title,
    clientName: input.clientName,
    category: input.category || 'Client Onboarding',
    welcomeMessage:
      input.welcomeMessage ||
      `Welcome ${input.clientName}! Please complete the steps below so our team can get started.`,
    brandColor: input.brandColor || '#4f46e5',
    status: input.status || 'published',
    passcode: input.passcode || undefined,
    webhookUrl: input.webhookUrl || undefined,
    views: 0,
    steps: input.steps,
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
  };

  db.portals.unshift(portal);
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor: input.createdBy === 'claude_mcp' ? 'claude_mcp' : 'studio_user',
    action: input.createdBy === 'claude_mcp' ? 'Created portal via MCP' : 'Created portal',
    targetTitle: portal.title,
    detail: `Created ${portal.steps.length}-step portal for ${portal.clientName} (${portal.status}).`,
    timestamp: now,
  });
  await saveDb(db);
  return portal;
}

export async function updatePortal(
  idOrSlug: string,
  patch: Partial<Omit<Portal, 'id' | 'createdAt'>>,
  actor: 'claude_mcp' | 'studio_user' = 'studio_user'
): Promise<Portal | null> {
  const db = await loadDb();
  const idx = db.portals.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (idx === -1) return null;

  const existing = db.portals[idx];
  let nextSlug = existing.slug;
  if (patch.slug && patch.slug !== existing.slug) {
    const candidate = slugify(patch.slug);
    if (!db.portals.some((p) => p.slug === candidate && p.id !== existing.id)) {
      nextSlug = candidate;
    }
  }

  const now = new Date().toISOString();
  const updated: Portal = {
    ...existing,
    ...patch,
    slug: nextSlug,
    updatedAt: now,
  };
  db.portals[idx] = updated;
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor,
    action: actor === 'claude_mcp' ? 'Updated portal via MCP' : 'Edited portal',
    targetTitle: updated.title,
    detail: `Updated portal settings/steps (${updated.status}).`,
    timestamp: now,
  });
  await saveDb(db);
  return updated;
}

export async function duplicatePortal(idOrSlug: string): Promise<Portal | null> {
  const existing = await getPortalByIdOrSlug(idOrSlug);
  if (!existing) return null;
  return createPortal({
    title: `${existing.title} (Copy)`,
    clientName: existing.clientName,
    category: existing.category,
    welcomeMessage: existing.welcomeMessage,
    brandColor: existing.brandColor,
    status: 'draft',
    passcode: existing.passcode,
    webhookUrl: existing.webhookUrl,
    steps: JSON.parse(JSON.stringify(existing.steps)),
    createdBy: 'studio_ui',
  });
}

export async function deletePortal(idOrSlug: string): Promise<boolean> {
  const db = await loadDb();
  const idx = db.portals.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (idx === -1) return false;
  const [removed] = db.portals.splice(idx, 1);
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor: 'studio_user',
    action: 'Deleted portal',
    targetTitle: removed.title,
    detail: `Removed portal /p/${removed.slug}`,
    timestamp: new Date().toISOString(),
  });
  await saveDb(db);
  return true;
}

export async function incrementPortalViews(idOrSlug: string): Promise<Portal | null> {
  const db = await loadDb();
  const portal = db.portals.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (!portal) return null;
  portal.views += 1;
  await saveDb(db);
  return portal;
}

export async function listSubmissions(filters?: {
  portalIdOrSlug?: string;
  status?: SubmissionStatus;
}): Promise<PortalSubmission[]> {
  const db = await loadDb();
  let items = db.submissions;
  if (filters?.portalIdOrSlug) {
    items = items.filter(
      (s) => s.portalId === filters.portalIdOrSlug || s.portalSlug === filters.portalIdOrSlug
    );
  }
  if (filters?.status) {
    items = items.filter((s) => s.status === filters.status);
  }
  return [...items].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function createSubmission(input: {
  portalIdOrSlug: string;
  clientName: string;
  clientEmail: string;
  answers: Record<string, string | boolean>;
  completedChecklistIds: string[];
  signatureName?: string;
}): Promise<PortalSubmission | null> {
  const db = await loadDb();
  const portal = db.portals.find(
    (p) => p.id === input.portalIdOrSlug || p.slug === input.portalIdOrSlug
  );
  if (!portal) return null;

  const now = new Date().toISOString();
  const submission: PortalSubmission = {
    id: `sub_${crypto.randomBytes(5).toString('hex')}`,
    portalId: portal.id,
    portalSlug: portal.slug,
    portalTitle: portal.title,
    clientName: input.clientName,
    clientEmail: input.clientEmail,
    answers: input.answers,
    completedChecklistIds: input.completedChecklistIds,
    signatureName: input.signatureName,
    signedAt: input.signatureName ? now : undefined,
    status: 'new',
    submittedAt: now,
    updatedAt: now,
  };

  db.submissions.unshift(submission);
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor: 'client',
    action: 'Submitted portal',
    targetTitle: portal.title,
    detail: `${input.clientName} (${input.clientEmail}) completed onboarding.`,
    timestamp: now,
  });
  await saveDb(db);

  const targetWebhook = portal.webhookUrl || db.settings.defaultWebhookUrl;
  if (targetWebhook && /^https?:\/\//i.test(targetWebhook)) {
    await fireWebhook(portal.id, targetWebhook, 'portal.submitted', submission);
  }

  return submission;
}

export async function updateSubmission(
  submissionId: string,
  patch: { status?: SubmissionStatus; reviewerNote?: string },
  actor: 'claude_mcp' | 'studio_user' = 'studio_user'
): Promise<PortalSubmission | null> {
  const db = await loadDb();
  const idx = db.submissions.findIndex((s) => s.id === submissionId);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  const updated: PortalSubmission = {
    ...db.submissions[idx],
    ...patch,
    updatedAt: now,
  };
  db.submissions[idx] = updated;
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor,
    action: `Marked submission ${updated.status}`,
    targetTitle: updated.portalTitle,
    detail: `${updated.clientName} (${updated.clientEmail}) → ${updated.status}`,
    timestamp: now,
  });
  await saveDb(db);
  return updated;
}

export async function fireWebhook(
  portalId: string,
  url: string,
  event: string,
  payload: unknown
): Promise<WebhookDelivery> {
  const db = await loadDb();
  const body = JSON.stringify({
    event,
    timestamp: new Date().toISOString(),
    data: payload,
  });

  let statusCode: number | null = null;
  let ok = false;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-ClientFlow-Event': event,
      },
      body,
      signal: AbortSignal.timeout(5000),
    });
    statusCode = res.status;
    ok = res.ok;
  } catch {
    statusCode = null;
    ok = false;
  }

  const delivery: WebhookDelivery = {
    id: `wh_${crypto.randomBytes(5).toString('hex')}`,
    portalId,
    event,
    url,
    statusCode,
    ok,
    payloadPreview: body.slice(0, 300),
    deliveredAt: new Date().toISOString(),
  };

  db.webhooks.unshift(delivery);
  if (db.webhooks.length > 50) db.webhooks = db.webhooks.slice(0, 50);
  await saveDb(db);
  return delivery;
}

export async function listWebhooks(): Promise<WebhookDelivery[]> {
  return (await loadDb()).webhooks;
}

export async function listActivities(limit = 30): Promise<ActivityEvent[]> {
  return (await loadDb()).activities.slice(0, limit);
}

export async function getAnalyticsSummary() {
  const db = await loadDb();
  const totalPortals = db.portals.length;
  const publishedPortals = db.portals.filter((p) => p.status === 'published').length;
  const totalViews = db.portals.reduce((acc, p) => acc + p.views, 0);
  const totalSubmissions = db.submissions.length;
  const conversionRate =
    totalViews > 0 ? Math.round((totalSubmissions / totalViews) * 1000) / 10 : 0;
  const claudeCreatedCount = db.portals.filter((p) => p.createdBy === 'claude_mcp').length;

  const byStatus = {
    new: db.submissions.filter((s) => s.status === 'new').length,
    in_review: db.submissions.filter((s) => s.status === 'in_review').length,
    approved: db.submissions.filter((s) => s.status === 'approved').length,
    needs_changes: db.submissions.filter((s) => s.status === 'needs_changes').length,
  };

  return {
    totalPortals,
    publishedPortals,
    totalViews,
    totalSubmissions,
    conversionRate,
    claudeCreatedCount,
    byStatus,
  };
}

export async function findUserByEmail(email: string): Promise<UserAccount | undefined> {
  const normalized = email.trim().toLowerCase();
  const users = (await loadDb()).users || [];
  return users.find((u) => u.email.toLowerCase() === normalized);
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<UserAccount> {
  const db = await loadDb();
  if (!Array.isArray(db.users)) {
    db.users = [];
  }
  const normalizedEmail = input.email.trim().toLowerCase();
  const user: UserAccount = {
    id: `usr_${crypto.randomBytes(5).toString('hex')}`,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    actor: 'studio_user',
    action: 'New account signed up',
    targetTitle: user.name,
    detail: `${user.email} joined the workspace.`,
    timestamp: user.createdAt,
  });
  await saveDb(db);
  return user;
}
