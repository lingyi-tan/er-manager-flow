import { useState, useMemo } from 'react';
import { ExpertRequest, ERStatus, STATUS_LABELS, ER_STATUSES, TEAM_MEMBERS, DEFAULT_EFFORT, Sentiment, HygieneStatus } from '@/types/er';
import { useChatPanel } from '@/components/chat/ChatPanel';
import { useERContext } from '@/context/ERContext';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ExternalLink, AlertCircle, Shield, DollarSign, Plus, X, Pencil, Check, User, Crown } from 'lucide-react';
import { statusColors, sentimentColors, hygieneColors } from '@/lib/colors';
import { weeklyUpdateSchema, stakeholderSchema } from '@/schemas/er';
import { toast } from 'sonner';

interface ERDetailPanelProps {
  er: ExpertRequest | null;
  onClose: () => void;
}

const sentimentOptions = Object.entries(sentimentColors).map(([value, cfg]) => ({
  value: value as Sentiment,
  label: cfg.label,
  color: cfg.bg,
}));

export function ERDetailPanel({ er, onClose }: ERDetailPanelProps) {
  const { open: chatOpen } = useChatPanel();
  const { ers, updateER, updateERStatus } = useERContext();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState('');
  const [newBlocker, setNewBlocker] = useState('');
  const [newStakeholder, setNewStakeholder] = useState({ name: '', role: '', link: '' });
  const [newUpdate, setNewUpdate] = useState('');
  const [newUpdateSentiment, setNewUpdateSentiment] = useState<Sentiment>('neutral');

  if (!er) return null;

  const effort = er.fsa_effort_percentage ?? DEFAULT_EFFORT[er.fsa_status];
  const memberEffort = er.fsa_member_effort ?? {};
  const collaborators = er.fsa_collaborators ?? [];
  const blockers = er.fsa_blockers ?? [];
  const stakeholders = er.fsa_stakeholders ?? [];
  const hygieneStatus = er.fsa_hygiene_status ?? 'incomplete';
  const sentiment = er.fsa_sentiment ?? 'neutral';

  const getMemberEffort = (member: string) => memberEffort[member] ?? (member === er.assigned_ce_name ? effort : 15);
  const setMemberEffort = (member: string, value: number) => {
    updateER(er.id, { fsa_member_effort: { ...memberEffort, [member]: value } });
  };

  // Compute total effort on OTHER ERs for each member
  const getOtherProjectsEffort = (member: string) => {
    return ers
      .filter(otherER => otherER.id !== er.id && otherER.fsa_status !== 'Closed' && otherER.fsa_status !== 'Completed')
      .reduce((total, otherER) => {
        const otherCollabs = otherER.fsa_collaborators ?? [];
        const isInvolved = otherER.assigned_ce_name === member || otherCollabs.includes(member);
        if (!isInvolved) return total;
        const otherMemberEffort = otherER.fsa_member_effort ?? {};
        const otherEffort = otherMemberEffort[member] ?? (otherER.fsa_effort_percentage ?? DEFAULT_EFFORT[otherER.fsa_status]);
        return total + otherEffort;
      }, 0);
  };

  const allMembers = [er.assigned_ce_name, ...collaborators];

  const startEdit = (field: string, value: string) => { setEditingField(field); setTempValue(value); };
  const saveEdit = (field: string) => { updateER(er.id, { [field]: tempValue }); setEditingField(null); };

  const addProduct = (product: string) => {
    if (product.trim() && !er.fsa_er_products.includes(product.trim())) {
      updateER(er.id, { fsa_er_products: [...er.fsa_er_products, product.trim()] });
    }
  };
  const removeProduct = (product: string) => updateER(er.id, { fsa_er_products: er.fsa_er_products.filter(p => p !== product) });

  const addBlocker = () => {
    if (newBlocker.trim()) { updateER(er.id, { fsa_blockers: [...blockers, newBlocker.trim()] }); setNewBlocker(''); }
  };
  const removeBlocker = (index: number) => updateER(er.id, { fsa_blockers: blockers.filter((_, i) => i !== index) });

  const addStakeholder = () => {
    const result = stakeholderSchema.safeParse({
      name: newStakeholder.name.trim(),
      role: newStakeholder.role.trim(),
      link: newStakeholder.link.trim() || undefined,
    });
    if (!result.success) {
      const msg = result.error.errors.map(e => e.message).join(', ');
      toast.error(`Invalid stakeholder: ${msg}`);
      return;
    }
    updateER(er.id, { fsa_stakeholders: [...stakeholders, result.data] });
    setNewStakeholder({ name: '', role: '', link: '' });
  };
  const removeStakeholder = (index: number) => updateER(er.id, { fsa_stakeholders: stakeholders.filter((_, i) => i !== index) });

  const addWeeklyUpdate = () => {
    const entry = {
      content: newUpdate.trim(),
      author: er.assigned_ce_name,
      date: new Date().toISOString().split('T')[0],
    };
    const result = weeklyUpdateSchema.safeParse(entry);
    if (!result.success) {
      const msg = result.error.errors.map(e => e.message).join(', ');
      toast.error(`Invalid update: ${msg}`);
      return;
    }
    updateER(er.id, {
      fsa_sentiment: newUpdateSentiment,
      fsa_weekly_update: [result.data, ...er.fsa_weekly_update],
    });
    setNewUpdate('');
  };

  const toggleCollaborator = (member: string) => {
    const updated = collaborators.includes(member)
      ? collaborators.filter(c => c !== member)
      : [...collaborators, member];
    updateER(er.id, { fsa_collaborators: updated });
  };

  return (
    <div
      className="fixed top-0 h-full z-30 flex flex-col border-l border-border bg-card shadow-xl animate-in slide-in-from-right-5 duration-200 w-[480px]"
      style={{ right: chatOpen ? 380 : 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-mono text-muted-foreground shrink-0">{er.id}</span>
          <Select value={er.fsa_status} onValueChange={(v) => updateERStatus(er.id, v as ERStatus)}>
            <SelectTrigger className="h-7 w-auto border-0 bg-transparent shadow-none px-0 gap-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[er.fsa_status].bg} ${statusColors[er.fsa_status].text}`}>
                {STATUS_LABELS[er.fsa_status]}
              </span>
            </SelectTrigger>
            <SelectContent>
              {ER_STATUSES.map(s => (
                <SelectItem key={s} value={s}>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${statusColors[s].bg} ${statusColors[s].text}`}>
                    {STATUS_LABELS[s]}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Scrollable content */}
      <ScrollArea className="flex-1">
        <div className="px-5 py-4 space-y-6">
          {/* Title */}
          {editingField === 'account_name' ? (
            <div className="flex items-center gap-2">
              <Input
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                className="text-xl font-semibold h-auto py-1"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && saveEdit('account_name')}
              />
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => saveEdit('account_name')}>
                <Check className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <h2
              className="text-xl font-semibold cursor-pointer hover:text-primary/80 transition-colors group flex items-center gap-2"
              onClick={() => startEdit('account_name', er.account_name)}
            >
              {er.account_name}
              <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-50" />
            </h2>
          )}
          {editingField === 'fsa_er_usecase' ? (
            <div className="flex flex-col gap-2 -mt-3">
              <Textarea value={tempValue} onChange={(e) => setTempValue(e.target.value)} className="text-sm min-h-[60px]" autoFocus />
              <Button size="sm" variant="outline" className="self-end h-7 text-xs" onClick={() => saveEdit('fsa_er_usecase')}>Save</Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors -mt-3" onClick={() => startEdit('fsa_er_usecase', er.fsa_er_usecase ?? er.details)}>
              {er.fsa_er_usecase || er.details}
            </p>
          )}

          {/* ===== OVERVIEW ===== */}

          {/* Products (editable) */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Products</label>
            <div className="flex gap-1.5 flex-wrap mb-2">
              {er.fsa_er_products.map(p => (
                <Badge key={p} variant="secondary" className="text-xs gap-1 pr-1">
                  {p}
                  <button onClick={() => removeProduct(p)} className="hover:text-destructive ml-0.5"><X className="h-3 w-3" /></button>
                </Badge>
              ))}
            </div>
            <Input
              placeholder="Add product and press Enter…"
              className="h-8 text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter') { addProduct((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = ''; }
              }}
            />
          </div>

          {/* Opportunity & Workload */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Opportunity</label>
              <p className="text-sm font-medium flex items-center gap-1">
                {er.opportunity_name}
                {er.opportunity_vector_id && <a href={`https://vector.my.salesforce.com/${er.opportunity_vector_id}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3 w-3 text-primary" /></a>}
              </p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <DollarSign className="h-3 w-3" />{er.opportunity_amount.toLocaleString()} · {er.opportunity_stage_name}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Workload</label>
              <p className="text-sm font-medium flex items-center gap-1">
                {er.workload_name}
                {er.workload_vector_id && <a href={`https://vector.my.salesforce.com/${er.workload_vector_id}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3 w-3 text-primary" /></a>}
              </p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <DollarSign className="h-3 w-3" />{er.workload_gross_revenue.toLocaleString()} · {er.workload_progress}
              </div>
            </div>
          </div>

          {/* Hygiene */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Hygiene Status</label>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="h-3.5 w-3.5 text-muted-foreground" />
              <span className={hygieneColors[hygieneStatus].text}>
                {hygieneColors[hygieneStatus].label}
              </span>
            </div>
          </div>

          {/* Weekly Updates */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Weekly Updates</label>
            <div className="border border-border rounded-lg overflow-hidden mb-3">
              <div className="flex items-center gap-1 px-3 py-2 bg-muted/30 border-b border-border">
                <span className="text-xs text-muted-foreground mr-1.5">Sentiment:</span>
                {sentimentOptions.map(s => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setNewUpdateSentiment(s.value)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      newUpdateSentiment === s.value ? `${s.color} text-white` : 'bg-transparent text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${newUpdateSentiment === s.value ? 'bg-white' : s.color}`} />
                    {s.label}
                  </button>
                ))}
              </div>
              <Textarea
                placeholder="Write your weekly update…"
                value={newUpdate}
                onChange={(e) => setNewUpdate(e.target.value)}
                className="min-h-[60px] text-sm border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none"
              />
              <div className="flex justify-end px-3 py-2 bg-muted/30 border-t border-border">
                <Button size="sm" variant="default" className="h-7 text-xs" onClick={addWeeklyUpdate} disabled={!newUpdate.trim()}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Post Update
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              {er.fsa_weekly_update.map((u, i) => (
                <div key={i} className="border-l-2 border-primary/30 pl-3">
                  <p className="text-sm">{u.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">{u.author} · {u.date}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* ===== EDITABLE SECTION ===== */}

          {/* Team & Effort */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Team & Effort Allocation</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Add Member</Button>
                </PopoverTrigger>
                <PopoverContent className="w-60 p-2" align="end">
                  <div className="space-y-1 max-h-[200px] overflow-y-auto">
                    {TEAM_MEMBERS.filter(m => !allMembers.includes(m)).map(member => (
                      <label key={member} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-muted cursor-pointer text-sm">
                        <Checkbox checked={false} onCheckedChange={() => toggleCollaborator(member)} />
                        {member}
                      </label>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            {/* Legend */}
            <div className="flex items-center gap-4 mb-3 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" /> This project</div>
              <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/30" /> Other projects</div>
              <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-muted" /> Available</div>
            </div>
            <div className="space-y-3">
              {allMembers.map(member => {
                const thisEffort = getMemberEffort(member);
                const otherEffort = Math.min(getOtherProjectsEffort(member), 100);
                const totalEffort = otherEffort + thisEffort;
                const isOwner = member === er.assigned_ce_name;
                const isOverstaffed = totalEffort > 100;
                const isUnderstaffed = totalEffort < 50;
                const statusColor = isOverstaffed ? 'text-destructive' : isUnderstaffed ? 'text-warning' : 'text-primary';
                const statusBg = isOverstaffed ? 'bg-destructive/5 border-destructive/20' : isUnderstaffed ? 'bg-warning/5 border-warning/20' : '';
                return (
                  <div key={member} className={`space-y-1.5 rounded-lg p-2 -mx-2 border ${statusBg || 'border-transparent'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm font-medium">{member}</span>
                        {isOwner && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Crown className="h-3 w-3 text-warning" />
                              </TooltipTrigger>
                              <TooltipContent><p>Owner</p></TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        {!isOwner && (
                          <button
                            onClick={() => updateER(er.id, { assigned_ce_name: member, fsa_collaborators: allMembers.filter(m => m !== member) })}
                            className="text-[10px] text-muted-foreground hover:text-primary transition-colors"
                            title="Make owner"
                          >
                            Make owner
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium ${statusColor}`}>{totalEffort}%</span>
                        {isOverstaffed && <span className="text-[10px] text-destructive font-medium">Over</span>}
                        {isUnderstaffed && <span className="text-[10px] text-warning font-medium">Low</span>}
                        {!isOwner && (
                          <button onClick={() => toggleCollaborator(member)} className="text-muted-foreground hover:text-destructive">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Dual-color capacity bar */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden flex">
                        <div
                          className="h-full bg-muted-foreground/30 transition-all"
                          style={{ width: `${Math.min(otherEffort, 100)}%` }}
                        />
                        <div
                          className={`h-full transition-all ${isOverstaffed ? 'bg-destructive' : 'bg-primary'}`}
                          style={{ width: `${Math.min(thisEffort, Math.max(100 - otherEffort, 0))}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-10 text-right shrink-0">
                        {thisEffort}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Start Date</label>
              <Input type="date" value={er.fsa_start_date ?? ''} onChange={(e) => updateER(er.id, { fsa_start_date: e.target.value })} className="h-9 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">End Date</label>
              <Input type="date" value={er.fsa_end_date || ''} onChange={(e) => updateER(er.id, { fsa_end_date: e.target.value || undefined })} className="h-9 text-sm" />
            </div>
          </div>

          <Separator />

          {/* Stakeholders */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Stakeholders</label>
            <div className="space-y-2">
              {stakeholders.map((s, i) => (
                <div key={i} className="flex items-center justify-between bg-muted/50 px-3 py-2 rounded-lg group">
                  <div>
                    <span className="text-sm font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{s.role}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3.5 w-3.5 text-primary" /></a>}
                    <button onClick={() => removeStakeholder(i)} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2 items-end">
              <div className="flex-1"><Input placeholder="Name" value={newStakeholder.name} onChange={(e) => setNewStakeholder(prev => ({ ...prev, name: e.target.value }))} className="h-8 text-sm" /></div>
              <div className="flex-1"><Input placeholder="Role" value={newStakeholder.role} onChange={(e) => setNewStakeholder(prev => ({ ...prev, role: e.target.value }))} className="h-8 text-sm" /></div>
              <div className="flex-1"><Input placeholder="Link (optional)" value={newStakeholder.link} onChange={(e) => setNewStakeholder(prev => ({ ...prev, link: e.target.value }))} className="h-8 text-sm" /></div>
              <Button size="icon" variant="outline" className="h-8 w-8 shrink-0" onClick={addStakeholder}><Plus className="h-4 w-4" /></Button>
            </div>
          </div>

          {/* Blockers */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Blockers</label>
            <div className="space-y-1.5">
              {blockers.map((b, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-destructive bg-destructive/5 px-3 py-2 rounded-lg group">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span className="flex-1">{b}</span>
                  <button onClick={() => removeBlocker(i)} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive shrink-0"><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <Input placeholder="Add blocker…" value={newBlocker} onChange={(e) => setNewBlocker(e.target.value)} className="h-8 text-sm" onKeyDown={(e) => e.key === 'Enter' && addBlocker()} />
              <Button size="icon" variant="outline" className="h-8 w-8 shrink-0" onClick={addBlocker}><Plus className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
