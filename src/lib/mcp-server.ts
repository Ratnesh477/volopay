import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import crypto from 'crypto';
import {
  createPortal,
  getAnalyticsSummary,
  getPortalByIdOrSlug,
  listActivities,
  listPortals,
  listSubmissions,
  updatePortal,
  updateSubmission,
} from './store';
import type { PortalStep } from './types';

const FieldSchema = z.object({
  id: z.string().optional(),
  label: z.string().describe('Human-readable label for the form field'),
  type: z
    .enum(['text', 'textarea', 'email', 'url', 'select', 'number', 'date', 'checkbox'])
    .default('text')
    .describe('Input control type'),
  placeholder: z.string().optional(),
  required: z.boolean().optional().default(true),
  options: z.array(z.string()).optional().describe('Choices when type is select'),
  helpText: z.string().optional(),
});

const ChecklistItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().describe('Checklist item title'),
  description: z.string().optional(),
  required: z.boolean().optional().default(true),
});

const StepSchema = z.object({
  id: z.string().optional(),
  title: z.string().describe('Step title shown in the progress bar'),
  description: z.string().optional(),
  kind: z.enum(['form', 'checklist', 'signoff']).describe('Type of step'),
  fields: z.array(FieldSchema).optional().describe('Used when kind is form'),
  checklist: z.array(ChecklistItemSchema).optional().describe('Used when kind is checklist'),
  signoffStatement: z.string().optional().describe('Legal or scope statement when kind is signoff'),
});

function normalizeSteps(rawSteps: z.infer<typeof StepSchema>[]): PortalStep[] {
  return rawSteps.map((s, sIdx) => ({
    id: s.id || `step_${sIdx + 1}_${crypto.randomBytes(2).toString('hex')}`,
    title: s.title,
    description: s.description,
    kind: s.kind,
    fields: s.fields?.map((f, fIdx) => ({
      id: f.id || `fld_${sIdx + 1}_${fIdx + 1}_${crypto.randomBytes(2).toString('hex')}`,
      label: f.label,
      type: f.type,
      placeholder: f.placeholder,
      required: f.required ?? true,
      options: f.options,
      helpText: f.helpText,
    })),
    checklist: s.checklist?.map((c, cIdx) => ({
      id: c.id || `chk_${sIdx + 1}_${cIdx + 1}_${crypto.randomBytes(2).toString('hex')}`,
      title: c.title,
      description: c.description,
      required: c.required ?? true,
    })),
    signoffStatement: s.signoffStatement,
  }));
}

