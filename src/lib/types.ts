export type FieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'url'
  | 'select'
  | 'number'
  | 'date'
  | 'checkbox';

export interface PortalField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  helpText?: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  required?: boolean;
}

export type StepKind = 'form' | 'checklist' | 'signoff';

export interface PortalStep {
  id: string;
  title: string;
  description?: string;
  kind: StepKind;
  fields?: PortalField[];
  checklist?: ChecklistItem[];
  signoffStatement?: string;
}

export type PortalStatus = 'draft' | 'published' | 'archived';

export interface Portal {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  category: string;
  welcomeMessage: string;
  brandColor: string;
  status: PortalStatus;
  passcode?: string;
  webhookUrl?: string;
  views: number;
  steps: PortalStep[];
  createdBy: 'claude_mcp' | 'studio_ui';
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'new' | 'in_review' | 'approved' | 'needs_changes';

export interface PortalSubmission {
  id: string;
  portalId: string;
  portalSlug: string;
  portalTitle: string;
  clientName: string;
  clientEmail: string;
  answers: Record<string, string | boolean>;
  completedChecklistIds: string[];
  signatureName?: string;
  signedAt?: string;
  status: SubmissionStatus;
  reviewerNote?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface WebhookDelivery {
  id: string;
  portalId: string;
  event: string;
  url: string;
  statusCode: number | null;
  ok: boolean;
  payloadPreview: string;
  deliveredAt: string;
}

export interface ActivityEvent {
  id: string;
  actor: 'claude_mcp' | 'studio_user' | 'client';
  action: string;
  targetTitle: string;
  detail: string;
  timestamp: string;
}

export interface WorkspaceSettings {
  workspaceName: string;
  ownerEmail: string;
  mcpApiKey: string;
  defaultWebhookUrl?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  settings: WorkspaceSettings;
  users: UserAccount[];
  portals: Portal[];
  submissions: PortalSubmission[];
  webhooks: WebhookDelivery[];
  activities: ActivityEvent[];
}
