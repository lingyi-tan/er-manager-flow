import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ExpertRequest, ERStatus } from '@/types/er';
import {
  updateER as apiUpdateER,
  updateERStatus as apiUpdateERStatus,
  addWeeklyUpdate as apiAddWeeklyUpdate,
  reorderERs as apiReorderERs,
  UpdateERBody,
  AddWeeklyUpdateBody,
  ReorderBody,
} from '@/api/er';
import { ER_KEYS } from './useERs';
import { toast } from 'sonner';

export function useUpdateER() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateERBody }) =>
      apiUpdateER(id, body),
    onMutate: async ({ id, body }) => {
      await queryClient.cancelQueries({ queryKey: ER_KEYS.all });
      const previous = queryClient.getQueryData<ExpertRequest[]>(ER_KEYS.list());
      if (previous) {
        queryClient.setQueryData<ExpertRequest[]>(
          ER_KEYS.list(),
          previous.map(er => (er.id === id ? { ...er, ...body } as ExpertRequest : er)),
        );
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ER_KEYS.list(), context.previous);
      }
      toast.error('Failed to update ER');
    },
    onSuccess: () => {
      toast.success('ER updated');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ER_KEYS.all });
    },
  });
}

export function useUpdateERStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ERStatus }) =>
      apiUpdateERStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ER_KEYS.all });
      const previous = queryClient.getQueryData<ExpertRequest[]>(ER_KEYS.list());
      if (previous) {
        queryClient.setQueryData<ExpertRequest[]>(
          ER_KEYS.list(),
          previous.map(er =>
            er.id === id
              ? {
                  ...er,
                  fsa_status: status,
                  ...(status === 'Closed' || status === 'Completed'
                    ? { fsa_end_date: new Date().toISOString().split('T')[0] }
                    : {}),
                }
              : er,
          ),
        );
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ER_KEYS.list(), context.previous);
      }
      toast.error('Failed to update status');
    },
    onSuccess: (_data, { status }) => {
      toast.success(`Status changed to ${status}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ER_KEYS.all });
    },
  });
}

export function useAddWeeklyUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: AddWeeklyUpdateBody }) =>
      apiAddWeeklyUpdate(id, body),
    onSuccess: () => {
      toast.success('Weekly update added');
    },
    onError: () => {
      toast.error('Failed to add weekly update');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ER_KEYS.all });
    },
  });
}

export function useReorderERs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ReorderBody) => apiReorderERs(body),
    onError: () => {
      toast.error('Failed to reorder ERs');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ER_KEYS.all });
    },
  });
}
