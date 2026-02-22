import { SidebarTrigger } from '@/components/ui/sidebar';
import { ChatTrigger } from '@/components/chat/ChatPanel';
import { ReactNode } from 'react';

interface PageLayoutProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function PageLayout({ title, children, actions }: PageLayoutProps) {
  return (
    <div className="flex flex-col h-screen">
      <header className="h-14 border-b border-border flex items-center px-6 bg-card shrink-0">
        <SidebarTrigger className="mr-4" />
        <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        <div className={actions ? 'ml-2' : 'ml-auto'}>
          <ChatTrigger />
        </div>
      </header>
      <div className="flex-1 overflow-auto p-6">
        {children}
      </div>
    </div>
  );
}
