import { normalizeLeadStatus } from '@/lib/leadStatuses';

export const DEFAULT_PERMISSIONS = [
  'dashboard',
  'leads',
  'clients',
  'proposals',
  'invoices',
  'accounts',
  'employees',
  'projects',
];

export function mapCompanyProfile(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    companyName: row.company_name,
    address: row.address ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    website: row.website ?? '',
    taxNumber: row.tax_number ?? '',
    lastInvoiceNumber: row.last_invoice_number ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapEmployee(row: any, includeSecrets = false) {
  if (!row) return null;
  const base = {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status as 'active' | 'inactive',
    permissions: Array.isArray(row.permissions) ? row.permissions : DEFAULT_PERMISSIONS,
    createdAt: row.created_at,
  };

  if (includeSecrets) {
    return {
      ...base,
      password: row.password ?? undefined,
      resetPasswordToken: row.reset_password_token ?? undefined,
      resetPasswordExpires: row.reset_password_expires ?? undefined,
    };
  }

  return base;
}

export function mapLead(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    status: normalizeLeadStatus(row.status),
    notes: row.notes ?? '',
    criteria: row.criteria && typeof row.criteria === 'object' ? row.criteria : {},
    followups: Array.isArray(row.followups) ? row.followups : [],
    links: Array.isArray(row.links) ? row.links : [],
    createdAt: row.created_at,
  };
}

export function mapClient(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    companyName: row.company_name,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    leadId: row.lead ? mapLead(row.lead) : (row.lead_id ?? undefined),
    address: row.address ?? '',
    links: Array.isArray(row.links) ? row.links : [],
    createdAt: row.created_at,
  };
}

export function mapProposal(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    leadId: row.lead ? mapLead(row.lead) : (row.lead_id ?? undefined),
    clientId: row.client ? mapClient(row.client) : (row.client_id ?? undefined),
    title: row.title,
    details: row.details ?? '',
    items: Array.isArray(row.items) ? row.items : [],
    totalAmount: Number(row.total_amount ?? 0),
    status: row.status as 'saved' | 'shared' | 'completed' | 'declined',
    currency: (row.currency ?? 'USD') as 'USD' | 'LKR' | 'GBP' | 'AUD',
    version: row.version ?? 'v1.0',
    token: row.token,
    signatureName: row.signature_name ?? undefined,
    signatureEmail: row.signature_email ?? undefined,
    signaturePhone: row.signature_phone ?? undefined,
    signatureData: row.signature_data ?? undefined,
    signedAt: row.signed_at ?? undefined,
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    scopeOfWork: Array.isArray(row.scope_of_work) ? row.scope_of_work : [],
    paymentTerms: Array.isArray(row.payment_terms) ? row.payment_terms : [],
    serviceId: row.service_id ?? undefined,
    projectChecklist: Array.isArray(row.project_checklist) ? row.project_checklist : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
  };
}

export function mapInvoice(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    invoiceNumber: row.invoice_number,
    clientId: row.client ? mapClient(row.client) : row.client_id,
    proposalId: row.proposal ? mapProposal(row.proposal) : (row.proposal_id ?? undefined),
    issueDate: row.issue_date,
    dueDate: row.due_date,
    items: Array.isArray(row.items) ? row.items : [],
    totalAmount: Number(row.total_amount ?? 0),
    currency: (row.currency ?? 'USD') as 'USD' | 'LKR' | 'GBP' | 'AUD',
    status: row.status as 'unpaid' | 'paid',
    paymentDate: row.payment_date ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapAccountTransaction(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    type: row.type as 'income' | 'expense',
    amount: Number(row.amount ?? 0),
    category: row.category,
    description: row.description,
    date: row.date,
    referenceInvoiceId: row.reference_invoice_id ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapProject(row: any) {
  if (!row) return null;
  const employees = Array.isArray(row.project_employees)
    ? row.project_employees
        .map((pe: any) => (pe?.employee ? mapEmployee(pe.employee) : null))
        .filter(Boolean)
    : Array.isArray(row.employees)
      ? row.employees
      : [];

  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    clientId: row.client ? mapClient(row.client) : row.client_id,
    proposalId: row.proposal ? mapProposal(row.proposal) : (row.proposal_id ?? undefined),
    description: row.description ?? '',
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status as 'planning' | 'active' | 'completed' | 'on_hold',
    employees,
    createdAt: row.created_at,
  };
}

export function mapTask(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description ?? '',
    status: row.status as 'todo' | 'in_progress' | 'review' | 'completed',
    assigneeId: row.assignee ? mapEmployee(row.assignee) : (row.assignee_id ?? undefined),
    dueDate: row.due_date ?? undefined,
    subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
    createdAt: row.created_at,
  };
}

export function mapProjectService(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    slug: row.slug ?? undefined,
    name: row.name,
    category: row.category ?? 'Web Development',
    title: row.title,
    details: row.details ?? '',
    currency: (row.currency ?? 'LKR') as 'USD' | 'LKR' | 'GBP' | 'AUD',
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    scopeOfWork: Array.isArray(row.scope_of_work) ? row.scope_of_work : [],
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    items: Array.isArray(row.items) ? row.items : [],
    paymentTerms: Array.isArray(row.payment_terms) ? row.payment_terms : [],
    defaultChecklist: Array.isArray(row.default_checklist) ? row.default_checklist : [],
    isActive: row.is_active !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProposalChecklist(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    proposalId: row.proposal ? mapProposal(row.proposal) : row.proposal_id,
    clientId: row.client ? mapClient(row.client) : (row.client_id ?? undefined),
    serviceId: row.service_id ?? undefined,
    title: row.title,
    items: Array.isArray(row.items) ? row.items : [],
    status: (row.status ?? 'in_progress') as 'in_progress' | 'completed',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
