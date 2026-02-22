import { z } from 'zod';

// ─── Enum Schemas ───────────────────────────────────────────

export const erStatusSchema = z.enum(['Discovery', 'Scoping', 'In Progress', 'Completed', 'Closed']);

export const sentimentSchema = z.enum(['positive', 'neutral', 'negative', 'at_risk']);

export const hygieneStatusSchema = z.enum(['complete', 'incomplete', 'needs_review']);

// ─── Sub-document Schemas ───────────────────────────────────

export const stakeholderSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  role: z.string().min(1, 'Role is required'),
  link: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export const weeklyUpdateSchema = z.object({
  date: z.string().min(1),
  content: z.string().min(1, 'Update content is required').max(5000),
  author: z.string().min(1),
});

export const assetSchema = z.object({
  type: z.string().min(1),
  url: z.string().optional(),
  details: z.array(z.object({ type: z.string(), url: z.string() })).optional(),
  additional_details: z.record(z.string()).optional(),
});

export const revenueTrackingSchema = z.object({
  amount: z.number().min(0),
  data: z.string().min(1),
});

// ─── Expert Request Schema ──────────────────────────────────

export const expertRequestSchema = z.object({
  id: z.string().min(1),

  // Sheets-sourced (read-only)
  account_name: z.string().min(1),
  account_region: z.string().optional(),
  account_segment: z.string().optional(),
  account_sub_region: z.string().optional(),
  assigned_ce_name: z.string().min(1),
  assigned_ce_email: z.string().optional(),
  ce_is_active: z.string().optional(),
  created_at: z.string().optional(),
  details: z.string().default(''),
  engagement_type: z.string().optional(),
  expert_team: z.string().optional(),
  genai_classification: z.string().optional(),
  genai_summary: z.string().optional(),
  genai_tldr: z.string().optional(),
  opportunity_name: z.string().min(1),
  opportunity_amount: z.number().min(0),
  opportunity_stage_name: z.string().min(1),
  opportunity_vector_id: z.string().optional(),
  product: z.string().optional(),
  product_group: z.string().optional(),
  request_start_date: z.string().optional(),
  request_end_date: z.string().optional(),
  requestor_name: z.string().optional(),
  requestor_email: z.string().optional(),
  status: z.string().optional(),
  workload_name: z.string().min(1),
  workload_gross_revenue: z.number().min(0),
  workload_progress: z.string().min(1),
  workload_pillar: z.string().optional(),
  workload_solution: z.string().optional(),
  workload_vector_id: z.string().optional(),

  // App-managed (fsa_ prefix)
  fsa_status: erStatusSchema.default('Discovery'),
  fsa_start_date: z.string().optional(),
  fsa_end_date: z.string().optional(),
  fsa_er_usecase: z.string().optional(),
  fsa_er_products: z.array(z.string()).default([]),
  fsa_er_tags: z.array(z.string()).default([]),
  fsa_er_category: z.array(z.string()).default([]),
  fsa_er_insights: z.string().optional(),
  fsa_er_retro: z.string().optional(),
  fsa_prod_retro: z.string().optional(),
  fsa_er_pillar_solution_type: z.string().optional(),
  fsa_weekly_update: z.array(weeklyUpdateSchema).default([]),
  fsa_assets: z.array(assetSchema).default([]),
  fsa_workload_gross_revenue_tracking: z.array(revenueTrackingSchema).default([]),

  // New app-managed fields
  fsa_sentiment: sentimentSchema.optional(),
  fsa_blockers: z.array(z.string()).optional(),
  fsa_stakeholders: z.array(stakeholderSchema).optional(),
  fsa_collaborators: z.array(z.string()).optional(),
  fsa_hygiene_status: hygieneStatusSchema.optional(),
  fsa_effort_percentage: z.number().min(0).max(100).optional(),
  fsa_member_effort: z.record(z.number()).optional(),
  fsa_sort_order: z.number().optional(),
});

/** Schema for PATCH updates — only app-managed fields, all partial */
export const updateERSchema = z.object({
  fsa_status: erStatusSchema.optional(),
  fsa_start_date: z.string().optional(),
  fsa_end_date: z.string().optional(),
  fsa_er_usecase: z.string().optional(),
  fsa_er_products: z.array(z.string()).optional(),
  fsa_er_tags: z.array(z.string()).optional(),
  fsa_er_category: z.array(z.string()).optional(),
  fsa_er_insights: z.string().optional(),
  fsa_er_retro: z.string().optional(),
  fsa_prod_retro: z.string().optional(),
  fsa_er_pillar_solution_type: z.string().optional(),
  fsa_weekly_update: z.array(weeklyUpdateSchema).optional(),
  fsa_assets: z.array(assetSchema).optional(),
  fsa_workload_gross_revenue_tracking: z.array(revenueTrackingSchema).optional(),
  fsa_sentiment: sentimentSchema.optional(),
  fsa_blockers: z.array(z.string()).optional(),
  fsa_stakeholders: z.array(stakeholderSchema).optional(),
  fsa_collaborators: z.array(z.string()).optional(),
  fsa_hygiene_status: hygieneStatusSchema.optional(),
  fsa_effort_percentage: z.number().min(0).max(100).optional(),
  fsa_member_effort: z.record(z.number()).optional(),
  fsa_sort_order: z.number().optional(),
});

export type UpdateERInput = z.infer<typeof updateERSchema>;
