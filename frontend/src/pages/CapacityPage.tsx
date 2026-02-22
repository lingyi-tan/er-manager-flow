import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { CapacityChart } from '@/components/capacity/CapacityChart';
import { ERDetailPanel } from '@/components/er/ERDetailPanel';
import { useERContext } from '@/context/ERContext';

const CapacityPage = () => {
  const { ers } = useERContext();
  const [selectedERId, setSelectedERId] = useState<string | null>(null);
  const selectedER = ers.find(er => er.id === selectedERId) ?? null;

  return (
    <PageLayout title="Team Capacity">
      <div className="flex h-[calc(100vh-8rem)]">
        <div className={`flex-1 overflow-hidden transition-all ${selectedERId ? 'min-w-0' : ''}`}>
          <CapacityChart onSelectER={setSelectedERId} selectedERId={selectedERId} />
        </div>
        {selectedERId && (
          <ERDetailPanel er={selectedER} onClose={() => setSelectedERId(null)} />
        )}
      </div>
    </PageLayout>
  );
};

export default CapacityPage;
