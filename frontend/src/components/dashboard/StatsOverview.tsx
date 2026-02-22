import { useERContext } from '@/context/ERContext';
import { Card, CardContent } from '@/components/ui/card';
import { Activity, TrendingUp, AlertTriangle, CheckCircle, DollarSign, ClipboardCheck } from 'lucide-react';

export function StatsOverview() {
  const { ers } = useERContext();

  const activeERs = ers.filter(er => er.fsa_status !== 'Closed' && er.fsa_status !== 'Completed');
  const atRiskERs = ers.filter(er => {
    const sentiment = er.fsa_sentiment ?? 'neutral';
    return sentiment === 'at_risk' || sentiment === 'negative';
  });
  const closedERs = ers.filter(er => er.fsa_status === 'Closed' || er.fsa_status === 'Completed');
  const hygieneComplete = ers.filter(er => (er.fsa_hygiene_status ?? 'incomplete') === 'complete');
  const totalOppValue = ers.reduce((sum, er) => sum + er.opportunity_amount, 0);

  const stats = [
    { label: 'Total ERs', value: ers.length.toString(), icon: Activity, variant: 'primary' as const },
    { label: 'Active', value: activeERs.length.toString(), icon: TrendingUp, variant: 'primary' as const },
    { label: 'At Risk', value: atRiskERs.length.toString(), icon: AlertTriangle, variant: 'destructive' as const },
    { label: 'Closed', value: closedERs.length.toString(), icon: CheckCircle, variant: 'success' as const },
    { label: 'Pipeline Value', value: `$${(totalOppValue / 1000).toFixed(0)}K`, icon: DollarSign, variant: 'secondary' as const },
    { label: 'Hygiene', value: `${Math.round((hygieneComplete.length / ers.length) * 100)}%`, icon: ClipboardCheck, variant: 'primary' as const },
  ];

  const colorMap = {
    primary: 'text-primary',
    destructive: 'text-destructive',
    success: 'text-success',
    secondary: 'text-secondary',
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border/50 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={`h-4 w-4 ${colorMap[stat.variant]}`} />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
