import { ER } from '@/types/er';

export const fetchAllERs = async (): Promise<ER[]> => {
  const response = await fetch('/api/v1/ers');
  if (!response.ok) {
    throw new Error('Failed to fetch ERs');
  }
  return response.json();
};

export const fetchERDetails = async (id: string): Promise<ER> => {
  // Add timestamp to prevent caching
  const response = await fetch(`/api/v1/ers/${id}?t=${new Date().getTime()}`);
  if (!response.ok) {
    throw new Error('Failed to fetch ER details');
  }
  return response.json();
};
