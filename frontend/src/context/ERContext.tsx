import { createContext, useContext, ReactNode } from 'react';
import { ExpertRequest, ERStatus } from '@/types/er';
import { useERs } from '@/hooks/useERs';
import { useUpdateER, useUpdateERStatus, useReorderERs } from '@/hooks/useERMutations';
import { mockERs } from '@/data/mockData';

interface ERContextType {
  ers: ExpertRequest[];
  updateER: (id: string, updates: Partial<ExpertRequest>) => void;
  updateERStatus: (id: string, status: ERStatus) => void;
  reorderERs: (startIndex: number, endIndex: number) => void;
  isLoading: boolean;
  error: Error | null;
}

const ERContext = createContext<ERContextType | undefined>(undefined);

export function ERProvider({ children }: { children: ReactNode }) {
  const { data: ers, isLoading, error } = useERs();
  const updateERMutation = useUpdateER();
  const updateERStatusMutation = useUpdateERStatus();
  const reorderERsMutation = useReorderERs();

  // Fall back to mock data while loading, on error, or when API returns empty
  const resolvedERs = ers && ers.length > 0 ? ers : mockERs;

  const updateER = (id: string, updates: Partial<ExpertRequest>) => {
    const body: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (key.startsWith('fsa_')) {
        body[key] = value;
      }
    }
    if (Object.keys(body).length > 0) {
      updateERMutation.mutate({ id, body });
    }
  };

  const updateERStatus = (id: string, status: ERStatus) => {
    updateERStatusMutation.mutate({ id, status });
  };

  const reorderERs = (startIndex: number, endIndex: number) => {
    const reordered = Array.from(resolvedERs);
    const [removed] = reordered.splice(startIndex, 1);
    reordered.splice(endIndex, 0, removed);
    const order = reordered.map((er, i) => ({ id: er.id, fsa_sort_order: i }));
    reorderERsMutation.mutate({ order });
  };

  return (
    <ERContext.Provider
      value={{
        ers: resolvedERs,
        updateER,
        updateERStatus,
        reorderERs,
        isLoading,
        error: error as Error | null,
      }}
    >
      {children}
    </ERContext.Provider>
  );
}

export function useERContext() {
  const context = useContext(ERContext);
  if (!context) throw new Error('useERContext must be used within ERProvider');
  return context;
}
