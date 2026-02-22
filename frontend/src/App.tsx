import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, MutationCache } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ERProvider } from "@/context/ERContext";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { ChatPanel, ChatPanelProvider } from "@/components/chat/ChatPanel";
import Dashboard from "./pages/Dashboard";
import ListView from "./pages/ListView";
import KanbanView from "./pages/KanbanView";
import CapacityPage from "./pages/CapacityPage";
import { ERList } from "@/components/ERList";
import { ERDetail } from "@/components/ERDetail";
import NotFound from "./pages/NotFound";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
  mutationCache: new MutationCache({
    onError: (error) => {
      console.error('[Mutation Error]', error);
    },
  }),
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ERProvider>
          <SidebarProvider>
            <ChatPanelProvider>
              <div className="min-h-screen flex w-full">
                <AppSidebar />
                <main className="flex-1 overflow-hidden">
                  <ErrorBoundary>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/list" element={<ListView />} />
                      <Route path="/kanban" element={<KanbanView />} />
                      <Route path="/capacity" element={<CapacityPage />} />
                      <Route path="/ers" element={<ERList />} />
                      <Route path="/ers/:id" element={<ERDetail />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </ErrorBoundary>
                </main>
              </div>
              <ChatPanel />
            </ChatPanelProvider>
          </SidebarProvider>
        </ERProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
