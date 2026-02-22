import { PageLayout } from '@/components/layout/PageLayout';
import { ERKanbanBoard } from '@/components/er/ERKanbanBoard';

const KanbanView = () => {
  return (
    <PageLayout title="Kanban Board">
      <ERKanbanBoard />
    </PageLayout>
  );
};

export default KanbanView;
