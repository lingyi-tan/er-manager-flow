import { useQuery } from '@tanstack/react-query';
import { fetchERs, fetchER } from '@/api/er';

export const ER_KEYS = {
  all: ['ers'] as const,
  list: (filters?: { fsa_status?: string; assigned_ce_name?: string }) =>
    [...ER_KEYS.all, 'list', filters ?? {}] as const,
  detail: (id: string) => [...ER_KEYS.all, 'detail', id] as const,
};

export function useERs(filters?: { fsa_status?: string; assigned_ce_name?: string }) {
  return useQuery({
    queryKey: ER_KEYS.list(filters),
    queryFn: () => fetchERs(filters),
  });
}

export function useER(id: string | null) {
  return useQuery({
    queryKey: ER_KEYS.detail(id ?? ''),
    queryFn: () => fetchER(id!),
    enabled: !!id,
  });
}
