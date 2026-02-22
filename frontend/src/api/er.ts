import { ER, ExpertRequest, ERStatus } from '@/types/er';
import { apiFetch } from './client';

// ── Simple list endpoints (used by dev's ERList/ERDetail) ──

export const fetchAllERs = async (): Promise<ER[]> => {
  return apiFetch('/api/v1/ers');
};

export const fetchERDetails = async (id: string): Promise<ExpertRequest> => {
  return apiFetch(`/api/v1/ers/${id}?t=${new Date().getTime()}`);
};

// ── Full data endpoints (used by expert-flow views) ──

export interface UpdateERBody {
  fsa_status?: ERStatus;
  fsa_start_date?: string;
  fsa_end_date?: string;
  fsa_er_usecase?: string;
  fsa_er_products?: string[];
  fsa_er_tags?: string[];
  fsa_er_category?: string[];
  fsa_er_insights?: string;
  fsa_er_retro?: string;
  fsa_prod_retro?: string;
  fsa_er_pillar_solution_type?: string;
  fsa_sentiment?: string;
  fsa_blockers?: string[];
  fsa_stakeholders?: { name: string; role: string; link?: string }[];
  fsa_collaborators?: string[];
  fsa_hygiene_status?: string;
  fsa_effort_percentage?: number;
  fsa_member_effort?: Record<string, number>;
  fsa_sort_order?: number;
}

export interface AddWeeklyUpdateBody {
  date: string;
  content: string;
  author: string;
}

export interface ReorderBody {
  order: { id: string; fsa_sort_order: number }[];
}

export function fetchERs(params?: {
  fsa_status?: string;
  assigned_ce_name?: string;
}): Promise<ExpertRequest[]> {
  const query = new URLSearchParams();
  if (params?.fsa_status) query.set('fsa_status', params.fsa_status);
  if (params?.assigned_ce_name) query.set('assigned_ce_name', params.assigned_ce_name);
  const qs = query.toString();
  return apiFetch(`/api/v1/ers/full${qs ? `?${qs}` : ''}`);
}

export function fetchER(id: string): Promise<ExpertRequest> {
  return apiFetch(`/api/v1/ers/${id}`);
}

export function updateER(id: string, body: UpdateERBody): Promise<ExpertRequest> {
  return apiFetch(`/api/v1/ers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function updateERStatus(id: string, fsa_status: ERStatus): Promise<ExpertRequest> {
  return apiFetch(`/api/v1/ers/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ fsa_status }),
  });
}

export function addWeeklyUpdate(id: string, body: AddWeeklyUpdateBody): Promise<ExpertRequest> {
  return apiFetch(`/api/v1/ers/${id}/updates`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function reorderERs(body: ReorderBody): Promise<{ status: string; updated: number }> {
  return apiFetch('/api/v1/ers/reorder', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
