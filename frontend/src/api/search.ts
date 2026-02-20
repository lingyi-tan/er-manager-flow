const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const triggerSearch = async (docId: string) => {
  console.log('Triggering search for:', docId);
  const response = await fetch(`/api/v1/search/trigger`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ doc_id: docId }),
  });

  if (!response.ok) {
    console.error('Search trigger failed:', response.status, response.statusText);
    throw new Error('Failed to trigger search');
  }

  return response.json();
};
