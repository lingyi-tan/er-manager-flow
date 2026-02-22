import { useERContext } from '@/context/ERContext';
import { PageLayout } from '@/components/layout/PageLayout';
import { StatsOverview } from '@/components/dashboard/StatsOverview';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { ers } = useERContext();

  const atRiskERs = ers.filter(er => {
    const sentiment = er.fsa_sentiment ?? 'neutral';
    return (sentiment === 'at_risk' || sentiment === 'negative') &&
      er.fsa_status !== 'Closed' && er.fsa_status !== 'Completed';
  });

  const recentUpdates = ers
    .flatMap(er => (er.fsa_weekly_update ?? []).map(u => ({ ...u, erId: er.id, customer: er.account_name })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <PageLayout title="Dashboard">
      <div className="space-y-6">
        <StatsOverview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                At Risk & Blocked
              </CardTitle>
            </CardHeader>
            <CardContent>
              {atRiskERs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No at-risk ERs. Looking good! 🎉</p>
              ) : (
                <div className="space-y-3">
                  {atRiskERs.map(er => (
                    <div key={er.id} className="flex items-start justify-between py-2 border-b border-border/50 last:border-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">{er.id}</span>
                          <span className="font-medium text-sm">{er.account_name}</span>
                        </div>
                        {(er.fsa_blockers ?? []).length > 0 && (
                          <p className="text-xs text-destructive mt-1">{(er.fsa_blockers ?? [])[0]}</p>
                        )}
                      </div>
                      <Badge variant="outline" className="bg-destructive/10 text-destructive text-[10px]">
                        {(er.fsa_blockers ?? []).length} blocker{(er.fsa_blockers ?? []).length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Recent Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentUpdates.length === 0 ? (
                <p className="text-sm text-muted-foreground">No updates yet.</p>
              ) : (
                <div className="space-y-3">
                  {recentUpdates.map((update, i) => (
                    <div key={i} className="border-l-2 border-primary/30 pl-3 py-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-xs text-muted-foreground">{update.erId}</span>
                        <span className="text-xs font-medium text-foreground">{update.customer}</span>
                      </div>
                      <p className="text-sm text-foreground">{update.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">{update.author} · {update.date}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
};

export default Dashboard;
