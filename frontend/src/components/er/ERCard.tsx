import { ExpertRequest } from '@/types/er';
import { Card, CardContent } from '@/components/ui/card';
import { User, DollarSign, AlertCircle, CheckCircle2, Circle, Clock, Search, FileCheck } from 'lucide-react';
import { ERStatus } from '@/types/er';
import { statusColors, sentimentColors, hygieneColors } from '@/lib/colors';

interface ERCardProps {
  er: ExpertRequest;
  isDragging?: boolean;
  onClick?: () => void;
}

const statusIcon: Record<ERStatus, React.ReactNode> = {
  'Discovery': <Circle className="h-3.5 w-3.5 text-muted-foreground" />,
  'Scoping': <Search className="h-3.5 w-3.5 text-primary" />,
  'In Progress': <Clock className="h-3.5 w-3.5 text-warning" />,
  'Completed': <CheckCircle2 className="h-3.5 w-3.5 text-success" />,
  'Closed': <FileCheck className="h-3.5 w-3.5 text-muted-foreground" />,
};

export function ERCard({ er, isDragging, onClick }: ERCardProps) {
  const sentiment = er.fsa_sentiment ?? 'neutral';
  const blockers = er.fsa_blockers ?? [];
  const hygieneStatus = er.fsa_hygiene_status ?? 'incomplete';

  return (
    <Card
      className={`cursor-pointer border border-border bg-card transition-all duration-150 ${
        isDragging ? 'shadow-lg ring-1 ring-primary/20 rotate-1' : 'hover:shadow-sm'
      }`}
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2 mb-1.5">
          <div className="mt-0.5 flex-shrink-0">{statusIcon[er.fsa_status]}</div>
          <p className="font-medium text-sm text-foreground flex-1 line-clamp-1">{er.account_name}</p>
          <span
            className={`h-2.5 w-2.5 rounded-full flex-shrink-0 mt-1 ${sentimentColors[sentiment].bg}`}
            title={sentimentColors[sentiment].label}
          />
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 ml-[22px]">{er.details}</p>

        <div className="flex items-center justify-between ml-[22px]">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span>{er.assigned_ce_name.split(' ')[0]}</span>
          </div>
          <div className="flex items-center gap-3">
            {blockers.length > 0 && (
              <AlertCircle className="h-3.5 w-3.5 text-destructive" />
            )}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <DollarSign className="h-3 w-3" />
              <span>{(er.opportunity_amount / 1000).toFixed(0)}K</span>
            </div>
            <span className={`text-[10px] font-medium ${hygieneColors[hygieneStatus].text}`}>
              {hygieneColors[hygieneStatus].label}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