export function createClientFlowMcpServer(baseUrl: string): McpServer {
  const server = new McpServer({
    name: 'clientflow-mcp',
    version: '1.0.0',
  });

  server.registerTool(
    'create_portal',
    {
      title: 'Create Client Onboarding Portal',
      description:
        'Create a live, branded multi-step client onboarding, intake, or approval portal in ClientFlow. Supports form fields, interactive checklists, and digital sign-off agreements.',
      inputSchema: {
        title: z.string().describe('Portal title, e.g. "Acme Corp — Brand Onboarding"'),
        clientName: z.string().describe('Client or company name'),
        category: z
          .string()
          .optional()
          .default('Client Onboarding')
          .describe('Category such as Agency Onboarding, Vendor & KYC, Consulting, HR'),
        welcomeMessage: z.string().optional().describe('Introductory message shown to the client'),
        brandColor: z
          .string()
          .optional()
          .default('#4f46e5')
          .describe('Hex brand color, e.g. #4f46e5'),
        status: z
          .enum(['draft', 'published'])
          .optional()
          .default('published')
          .describe('Publish immediately so the link is live, or save as draft'),
        passcode: z.string().optional().describe('Optional 4-8 character client access passcode'),
        slug: z.string().optional().describe('Optional custom URL slug'),
        steps: z.array(StepSchema).min(1).describe('Ordered steps in the onboarding portal'),
      },
    },
    async (args) => {
      const portal = await createPortal({
        title: args.title,
        clientName: args.clientName,
        category: args.category,
        welcomeMessage: args.welcomeMessage,
        brandColor: args.brandColor,
        status: args.status,
        passcode: args.passcode,
        slug: args.slug,
        steps: normalizeSteps(args.steps),
        createdBy: 'claude_mcp',
      });

      const publicUrl = `${baseUrl}/p/${portal.slug}`;
      const studioUrl = `${baseUrl}/studio/portals/${portal.id}`;

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                success: true,
                portalId: portal.id,
                slug: portal.slug,
                status: portal.status,
                publicUrl,
                studioEditUrl: studioUrl,
                stepsCount: portal.steps.length,
                message: `Created "${portal.title}" (${portal.status}). Client link: ${publicUrl} | Edit in Studio: ${studioUrl}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    'list_portals',
    {
      title: 'List Portals',
      description: 'List all client onboarding and intake portals with view and submission counts.',
      inputSchema: {
        status: z
          .enum(['draft', 'published', 'archived'])
          .optional()
          .describe('Optional filter by portal status'),
      },
    },
    async ({ status }) => {
      const portals = await listPortals(status);
      const allSubmissions = await listSubmissions();
      const summary = portals.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        clientName: p.clientName,
        category: p.category,
        status: p.status,
        views: p.views,
        submissionsCount: allSubmissions.filter((s) => s.portalId === p.id).length,
        stepsCount: p.steps.length,
        publicUrl: `${baseUrl}/p/${p.slug}`,
        studioEditUrl: `${baseUrl}/studio/portals/${p.id}`,
        updatedAt: p.updatedAt,
      }));

      return {
        content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }],
      };
    }
  );

  server.registerTool(
    'get_portal',
    {
      title: 'Get Portal Details',
      description: 'Get the full structure, steps, fields, and URLs of a portal by ID or slug.',
      inputSchema: {
        idOrSlug: z.string().describe('Portal ID (ptl_...) or URL slug'),
      },
    },
    async ({ idOrSlug }) => {
      const portal = await getPortalByIdOrSlug(idOrSlug);
      if (!portal) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Portal not found: ${idOrSlug}` }],
        };
      }
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                ...portal,
                publicUrl: `${baseUrl}/p/${portal.slug}`,
                studioEditUrl: `${baseUrl}/studio/portals/${portal.id}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    'update_portal',
    {
      title: 'Update Portal',
      description: 'Update an existing portal title, welcome message, brand color, status, or steps.',
      inputSchema: {
        idOrSlug: z.string().describe('Portal ID or slug'),
        title: z.string().optional(),
        clientName: z.string().optional(),
        welcomeMessage: z.string().optional(),
        brandColor: z.string().optional(),
        status: z.enum(['draft', 'published', 'archived']).optional(),
        passcode: z.string().optional(),
        steps: z.array(StepSchema).optional(),
      },
    },
    async ({ idOrSlug, steps, ...rest }) => {
      const updated = await updatePortal(
        idOrSlug,
        {
          ...rest,
          ...(steps ? { steps: normalizeSteps(steps) } : {}),
        },
        'claude_mcp'
      );
      if (!updated) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Portal not found: ${idOrSlug}` }],
        };
      }
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                success: true,
                id: updated.id,
                slug: updated.slug,
                status: updated.status,
                publicUrl: `${baseUrl}/p/${updated.slug}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    'add_portal_step',
    {
      title: 'Add Step to Portal',
      description: 'Append a new form, checklist, or sign-off step to an existing portal.',
      inputSchema: {
        idOrSlug: z.string().describe('Portal ID or slug'),
        step: StepSchema,
      },
    },
    async ({ idOrSlug, step }) => {
      const existing = await getPortalByIdOrSlug(idOrSlug);
      if (!existing) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Portal not found: ${idOrSlug}` }],
        };
      }
      const [normalized] = normalizeSteps([step]);
      const updated = await updatePortal(
        existing.id,
        { steps: [...existing.steps, normalized] },
        'claude_mcp'
      );
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                success: true,
                portalId: updated?.id,
                totalSteps: updated?.steps.length,
                addedStepTitle: normalized.title,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    'list_submissions',
    {
      title: 'List Client Submissions',
      description:
        'Fetch real client submissions from live portals so you can review answers, check signed agreements, or draft follow-up emails.',
      inputSchema: {
        portalIdOrSlug: z.string().optional().describe('Optional portal ID or slug to filter by'),
        status: z
          .enum(['new', 'in_review', 'approved', 'needs_changes'])
          .optional()
          .describe('Optional submission status filter'),
      },
    },
    async ({ portalIdOrSlug, status }) => {
      const items = await listSubmissions({ portalIdOrSlug, status });
      return {
        content: [{ type: 'text', text: JSON.stringify(items, null, 2) }],
      };
    }
  );

  server.registerTool(
    'update_submission_status',
    {
      title: 'Update Submission Status',
      description: 'Approve, flag for changes, or add a reviewer note to a client submission.',
      inputSchema: {
        submissionId: z.string().describe('Submission ID (sub_...)'),
        status: z.enum(['new', 'in_review', 'approved', 'needs_changes']),
        reviewerNote: z.string().optional().describe('Optional note for the team'),
      },
    },
    async ({ submissionId, status, reviewerNote }) => {
      const updated = await updateSubmission(submissionId, { status, reviewerNote }, 'claude_mcp');
      if (!updated) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Submission not found: ${submissionId}` }],
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify({ success: true, submission: updated }, null, 2) }],
      };
    }
  );

  server.registerTool(
    'get_portal_analytics',
    {
      title: 'Get Workspace & Portal Analytics',
      description: 'Retrieve live views, submission counts, conversion rate, and recent activity.',
      inputSchema: {},
    },
    async () => {
      const analytics = await getAnalyticsSummary();
      const recentActivities = await listActivities(10);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ analytics, recentActivities }, null, 2),
          },
        ],
      };
    }
  );

  server.registerResource(
    'all-portals',
    'clientflow://portals',
    {
      title: 'All ClientFlow Portals',
      description: 'Live JSON index of all onboarding portals in the workspace.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(await listPortals(), null, 2),
        },
      ],
    })
  );

  server.registerResource(
    'recent-submissions',
    'clientflow://submissions/recent',
    {
      title: 'Recent Client Submissions',
      description: 'Latest client intake submissions and sign-offs.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify((await listSubmissions()).slice(0, 20), null, 2),
        },
      ],
    })
  );

  server.registerPrompt(
    'onboard-new-client',
    {
      title: 'Onboard a New Client',
      description: 'Generate and publish a tailored multi-step onboarding portal for a new client.',
      argsSchema: {
        clientName: z.string().describe('Name of the client company'),
        serviceType: z.string().describe('Service being delivered, e.g. Brand Design, Tax Advisory, SaaS Implementation'),
      },
    },
    ({ clientName, serviceType }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Create a live ClientFlow onboarding portal for "${clientName}" for our "${serviceType}" engagement using the create_portal tool. Include: (1) a Discovery form step with 4-5 tailored questions, (2) a Pre-Kickoff Asset Checklist step, and (3) a Scope & Timeline Sign-Off step. Publish it immediately and share the public link.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'review-submissions',
    {
      title: 'Review Pending Submissions',
      description: 'Inspect new client submissions and draft a kickoff summary.',
    },
    () => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: 'Call list_submissions and get_portal_analytics, summarize any submissions with status "new", highlight missing items or risks, and draft a concise kickoff email for each client.',
          },
        },
      ],
    })
  );

  return server;
}
