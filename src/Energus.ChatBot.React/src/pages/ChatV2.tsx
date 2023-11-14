import { useState } from "react";
import { 
  Send, 
  Plus, 
  History,
  Loader2,
  Bot,
  AlertTriangle,
  Menu,
  X
} from "lucide-react";
import { CopilotChat } from "@copilotkitnext/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AGENT_NAME, AGUI_RUNTIME_URL, CHAT_LABELS } from "@/features/ai-agent/config/copilot-config";
import { useCopilotSession } from "@/features/ai-agent/hooks/useCopilotSession";

/**
 * ChatV2 - A completely redesigned chat interface
 * Clean, minimal, sidebar-focused design
 */
export default function ChatV2() {
  const { threads, activeThreadId, createThread, selectThread } = useCopilotSession();
  const [isCreating, setIsCreating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeThread = threads.find((t) => t.id === activeThreadId);

  const handleNewChat = async () => {
    setIsCreating(true);
    try {
      await createThread();
    } finally {
      setIsCreating(false);
    }
  };

  // Configuration error
  if (!AGUI_RUNTIME_URL) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-6 p-8 max-w-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Setup Required</h2>
            <p className="text-sm text-muted-foreground">
              Configure <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">VITE_AGUI_RUNTIME_URL</code> to continue.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (!activeThreadId) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
          <span className="text-sm text-muted-foreground">Initializing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-background overflow-hidden" data-copilot-scope>
      {/* Sidebar */}
      <aside 
        className={cn(
          "flex flex-col border-r border-border bg-sidebar transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-72" : "w-0 overflow-hidden"
        )}
      >
        {/* Sidebar header */}
        <div className="shrink-0 p-4 border-b border-border">
          <Button
            onClick={handleNewChat}
            disabled={isCreating}
            className="w-full justify-start gap-3 bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-11"
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            New Conversation
          </Button>
        </div>

        {/* Thread list */}
        <div className="flex-1 min-h-0">
          <div className="px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <History className="w-3.5 h-3.5" />
              Recent
            </div>
          </div>
          <ScrollArea className="flex-1 px-2">
            <div className="space-y-1 pb-4">
              {threads.map((thread) => {
                const isActive = thread.id === activeThreadId;
                return (
                  <button
                    key={thread.id}
                    onClick={() => selectThread(thread.id)}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-lg transition-all duration-150 group",
                      "hover:bg-accent/50",
                      isActive 
                        ? "bg-accent text-accent-foreground shadow-sm" 
                        : "text-foreground/80"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full shrink-0 transition-colors",
                        isActive ? "bg-primary" : "bg-muted-foreground/30"
                      )} />
                      <span className="truncate text-sm font-medium">
                        {thread.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Sidebar footer */}
        <div className="shrink-0 p-4 border-t border-border">
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg bg-muted/50">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">Energy AI</p>
              <p className="text-[10px] text-muted-foreground">Always ready</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      </aside>

      {/* Main chat area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <header className="shrink-0 h-14 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center px-4 gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="shrink-0"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold truncate">
              {activeThread?.title || "New Conversation"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-current" />
              Online
            </div>
          </div>
        </header>

        {/* Chat messages container */}
        <div className="flex-1 min-h-0 chat-v2-container">
          <CopilotChat
            agentId={AGENT_NAME}
            threadId={activeThreadId}
            labels={{
              chatInputPlaceholder: CHAT_LABELS.placeholder,
            }}
            className="h-full"
          />
        </div>
      </main>
    </div>
  );
}
