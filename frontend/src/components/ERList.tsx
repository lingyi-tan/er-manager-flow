import { useEffect, useState } from 'react';
import { ER } from '@/types/er';
import { fetchAllERs } from '@/api/er';
import { useNavigate } from 'react-router-dom';

export const ERList = () => {
  const [ers, setErs] = useState<ER[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadERs = async () => {
      try {
        const data = await fetchAllERs();
        setErs(data);
      } catch (err) {
        setError('Failed to load ERs');
      } finally {
        setLoading(false);
      }
    };
    loadERs();
  }, []);

  if (loading) return <div className="text-center p-8">Loading...</div>;
  if (error) return <div className="text-center p-8 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Expert Requests</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ers.map((er) => (
          <div 
            key={er.id} 
            onClick={() => navigate(`/ers/${er.id}`)}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer border border-gray-200"
          >
            <h2 className="text-xl font-semibold mb-2 text-gray-800">{er.title}</h2>
            <div className="flex items-center justify-between mt-4">
               <span className="text-sm text-gray-500">ID: {er.id}</span>
               {er.status && er.status !== 'Unknown' && (
                 <span className={`px-2 py-1 rounded text-xs font-medium ${
                   er.status === 'Closed' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                 }`}>
                   {er.status}
                 </span>
               )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
