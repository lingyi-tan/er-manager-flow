import { ERStatus, Sentiment, HygieneStatus } from '@/types/er';

export const statusColors: Record<ERStatus, { label: string; bg: string; text: string; dot: string }> = {
  'Discovery': { label: 'Discovery', bg: 'bg-muted', text: 'text-muted-foreground', dot: 'bg-muted-foreground/60' },
  'Scoping': { label: 'Scoping', bg: 'bg-primary/8', text: 'text-primary/80', dot: 'bg-primary/50' },
  'In Progress': { label: 'In Progress', bg: 'bg-warning/8', text: 'text-warning/80', dot: 'bg-warning/50' },
  'Completed': { label: 'Completed', bg: 'bg-success/8', text: 'text-success/80', dot: 'bg-success/50' },
  'Closed': { label: 'Closed', bg: 'bg-muted', text: 'text-muted-foreground', dot: 'bg-muted-foreground/60' },
};

export const sentimentColors: Record<Sentiment, { label: string; bg: string; text: string }> = {
  positive: { label: 'Positive', bg: 'bg-success/50', text: 'text-success/80' },
  neutral: { label: 'Neutral', bg: 'bg-primary/40', text: 'text-primary/80' },
  negative: { label: 'Negative', bg: 'bg-destructive/40', text: 'text-destructive/80' },
  at_risk: { label: 'At Risk', bg: 'bg-warning/40', text: 'text-warning/80' },
};

export const hygieneColors: Record<HygieneStatus, { label: string; text: string }> = {
  complete: { label: 'Complete', text: 'text-success/70' },
  incomplete: { label: 'Incomplete', text: 'text-destructive/70' },
  needs_review: { label: 'Review', text: 'text-warning/70' },
};

/** Returns a heatmap color class based on capacity percentage (0-100+) */
export function capacityHeatColor(pct: number): string {
  if (pct === 0) return 'bg-muted/50';
  if (pct <= 30) return 'bg-success/10';
  if (pct <= 60) return 'bg-success/20';
  if (pct <= 80) return 'bg-warning/15';
  if (pct <= 100) return 'bg-warning/25';
  return 'bg-destructive/20';
}

export function capacityTextColor(pct: number): string {
  if (pct === 0) return 'text-muted-foreground';
  if (pct <= 60) return 'text-success/80';
  if (pct <= 100) return 'text-warning/80';
  return 'text-destructive/80';
}
