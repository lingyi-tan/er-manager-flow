// ─── Status & Enum Types ────────────────────────────────────

/** App-managed ER status (stored as fsa_status in Firestore) */
export type ERStatus = 'Discovery' | 'Scoping' | 'In Progress' | 'Completed' | 'Closed';

/** App-managed sentiment tracking (stored as fsa_sentiment) */
export type Sentiment = 'positive' | 'neutral' | 'negative' | 'at_risk';

/** App-managed hygiene status (stored as fsa_hygiene_status) */
export type HygieneStatus = 'complete' | 'incomplete' | 'needs_review';

// ─── Sub-document Types ─────────────────────────────────────

export interface Stakeholder {
  name: string;
  role: string;
  link?: string;
}

export interface WeeklyUpdate {
  date: string;
  content: string;
  author: string;
}

export interface Asset {
  type: string;
  url?: string;
  details?: { type: string; url: string }[];
  additional_details?: Record<string, string>;
}

export interface RevenueTracking {
  amount: number;
  data: string; // date string
}

export interface RelatedProject {
  id: string;
  opportunity_name: string;
  explanation: string;
  assets?: { [key: string]: string };
  industry?: string;
  product?: string;
  stage?: string;
  genai_summary?: string;
  genai_tldr?: string;
  details?: string;
  account_name?: string;
}

// ─── Simple ER (from GET /api/v1/ers list endpoint) ─────────

export interface ER {
  id: string;
  title: string;
  status?: string;
  [key: string]: any;
}

// ─── Expert Request (full Firestore document) ───────────────

export interface ExpertRequest {
  // ── Identity ──
  id: string;

  // ── Sheets-sourced fields (read-only in the app) ──
  account_name: string;
  account_region?: string;
  account_segment?: string;
  account_sub_region?: string;
  assigned_ce_name: string;
  assigned_ce_email?: string;
  ce_is_active?: string;
  created_at?: string;
  details: string;
  engagement_type?: string;
  expert_team?: string;
  genai_classification?: string;
  genai_summary?: string;
  genai_tldr?: string;
  opportunity_name: string;
  opportunity_amount: number;
  opportunity_stage_name: string;
  opportunity_vector_id?: string;
  product?: string;
  product_group?: string;
  request_start_date?: string;
  request_end_date?: string;
  requestor_name?: string;
  requestor_email?: string;
  status?: string;
  workload_name: string;
  workload_gross_revenue: number;
  workload_progress: string;
  workload_pillar?: string;
  workload_solution?: string;
  workload_vector_id?: string;
  industry?: string;
  stage?: string;
  er_name?: string;

  // ── Similarity search ──
  similar_documents?: RelatedProject[];
  last_search_at?: string | { seconds: number; nanoseconds: number };

  // ── App-managed fields (fsa_ prefix, editable in the app) ──
  fsa_status: ERStatus;
  fsa_start_date?: string;
  fsa_end_date?: string;
  fsa_er_usecase?: string;
  fsa_er_products: string[];
  fsa_er_tags: string[];
  fsa_er_category: string[];
  fsa_er_insights?: string;
  fsa_er_retro?: string;
  fsa_prod_retro?: string;
  fsa_er_pillar_solution_type?: string;
  fsa_weekly_update: WeeklyUpdate[];
  fsa_assets: Asset[];
  fsa_workload_gross_revenue_tracking: RevenueTracking[];
  fsa_sentiment?: Sentiment;
  fsa_blockers?: string[];
  fsa_stakeholders?: Stakeholder[];
  fsa_collaborators?: string[];
  fsa_hygiene_status?: HygieneStatus;
  fsa_effort_percentage?: number;
  fsa_member_effort?: Record<string, number>;
  fsa_sort_order?: number;
}

// ─── Constants ──────────────────────────────────────────────

export const STATUS_LABELS: Record<ERStatus, string> = {
  'Discovery': 'Discovery',
  'Scoping': 'Scoping',
  'In Progress': 'In Progress',
  'Completed': 'Completed',
  'Closed': 'Closed',
};

export const ER_STATUSES: ERStatus[] = ['Discovery', 'Scoping', 'In Progress', 'Completed', 'Closed'];

export const DEFAULT_EFFORT: Record<ERStatus, number> = {
  'Discovery': 0,
  'Scoping': 15,
  'In Progress': 65,
  'Completed': 0,
  'Closed': 0,
};

export const TEAM_MEMBERS = ['Alice Chen', 'Bob Martinez', 'Carol Kim', 'David Park', 'Eva Singh'];
