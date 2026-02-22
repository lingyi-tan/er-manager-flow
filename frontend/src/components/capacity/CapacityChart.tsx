import { useMemo, useRef, useState, forwardRef } from 'react';
import { useERContext } from '@/context/ERContext';
import { TEAM_MEMBERS, DEFAULT_EFFORT } from '@/types/er';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { addDays, startOfWeek, format, parseISO, endOfWeek, differenceInCalendarDays } from 'date-fns';
import { capacityHeatColor, capacityTextColor, statusColors } from '@/lib/colors';

interface MemberProject {
  id: string;
  name: string;
  effort: number;
  role: 'Owner' | 'Collaborator';
  startDate: string;
  endDate: string;
  status: string;
}

interface CapacityChartProps {
  onSelectER?: (id: string) => void;
  selectedERId?: string | null;
}

export function CapacityChart({ onSelectER, selectedERId }: CapacityChartProps) {
  const { ers } = useERContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set());

  const weeks = useMemo(() => {
    const today = new Date();
    const centerWeek = startOfWeek(today, { weekStartsOn: 1 });
    const result: { start: Date; end: Date; label: string; isCurrent: boolean }[] = [];
    for (let i = -13; i <= 13; i++) {
      const weekStart = addDays(centerWeek, i * 7);
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      result.push({ start: weekStart, end: weekEnd, label: format(weekStart, 'MMM d'), isCurrent: i === 0 });
    }
    return result;
  }, []);

  const timelineStart = weeks[0].start;
  const timelineEnd = weeks[weeks.length - 1].end;
  const totalDays = differenceInCalendarDays(timelineEnd, timelineStart) + 1;

  const heatmapData = useMemo(() => {
    return TEAM_MEMBERS.map(member => {
      const memberProjects: MemberProject[] = [];
      const seenIds = new Set<string>();

      ers.forEach(er => {
        const isOwner = er.assigned_ce_name === member;
        const isCollab = (er.fsa_collaborators ?? []).includes(member);
        if (!isOwner && !isCollab) return;
        if (seenIds.has(er.id)) return;
        seenIds.add(er.id);

        const effort = er.fsa_effort_percentage ?? DEFAULT_EFFORT[er.fsa_status];
        const memberShare = isOwner ? effort : Math.round(effort * 0.3);
        const startDate = er.fsa_start_date || er.request_start_date || '';
        if (!startDate) return;
        const erEnd = er.fsa_end_date || format(addDays(parseISO(startDate), 90), 'yyyy-MM-dd');

        // Only include projects that overlap the visible timeframe
        const pStart = parseISO(startDate);
        const pEnd = parseISO(erEnd);
        if (pStart > timelineEnd || pEnd < timelineStart) return;

        memberProjects.push({
          id: er.id,
          name: er.account_name,
          effort: memberShare,
          role: isOwner ? 'Owner' : 'Collaborator',
          startDate: startDate,
          endDate: erEnd,
          status: er.fsa_status,
        });
      });

      const weeklyCapacity = weeks.map(week => {
        let totalEffort = 0;
        ers.forEach(er => {
          const isInvolved = er.assigned_ce_name === member || (er.fsa_collaborators ?? []).includes(member);
          if (!isInvolved) return;
          const startDate = er.fsa_start_date || er.request_start_date || '';
          if (!startDate) return;
          const erStart = parseISO(startDate);
          const erEnd = er.fsa_end_date ? parseISO(er.fsa_end_date) : addDays(erStart, 90);
          if (erStart <= week.end && erEnd >= week.start) {
            const effort = er.fsa_effort_percentage ?? DEFAULT_EFFORT[er.fsa_status];
            const isOwner = er.assigned_ce_name === member;
            totalEffort += isOwner ? effort : Math.round(effort * 0.3);
          }
        });
        return { pct: totalEffort };
      });

      return { name: member, firstName: member.split(' ')[0], weeks: weeklyCapacity, projects: memberProjects };
    });
  }, [ers, weeks, timelineStart, timelineEnd]);

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 400, behavior: 'smooth' });
  };

  const toggleExpand = (name: string) => {
    setExpandedMembers(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const CELL_W = 72;

  const getBarStyle = (project: MemberProject) => {
    const pStart = parseISO(project.startDate);
    const pEnd = parseISO(project.endDate);
    const clampedStart = pStart < timelineStart ? timelineStart : pStart;
    const clampedEnd = pEnd > timelineEnd ? timelineEnd : pEnd;
    const leftDays = differenceInCalendarDays(clampedStart, timelineStart);
    const widthDays = differenceInCalendarDays(clampedEnd, clampedStart) + 1;
    const leftPct = (leftDays / totalDays) * 100;
    const widthPct = (widthDays / totalDays) * 100;
    return { left: `${leftPct}%`, width: `${widthPct}%` };
  };

  // Uniform soft color for all expanded Gantt bars
  const barColor = 'bg-primary/15';

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Team Capacity Heatmap</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => scrollBy(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => scrollBy(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
          <div className="flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-muted/50 border border-border/50" /> 0%</div>
          <div className="flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-success/20" /> ≤60%</div>
          <div className="flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-warning/25" /> ≤100%</div>
          <div className="flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-destructive/20" /> Over</div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex">
          {/* Frozen member names column */}
          <div className="shrink-0 z-10" style={{ backgroundColor: 'hsl(var(--card))' }}>
            <div className="h-8 border-b border-border" />
            {heatmapData.map(row => {
              const isExpanded = expandedMembers.has(row.name);
              return (
                <div key={row.name}>
                  <div
                    className="h-12 flex items-center gap-1 px-3 border-b border-border/50 cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => toggleExpand(row.name)}
                  >
                    {isExpanded ? <ChevronUp className="h-3 w-3 text-muted-foreground shrink-0" /> : <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />}
                    <span className="text-sm font-medium text-foreground whitespace-nowrap">{row.firstName}</span>
                  </div>
                  {isExpanded && row.projects.map(proj => (
                    <div
                      key={proj.id}
                      className={`h-8 flex items-center px-3 pl-7 border-b border-border/30 cursor-pointer hover:bg-muted/30 transition-colors ${selectedERId === proj.id ? 'bg-primary/5' : ''}`}
                      onClick={() => onSelectER?.(proj.id)}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-primary/30" />
                        <span className="text-[11px] text-muted-foreground truncate max-w-[100px]">{proj.name}</span>
                        <span className={`text-[10px] px-1 rounded ${proj.role === 'Owner' ? 'bg-primary/8 text-primary/70' : 'bg-muted text-muted-foreground'}`}>
                          {proj.role === 'Owner' ? 'O' : 'C'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Scrollable grid */}
          <div className="flex-1 overflow-x-auto" ref={scrollRef}>
            <div style={{ width: weeks.length * CELL_W }}>
              {/* Week headers */}
              <div className="flex h-8 border-b border-border">
                {weeks.map((week, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-center border-r border-border/30 text-[10px] font-medium ${
                      week.isCurrent ? 'text-primary bg-primary/5' : 'text-muted-foreground'
                    }`}
                    style={{ width: CELL_W }}
                  >
                    {week.label}
                  </div>
                ))}
              </div>

              {/* Rows */}
              {heatmapData.map(row => {
                const isExpanded = expandedMembers.has(row.name);
                return (
                  <div key={row.name}>
                    {/* Heatmap row */}
                    <div className="flex h-12 border-b border-border/50">
                      {row.weeks.map((cell, i) => (
                        <div
                          key={i}
                          className={`flex items-center justify-center border-r border-border/20 ${capacityHeatColor(cell.pct)} ${
                            weeks[i].isCurrent ? 'ring-1 ring-inset ring-primary/20' : ''
                          }`}
                          style={{ width: CELL_W }}
                        >
                          {cell.pct > 0 && (
                            <span className={`text-xs font-semibold ${capacityTextColor(cell.pct)}`}>
                              {cell.pct}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Expanded Gantt rows */}
                    {isExpanded && row.projects.map(proj => (
                      <div key={proj.id} className="flex h-8 border-b border-border/30 relative">
                        {/* Grid lines */}
                        {weeks.map((_, i) => (
                          <div
                            key={i}
                            className={`border-r border-border/10 shrink-0 ${weeks[i].isCurrent ? 'bg-primary/3' : ''}`}
                            style={{ width: CELL_W }}
                          />
                        ))}
                        {/* Gantt bar */}
                        <div className="absolute inset-0 flex items-center" style={{ width: weeks.length * CELL_W }}>
                          <div
                            className={`absolute h-4 rounded-sm ${barColor} border cursor-pointer hover:bg-primary/25 transition-colors ${selectedERId === proj.id ? 'border-primary/40 bg-primary/25' : 'border-primary/10'}`}
                            style={getBarStyle(proj)}
                            onClick={() => onSelectER?.(proj.id)}
                          >
                            <span className="text-[9px] font-medium text-foreground/70 px-1 truncate block leading-4">
                              {proj.effort}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
