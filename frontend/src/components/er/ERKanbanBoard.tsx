import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useERContext } from '@/context/ERContext';
import { ExpertRequest, ERStatus, STATUS_LABELS, ER_STATUSES } from '@/types/er';
import { ERCard } from './ERCard';
import { ERDetailPanel } from './ERDetailPanel';

export function ERKanbanBoard() {
  const { ers, updateERStatus, reorderERs, updateER } = useERContext();
  const [selectedERId, setSelectedERId] = useState<string | null>(null);
  const selectedER = ers.find(er => er.id === selectedERId) ?? null;

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    const newStatus = destination.droppableId as ERStatus;
    const oldStatus = source.droppableId as ERStatus;

    if (oldStatus === newStatus) {
      // Reorder within same column
      if (source.index === destination.index) return;
      const columnERs = ers.filter(er => er.fsa_status === oldStatus);
      const sourceGlobal = ers.indexOf(columnERs[source.index]);
      const destGlobal = ers.indexOf(columnERs[destination.index]);
      reorderERs(sourceGlobal, destGlobal);
    } else {
      // Move across columns
      updateERStatus(draggableId, newStatus);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)]">
      {/* Kanban */}
      <div className="flex-1 overflow-auto">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-3 pb-4 min-h-full">
            {ER_STATUSES.map((status) => {
              const columnERs = ers.filter(er => er.fsa_status === status);
              return (
                <Droppable key={status} droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-w-[280px] w-[280px] rounded-lg ${
                        snapshot.isDraggingOver ? 'bg-muted/60' : 'bg-muted/20'
                      } transition-colors`}
                    >
                      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border/50">
                        <h3 className="font-medium text-sm text-foreground">{STATUS_LABELS[status]}</h3>
                        <span className="text-xs text-muted-foreground">{columnERs.length}</span>
                      </div>
                      <div className="p-2 space-y-2 min-h-[80px]">
                        {columnERs.map((er, index) => (
                          <Draggable key={er.id} draggableId={er.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <ERCard
                                  er={er}
                                  isDragging={snapshot.isDragging}
                                  onClick={() => setSelectedERId(er.id)}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      </div>

      {/* Detail Panel */}
      {selectedERId && (
        <ERDetailPanel er={selectedER} onClose={() => setSelectedERId(null)} />
      )}
    </div>
  );
}
