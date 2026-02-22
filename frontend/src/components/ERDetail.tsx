import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ExpertRequest } from '@/types/er';
import { fetchERDetails } from '@/api/er';
import { useERContext } from '@/context/ERContext';

const AssetButton = ({ label, url, colorClass, icon }: { label: string, url?: string, colorClass: string, icon: React.ReactNode }) => {
  const Component = url ? 'a' : 'button';
  const props = url ? { href: url, target: "_blank", rel: "noopener noreferrer" } : { disabled: true };

  return (
    <Component
      {...props}
      className={`flex items-center justify-center gap-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg transition text-xs font-medium text-gray-300 ${url ? 'hover:bg-gray-700 cursor-pointer hover:text-white' : 'opacity-40 cursor-not-allowed'}`}
    >
      <span className={colorClass}>{label}</span>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {icon}
      </svg>
    </Component>
  );
};

import { triggerSearch } from '@/api/search';

export const ERDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { ers } = useERContext();
  const [er, setEr] = useState<ExpertRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const loadER = async () => {
      try {
        const data = await fetchERDetails(id);
        setEr(data);
      } catch (err) {
        // Fall back to context data (mock or cached)
        const found = ers.find(e => e.id === id);
        if (found) {
          setEr(found);
        } else {
          setError('Failed to load ER details');
        }
      } finally {
        setLoading(false);
      }
    };
    loadER();
  }, [id, ers]);

  if (loading) return <div className="flex justify-center items-center min-h-screen bg-gray-50 text-gray-600">Loading...</div>;
  if (error || !er) return <div className="text-center p-8 text-red-500">{error || 'ER not found'}</div>;

  const relevantProjects = er.similar_documents || [];

  const handleRunSearch = async () => {
    if (!er?.id) return;
    setIsSearching(true);
    try {
        await triggerSearch(er.id);
        const updatedEr = await fetchERDetails(er.id);
        setEr(updatedEr);
    } catch (err) {
        console.error("Search failed:", err);
    } finally {
        setIsSearching(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return null;
    if (date.seconds) {
        return new Date(date.seconds * 1000).toLocaleString();
    }
    return new Date(date).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate('/ers')}
          className="mb-6 text-gray-500 hover:text-gray-900 transition flex items-center gap-2 font-medium"
        >
          &larr; Back to all ERs
        </button>

        {/* Main Header Card */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 mb-8 relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-2">
                            {er.opportunity_name || er.er_name || 'Untitled ER'}
                        </h1>
                        <h2 className="text-2xl font-bold text-blue-600 mb-2">
                            {er.account_name || 'Unknown Customer'}
                        </h2>
                        <span className="inline-block bg-gray-50 text-gray-400 text-xs px-2 py-0.5 rounded font-mono border border-gray-100">
                            {er.id}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-8">
                     {er.stage && (
                         <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${
                             er.stage === 'Closed' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
                         }`}>
                            Stage: {er.stage}
                         </span>
                    )}
                    {er.workload_progress && (
                         <span className="px-3 py-1 rounded-full text-sm font-semibold border bg-blue-50 text-blue-700 border-blue-200">
                            Workload: {er.workload_progress}
                         </span>
                    )}
                    {er.account_segment && (
                        <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                            Segment: {er.account_segment}
                        </span>
                    )}
                </div>

                <div className="grid md:grid-cols-3 gap-8 mt-8 border-t border-gray-100 pt-8">
                    <div className="md:col-span-2 space-y-6">
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Use Case / Summary</h3>
                            <p className="text-gray-900 text-3xl font-light leading-snug">
                                {er.genai_summary || er.genai_tldr || er.details || 'No details available.'}
                            </p>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Tech Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {er.product ? (
                                    er.product.split(',').map((tech: string, i: number) => (
                                        <span key={i} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium border border-blue-100">
                                            {tech.trim()}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-gray-400 italic">Not specified</span>
                                )}
                            </div>
                        </div>
                        {er.industry && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Industry</h3>
                                <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-md text-sm font-medium border border-purple-100">
                                    {er.industry}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full blur-3xl opacity-50 z-0 pointer-events-none"></div>
        </div>

        {/* Similar Documents Section */}
        {relevantProjects.length > 0 && (
            <div className="mt-16">

                 <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-4">
                         <h2 className="text-2xl font-bold text-gray-900">Similar ERs</h2>
                         <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                             {relevantProjects.length} Found
                         </span>
                     </div>
                     <div className="flex flex-col items-end gap-1">
                         <button
                             onClick={handleRunSearch}
                             disabled={isSearching}
                             className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                                 isSearching
                                 ? 'bg-gray-100 text-gray-400 cursor-wait'
                                 : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow'
                             }`}
                         >
                             {isSearching ? (
                                 <>
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Searching...</span>
                                 </>
                             ) : (
                                 <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Re-run Search</span>
                                 </>
                             )}
                         </button>
                         <span className="text-xs text-gray-400">
                             Last updated: {er.last_search_at ? formatDate(er.last_search_at) : 'Unknown'}
                         </span>
                     </div>
                 </div>

                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {relevantProjects.map((match: any) => (
                        <div key={match.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col h-full ring-1 ring-gray-900/5">
                            <div className="mb-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2" title={match.opportunity_name}>
                                        <Link to={`/ers/${match.id}`} className="hover:text-blue-600 transition-colors">
                                            {match.opportunity_name}
                                        </Link>
                                    </h3>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-3">
                                     {match.account_name && (
                                         <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 truncate max-w-[150px]">
                                             {match.account_name}
                                         </span>
                                     )}
                                     <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                                         {match.id}
                                     </span>
                                    {match.stage && (
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                                            match.stage === 'Closed' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'
                                        }`}>
                                            {match.stage}
                                        </span>
                                    )}
                                    {match.product && (
                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium border border-blue-100 truncate max-w-[200px]" title={match.product}>
                                            {match.product}
                                        </span>
                                    )}
                                    {match.industry && (
                                        <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs font-medium border border-purple-100">
                                            {match.industry}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {(match.genai_summary || match.genai_tldr) && (
                                <p className="text-sm text-gray-600 mb-6 flex-grow">
                                    {match.genai_summary || match.genai_tldr}
                                </p>
                            )}

                             {/* Why it matches box */}
                             <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-6">
                                <p className="text-xs text-amber-800 font-bold uppercase mb-1">Match Reason</p>
                                <p className="text-xs text-amber-700 leading-relaxed">
                                    {match.explanation}
                                </p>
                             </div>

                            <div className="mt-auto pt-4 border-t border-gray-100">
                                <div className="grid grid-cols-2 gap-2">
                                    <AssetButton
                                        label="GitLab"
                                        url={match.assets?.['Code Repo']}
                                        colorClass="text-orange-500"
                                        icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />}
                                    />
                                    <AssetButton
                                        label="Scope"
                                        url={match.assets?.['Scope Document']}
                                        colorClass="text-blue-500"
                                        icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />}
                                    />
                                    <AssetButton
                                        label="Arch"
                                        url={match.assets?.['Solution Document'] || match.assets?.['Slides']}
                                        colorClass="text-purple-500"
                                        icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />}
                                    />
                                     {match.details && match.details.startsWith('http') && (
                                         <AssetButton
                                            label="Link"
                                            url={match.details}
                                            colorClass="text-cyan-500"
                                            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        )}
      </div>
    </div>
  );
};
