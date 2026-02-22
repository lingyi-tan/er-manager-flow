import { useState, useMemo } from 'react';
import { useERContext } from '@/context/ERContext';
import { ExpertRequest, ERStatus, ER_STATUSES, TEAM_MEMBERS } from '@/types/er';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { ERDetailPanel } from './ERDetailPanel';
import { ExternalLink, GripVertical, BarChart3, Table2, Crown, CalendarIcon, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { statusColors, sentimentColors, hygieneColors } from '@/lib/colors';
import { addDays, differenceInDays, startOfWeek, format, parseISO, endOfWeek, isAfter } from 'date-fns';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

type ViewMode = 'table' | 'gantt';

export function ERTable() {
  const { ers, updateERStatus, updateER, reorderERs } = useERContext();
  const [selectedERId, setSelectedERId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const selectedER = ers.find(er => er.id === selectedERId) ?? null;

  const owners = useMemo(() => {
    const set = new Set(ers.map(er => er.assigned_ce_name));
    return Array.from(set).sort();
  }, [ers]);

  const filteredERs = useMemo(() => {
    let result = ers;
    if (statusFilter !== 'all') {
      result = result.filter(er => er.fsa_status === statusFilter);
    }
    if (ownerFilter !== 'all') {
      result = result.filter(er => er.assigned_ce_name === ownerFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(er =>
        er.account_name.toLowerCase().includes(q) ||
        er.id.toLowerCase().includes(q) ||
        (er.opportunity_name?.toLowerCase().includes(q))
      );
    }
    return result;
  }, [ers, statusFilter, ownerFilter, searchQuery]);

  const hasFilters = searchQuery || statusFilter !== 'all' || ownerFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setOwnerFilter('all');
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    reorderERs(result.source.index, result.destination.index);
  };

  // Gantt timeline computation
  const ganttRange = useMemo(() => {
    const today = new Date();
    let minDate = today;
    let maxDate = today;
    ers.forEach(er => {
      const startDate = er.fsa_start_date ?? er.request_start_date;
      if (!startDate) return;
      const start = parseISO(startDate);
      const end = er.fsa_end_date ? parseISO(er.fsa_end_date) : addDays(start, 60);
      if (start < minDate) minDate = start;
      if (end > maxDate) maxDate = end;
    });
    const rangeStart = startOfWeek(addDays(minDate, -7), { weekStartsOn: 1 });
    const rangeEnd = endOfWeek(addDays(maxDate, 7), { weekStartsOn: 1 });
    const totalDays = differenceInDays(rangeEnd, rangeStart) + 1;
    const weeks: { start: Date; label: string }[] = [];
    let cursor = rangeStart;
    while (cursor <= rangeEnd) {
      weeks.push({ start: cursor, label: format(cursor, 'MMM d') });
      cursor = addDays(cursor, 7);
    }
    return { rangeStart, rangeEnd, totalDays, weeks };
  }, [ers]);

  const DAY_WIDTH = 18;
  const ganttTotalWidth = ganttRange.totalDays * DAY_WIDTH;

  const getBarStyle = (er: ExpertRequest) => {
    const startDate = er.fsa_start_date ?? er.request_start_date;
    if (!startDate) return { left: 0, width: 8 };
    const start = parseISO(startDate);
    const end = er.fsa_end_date ? parseISO(er.fsa_end_date) : addDays(start, 60);
    const leftDays = Math.max(0, differenceInDays(start, ganttRange.rangeStart));
    const widthDays = Math.max(1, differenceInDays(end, start));
    return { left: leftDays * DAY_WIDTH, width: widthDays * DAY_WIDTH };
  };

  const todayOffset = differenceInDays(new Date(), ganttRange.rangeStart) * DAY_WIDTH;

  return (
    <div className="flex h-[calc(100vh-8rem)]">
      <div className={`flex-1 overflow-hidden transition-all ${selectedERId ? 'min-w-0' : ''}`}>
        <div className="bg-card rounded-lg border border-border overflow-hidden h-full flex flex-col">
          {/* Toggle bar + Filters */}
          <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border bg-muted/30 flex-wrap">
            <div className="flex items-center gap-1">
              <Button variant={viewMode === 'table' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs gap-1.5" onClick={() => setViewMode('table')}>
                <Table2 className="h-3.5 w-3.5" /> Table
              </Button>
              <Button variant={viewMode === 'gantt' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs gap-1.5" onClick={() => setViewMode('gantt')}>
                <BarChart3 className="h-3.5 w-3.5" /> Gantt
              </Button>
            </div>
            <div className="h-4 w-px bg-border mx-1" />
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search ERs..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="h-7 text-xs pl-7 w-[180px]"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-7 text-xs w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {ER_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={ownerFilter} onValueChange={setOwnerFilter}>
              <SelectTrigger className="h-7 text-xs w-[150px]">
                <SelectValue placeholder="Owner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All owners</SelectItem>
                {owners.map(o => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters && (
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={clearFilters}>
                <X className="h-3 w-3" /> Clear
              </Button>
            )}
          </div>

          <div className="flex-1 overflow-auto">
            {viewMode === 'table' ? (
              <DragDropContext onDragEnd={handleDragEnd}>
                <TableView ers={filteredERs} selectedERId={selectedERId} setSelectedERId={setSelectedERId} updateER={updateER} updateERStatus={updateERStatus} />
              </DragDropContext>
            ) : (
              <GanttView
                ers={filteredERs} selectedERId={selectedERId} setSelectedERId={setSelectedERId}
                ganttRange={ganttRange} ganttTotalWidth={ganttTotalWidth}
                getBarStyle={getBarStyle} todayOffset={todayOffset} DAY_WIDTH={DAY_WIDTH}
              />
            )}
          </div>
        </div>
      </div>

      {selectedERId && (
        <ERDetailPanel er={selectedER} onClose={() => setSelectedERId(null)} />
      )}
    </div>
  );
}

// ─── Table View ─────────────────────────────────────────────
function TableView({ ers, selectedERId, setSelectedERId, updateER, updateERStatus }: {
  ers: ExpertRequest[];
  selectedERId: string | null;
  setSelectedERId: (id: string) => void;
  updateER: (id: string, updates: Partial<ExpertRequest>) => void;
  updateERStatus: (id: string, status: ERStatus) => void;
}) {
  return (
    <table className="w-full border-collapse" style={{ minWidth: '1000px' }}>
      <thead className="sticky top-0 z-20 border-b border-border" style={{ backgroundColor: 'hsl(var(--muted))' }}>
        <tr>
          <th className="sticky left-0 z-30 py-2 text-left" style={{ backgroundColor: 'hsl(var(--muted))' }}>
            <div className="flex">
              <div className="w-10 shrink-0" />
              <div className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wide min-w-[200px]">Task name</div>
            </div>
          </th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[160px]">Team</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[120px]">Status</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[100px]">Start</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[100px]">End</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[140px]">Opportunity</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-left min-w-[140px]">Workload</th>
          <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-center min-w-[70px]">Hygiene</th>
        </tr>
      </thead>
      <Droppable droppableId="er-table">
        {(provided) => (
          <tbody ref={provided.innerRef} {...provided.droppableProps}>
            {ers.map((er, index) => {
              const hygieneStatus = er.fsa_hygiene_status ?? 'incomplete';
              const collaborators = er.fsa_collaborators ?? [];
              return (
              <Draggable key={er.id} draggableId={er.id} index={index}>
                {(provided, snapshot) => (
                  <tr
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer group ${selectedERId === er.id ? 'bg-primary/5' : ''} ${snapshot.isDragging ? 'shadow-md bg-card' : ''}`}
                    onClick={() => setSelectedERId(er.id)}
                    style={{ ...provided.draggableProps.style }}
                  >
                    <ERInfoCell er={er} selectedERId={selectedERId} dragHandleProps={provided.dragHandleProps} />
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <TeamCell er={er} updateER={updateER} />
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <Select value={er.fsa_status} onValueChange={(v) => updateERStatus(er.id, v as ERStatus)}>
                        <SelectTrigger className="h-7 text-xs border-0 bg-transparent hover:bg-muted/60 transition-colors shadow-none px-0 gap-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${statusColors[er.fsa_status].bg} ${statusColors[er.fsa_status].text}`}>
                            {statusColors[er.fsa_status].label}
                          </span>
                        </SelectTrigger>
                        <SelectContent>
                          {ER_STATUSES.map(s => (
                            <SelectItem key={s} value={s}>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${statusColors[s].bg} ${statusColors[s].text}`}>
                                {statusColors[s].label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <DateCell date={er.fsa_start_date} editable={!!er.fsa_start_date && isAfter(parseISO(er.fsa_start_date), new Date())} onChange={(d) => updateER(er.id, { fsa_start_date: format(d, 'yyyy-MM-dd') })} />
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <DateCell date={er.fsa_end_date} editable={!er.fsa_end_date || isAfter(parseISO(er.fsa_end_date), new Date())} onChange={(d) => updateER(er.id, { fsa_end_date: format(d, 'yyyy-MM-dd') })} />
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">${(er.opportunity_amount / 1000).toFixed(0)}K</span>
                        {er.opportunity_vector_id && (
                          <a href={`https://vector.my.salesforce.com/${er.opportunity_vector_id}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                            <ExternalLink className="h-3 w-3 text-muted-foreground/60 hover:text-primary flex-shrink-0" />
                          </a>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{er.opportunity_name}</div>
                      <div className="text-[10px] text-muted-foreground/60">{er.opportunity_stage_name}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">${(er.workload_gross_revenue / 1000).toFixed(0)}K</span>
                        {er.workload_vector_id && (
                          <a href={`https://vector.my.salesforce.com/${er.workload_vector_id}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                            <ExternalLink className="h-3 w-3 text-muted-foreground/60 hover:text-primary flex-shrink-0" />
                          </a>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{er.workload_name}</div>
                      <div className="text-[10px] text-muted-foreground/60">{er.workload_progress}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="flex justify-center">
                        <span className={`text-[11px] font-medium ${hygieneColors[hygieneStatus].text}`}>
                          {hygieneColors[hygieneStatus].label}
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </Draggable>
              );
            })}
            {provided.placeholder}
          </tbody>
        )}
      </Droppable>
    </table>
  );
}

// ─── Gantt View ─────────────────────────────────────────────
function GanttView({ ers, selectedERId, setSelectedERId, ganttRange, ganttTotalWidth, getBarStyle, todayOffset, DAY_WIDTH }: {
  ers: ExpertRequest[];
  selectedERId: string | null;
  setSelectedERId: (id: string) => void;
  ganttRange: { rangeStart: Date; rangeEnd: Date; totalDays: number; weeks: { start: Date; label: string }[] };
  ganttTotalWidth: number;
  getBarStyle: (er: ExpertRequest) => { left: number; width: number };
  todayOffset: number;
  DAY_WIDTH: number;
}) {
  const ROW_HEIGHT = 72;

  return (
    <div className="flex" style={{ minWidth: `calc(320px + ${ganttTotalWidth}px)` }}>
      {/* Frozen first column */}
      <div className="sticky left-0 z-10 shrink-0 w-[320px] shadow-[2px_0_4px_-2px_hsl(var(--border))]" style={{ backgroundColor: 'hsl(var(--card))' }}>
        <div className="h-10 flex items-center px-3 border-b border-border" style={{ backgroundColor: 'hsl(var(--muted))' }}>
          <div className="w-10 shrink-0" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Task name</span>
        </div>
        {ers.map(er => {
          const sentiment = er.fsa_sentiment ?? 'neutral';
          return (
          <div
            key={er.id}
            className={`border-b border-border/50 cursor-pointer hover:bg-muted/20 transition-colors group ${selectedERId === er.id ? 'bg-primary/5' : ''}`}
            style={{ height: ROW_HEIGHT }}
            onClick={() => setSelectedERId(er.id)}
          >
            <div className="flex items-center h-full">
              <div className="flex items-center justify-center w-10 shrink-0">
                <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="py-2 px-3 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${sentimentColors[sentiment].bg}`} title={sentimentColors[sentiment].label} />
                  <span className="text-sm font-medium text-foreground truncate">{er.account_name}</span>
                </div>
                <p className="text-xs text-muted-foreground ml-[22px] line-clamp-1 mt-0.5">{er.details}</p>
                <div className="flex gap-1 flex-wrap ml-[22px] mt-1">
                  {er.fsa_er_products.slice(0, 2).map(p => (
                    <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Timeline area */}
      <div className="flex-1 relative">
        <div className="h-10 flex border-b border-border sticky top-0 z-5" style={{ backgroundColor: 'hsl(var(--muted))', width: ganttTotalWidth }}>
          {ganttRange.weeks.map((week, i) => (
            <div key={i} className="border-r border-border/50 flex items-center px-2" style={{ width: 7 * DAY_WIDTH }}>
              <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">{week.label}</span>
            </div>
          ))}
        </div>

        <div className="relative" style={{ width: ganttTotalWidth }}>
          <div className="absolute top-0 bottom-0 w-px bg-destructive/30 z-[3]" style={{ left: todayOffset }} />
          {ganttRange.weeks.map((_, i) => (
            <div key={i} className="absolute top-0 bottom-0 border-r border-border/20" style={{ left: (i + 1) * 7 * DAY_WIDTH }} />
          ))}

          {ers.map(er => {
            const bar = getBarStyle(er);
            return (
              <div
                key={er.id}
                className={`border-b border-border/50 relative cursor-pointer hover:bg-muted/10 ${selectedERId === er.id ? 'bg-primary/5' : ''}`}
                style={{ height: ROW_HEIGHT }}
                onClick={() => setSelectedERId(er.id)}
              >
                <div
                  className={`absolute top-1/2 -translate-y-1/2 h-6 rounded-md ${
                    er.fsa_status === 'Completed' || er.fsa_status === 'Closed' ? 'bg-success/15 border border-success/25' :
                    er.fsa_status === 'In Progress' ? 'bg-primary/15 border border-primary/25' :
                    er.fsa_status === 'Scoping' ? 'bg-warning/12 border border-warning/20' :
                    'bg-muted-foreground/8 border border-muted-foreground/15'
                  }`}
                  style={{ left: bar.left, width: Math.max(bar.width, 8) }}
                  title={`${er.account_name}: ${er.fsa_start_date ?? '?'} → ${er.fsa_end_date || 'ongoing'}`}
                >
                  <span className="text-[10px] font-medium text-foreground/70 px-1.5 truncate block leading-6">
                    {er.account_name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Shared first column cell ───────────────────────────────
function ERInfoCell({ er, selectedERId, dragHandleProps }: { er: ExpertRequest; selectedERId: string | null; dragHandleProps: any }) {
  const sentiment = er.fsa_sentiment ?? 'neutral';
  return (
    <td className="sticky left-0 z-10 transition-colors shadow-[2px_0_4px_-2px_hsl(var(--border))]" style={{ backgroundColor: 'hsl(var(--card))' }}>
      <div className="flex items-center">
        <div {...dragHandleProps} className="flex items-center justify-center py-2.5 w-10 shrink-0 cursor-grab active:cursor-grabbing">
          <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="py-2.5 px-3 min-w-[200px]">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${sentimentColors[sentiment].bg}`} title={sentimentColors[sentiment].label} />
            <span className="text-sm font-medium text-foreground truncate">{er.account_name}</span>
          </div>
          <p className="text-xs text-muted-foreground ml-[22px] line-clamp-1 mt-0.5">{er.details}</p>
          <div className="flex gap-1 flex-wrap ml-[22px] mt-1">
            {er.fsa_er_products.slice(0, 2).map(p => (
              <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </td>
  );
}

// ─── Team Cell ──────────────────────────────────────────────
function TeamCell({ er, updateER }: { er: ExpertRequest; updateER: (id: string, updates: Partial<ExpertRequest>) => void }) {
  const collaborators = er.fsa_collaborators ?? [];
  const allMembers = [er.assigned_ce_name, ...collaborators.filter(c => c !== er.assigned_ce_name)];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1 flex-wrap max-w-[180px] hover:bg-muted/60 rounded px-1.5 py-1 transition-colors text-left">
          <span className="flex items-center gap-1 text-xs font-medium text-foreground">
            <Crown className="h-3 w-3 text-warning shrink-0" />
            {er.assigned_ce_name.split(' ')[0]}
          </span>
          {collaborators.filter(c => c !== er.assigned_ce_name).length > 0 && (
            <span className="text-[11px] text-muted-foreground">
              +{collaborators.filter(c => c !== er.assigned_ce_name).length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="start">
        <div className="text-xs font-medium text-muted-foreground mb-2">Owner & Collaborators</div>
        <div className="space-y-1">
          {TEAM_MEMBERS.map(member => {
            const isOwner = er.assigned_ce_name === member;
            const isCollab = collaborators.includes(member);
            const isInvolved = isOwner || isCollab;

            return (
              <div key={member} className="flex items-center justify-between py-1 px-1.5 rounded hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isInvolved}
                    onCheckedChange={(checked) => {
                      if (isOwner) return;
                      if (checked) {
                        updateER(er.id, { fsa_collaborators: [...collaborators, member] });
                      } else {
                        updateER(er.id, { fsa_collaborators: collaborators.filter(c => c !== member) });
                      }
                    }}
                    disabled={isOwner}
                    className="h-3.5 w-3.5"
                  />
                  <span className="text-xs text-foreground">{member}</span>
                </div>
                {isInvolved && (
                  <button
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded transition-colors",
                      isOwner ? "bg-warning/15 text-warning font-medium" : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    )}
                    onClick={() => {
                      if (!isOwner) {
                        const newCollabs = collaborators.filter(c => c !== member);
                        if (!newCollabs.includes(er.assigned_ce_name)) newCollabs.push(er.assigned_ce_name);
                        updateER(er.id, { assigned_ce_name: member, fsa_collaborators: newCollabs });
                      }
                    }}
                    title={isOwner ? 'Current owner' : 'Click to make owner'}
                  >
                    {isOwner ? <Crown className="h-3 w-3 inline" /> : 'Owner'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── Date Cell ──────────────────────────────────────────────
function DateCell({ date, editable, onChange }: { date?: string; editable: boolean; onChange: (d: Date) => void }) {
  const display = date ? format(parseISO(date), 'MMM d, yyyy') : '—';

  if (!editable) {
    return <span className="text-xs text-foreground whitespace-nowrap">{display}</span>;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1 text-xs text-foreground whitespace-nowrap hover:bg-muted/60 rounded px-1.5 py-1 transition-colors">
          <CalendarIcon className="h-3 w-3 text-muted-foreground" />
          {display}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date ? parseISO(date) : undefined}
          onSelect={(d) => d && onChange(d)}
          initialFocus
          className={cn("p-3 pointer-events-auto")}
        />
      </PopoverContent>
    </Popover>
  );
}
