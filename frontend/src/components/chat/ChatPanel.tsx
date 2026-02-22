import { useState, useRef, useEffect, createContext, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send, Paperclip, X, HardDrive, Loader2 } from 'lucide-react';
import { sendChatMessage } from '@/api/chat';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function useChatPanel() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChatPanel must be used within ChatPanelProvider');
  return context;
}

export function ChatPanelProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <ChatContext.Provider value={{ open, setOpen }}>
      {children}
    </ChatContext.Provider>
  );
}

export function ChatTrigger() {
  const { open, setOpen } = useChatPanel();
  return (
    <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} className="h-8 w-8">
      <MessageCircle className="h-5 w-5" />
    </Button>
  );
}

export function ChatPanel() {
  const { open, setOpen } = useChatPanel();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I can help you with information about your Expert Requests. Try asking about at-risk ERs, team workload, or specific customers.' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);

    // Build history from existing messages (exclude the initial greeting)
    const history = messages
      .filter((_, i) => i > 0)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const reply = await sendChatMessage(userMsg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I was unable to get a response. Please try again.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileNames = Array.from(files).map(f => f.name).join(', ');
      setMessages(prev => [...prev, { role: 'user', content: `📎 Attached: ${fileNames}` }]);
      e.target.value = '';
    }
  };

  const handleGoogleDrive = () => {
    setMessages(prev => [...prev, { role: 'assistant', content: 'Google Drive integration is not yet configured. Please set up Lovable Cloud to enable this feature.' }]);
  };

  return (
    <div
      className={cn(
        'fixed right-0 top-0 h-full z-40 flex flex-col bg-card border-l border-border shadow-xl transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : 'translate-x-full',
        'w-[380px]'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <h2 className="text-sm font-semibold text-foreground">ER Assistant</h2>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={cn(
              'max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-line',
              msg.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-foreground'
            )}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted text-foreground rounded-xl px-3 py-2 text-sm flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Thinking...
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-border p-3 space-y-2 shrink-0">
        <div className="flex gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={handleFileUpload} className="h-8 gap-1.5 text-xs text-muted-foreground">
                <Paperclip className="h-3.5 w-3.5" />
                Upload
              </Button>
            </TooltipTrigger>
            <TooltipContent>Attach a file</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={handleGoogleDrive} className="h-8 gap-1.5 text-xs text-muted-foreground">
                <HardDrive className="h-3.5 w-3.5" />
                Google Drive
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import from Google Drive</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about your ERs..."
            className="bg-muted/50 text-sm"
            disabled={isLoading}
          />
          <Button size="icon" onClick={handleSend} className="shrink-0 h-10 w-10" disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
