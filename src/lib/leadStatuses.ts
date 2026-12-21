export const LEAD_STATUS_VALUES = [
  'prospect',
  'lead',
  'qualified_lead',
  'proposal_preparation',
  'proposal_sent',
  'sale_win',
  'sale_lose',
] as const;

export type LeadStatus = (typeof LEAD_STATUS_VALUES)[number];

export interface LeadStageMeta {
  key: LeadStatus;
  label: string;
  shortLabel: string;
  dotClass: string;
  badgeClass: string;
  columnAccentClass: string;
  emptyHint: string;
}

export const LEAD_STAGES: LeadStageMeta[] = [
  {
    key: 'prospect',
    label: 'Prospect',
    shortLabel: 'Prospect',
    dotClass: 'bg-sky-500',
    badgeClass:
      'bg-sky-100 text-sky-900 dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60',
    columnAccentClass: 'bg-sky-500',
    emptyHint: 'Drop cold or inbound prospects here',
  },
  {
    key: 'lead',
    label: 'Lead',
    shortLabel: 'Lead',
    dotClass: 'bg-blue-600',
    badgeClass:
      'bg-blue-100 text-blue-900 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
    columnAccentClass: 'bg-blue-600',
    emptyHint: 'Drop contacted leads in active outreach',
  },
  {
    key: 'qualified_lead',
    label: 'Qualified Leads',
    shortLabel: 'Qualified',
    dotClass: 'bg-indigo-500',
    badgeClass:
      'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60',
    columnAccentClass: 'bg-indigo-500',
    emptyHint: 'Drop vetted opportunities ready for scoping',
  },
  {
    key: 'proposal_preparation',
    label: 'Proposal Preparation',
    shortLabel: 'Prep Proposal',
    dotClass: 'bg-amber-500',
    badgeClass:
      'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
    columnAccentClass: 'bg-amber-500',
    emptyHint: 'Drop leads while drafting scope & pricing',
  },
  {
    key: 'proposal_sent',
    label: 'Proposal Sent',
    shortLabel: 'Proposal Sent',
    dotClass: 'bg-purple-500',
    badgeClass:
      'bg-purple-100 text-purple-900 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60',
    columnAccentClass: 'bg-purple-500',
    emptyHint: 'Drop leads awaiting client signature',
  },
  {
    key: 'sale_win',
    label: 'Sale Win',
    shortLabel: 'Sale Win',
    dotClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60',
    columnAccentClass: 'bg-emerald-500',
    emptyHint: 'Drop closed-won deals here',
  },
  {
    key: 'sale_lose',
    label: 'Sale Lose',
    shortLabel: 'Sale Lose',
    dotClass: 'bg-rose-500',
    badgeClass:
      'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60',
    columnAccentClass: 'bg-rose-500',
    emptyHint: 'Drop closed-lost opportunities here',
  },
];

const LEGACY_MAP: Record<string, LeadStatus> = {
  new: 'prospect',
  contacted: 'lead',
  converted: 'sale_win',
  lost: 'sale_lose',
};

export function isValidLeadStatus(val: unknown): val is LeadStatus {
  return (
    typeof val === 'string' &&
    (LEAD_STATUS_VALUES as readonly string[]).includes(val)
  );
}

export function normalizeLeadStatus(raw?: string | null): LeadStatus {
  if (!raw) return 'prospect';
  if (isValidLeadStatus(raw)) return raw;
  if (raw in LEGACY_MAP) return LEGACY_MAP[raw];
  return 'prospect';
}

export function getLeadStageMeta(status?: string | null): LeadStageMeta {
  const normalized = normalizeLeadStatus(status);
  return LEAD_STAGES.find((s) => s.key === normalized) || LEAD_STAGES[0];
}

export const CRITERIA_LABELS = {
  marketScope: {
    local: 'Local',
    international: 'International',
  },
  businessSize: {
    new: 'New Business',
    small: 'Small Business',
    established: 'Established',
    corporate: 'Corporate',
  },
  requirementStatus: {
    high: 'High Priority',
    medium: 'Medium Priority',
    low: 'Low Priority',
  },
  decisionMakerAccess: {
    direct_owner: 'Direct Owner',
    assigned_contact: 'Assigned Contact',
    someone_to_contact: 'Someone to Contact',
  },
  communicationInterest: {
    high: 'High Interest',
    medium: 'Moderate Interest',
    low: 'Low Interest',
  },
} as const;

export function countCompletedCriteria(criteria?: Record<string, any> | null): number {
  if (!criteria) return 0;
  const keys = [
    'marketScope',
    'industry',
    'businessSize',
    'requirementStatus',
    'budget',
    'decisionMakerAccess',
    'communicationInterest',
  ];
  return keys.filter((k) => {
    const val = criteria[k];
    return typeof val === 'string' && val.trim().length > 0;
  }).length;
}

