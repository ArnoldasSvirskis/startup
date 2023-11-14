import { useState } from "react";
import { 
  MessageCircle, 
  Sparkles, 
  Plus, 
  ChevronDown,
  Cpu,
  Zap,
  BarChart3,
  Clock,
  Settings2
} from "lucide-react";
import { CopilotChat } from "@copilotkitnext/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AGENT_NAME, AGUI_RUNTIME_URL, CHAT_LABELS } from "../config/copilot-config";
import { useCopilotSession } from "../hooks/useCopilotSession";

/**
 * Full-page chat interface with modern, immersive design.
 */
export function FullPageChat() {
  const { threads, activeThreadId, createThread, selectThread } = useCopilotSession();
  const [isCreating, setIsCreating] = useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId);

  const handleNewChat = async () => {
    setIsCreating(true);
    try {
      await createThread();
    } finally {
      setIsCreating(false);
    }
  };

  // Configuration error state
  if (!AGUI_RUNTIME_URL) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="max-w-md text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
            <Settings2 className="w-10 h-10 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">Configuration Required</h2>
            <p className="text-muted-foreground">
              Set <code className="px-2 py-0.5 rounded bg-muted font-mono text-sm">VITE_AGUI_RUNTIME_URL</code> to enable the AI assistant.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (!activeThreadId) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Cpu className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
          </div>
          <p className="text-sm text-muted-foreground">Starting session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col chat-page-layout" data-copilot-scope>
      {/* Compact header bar */}
      <header className="shrink-0 border-b border-border bg-card/80 backdrop-blur-sm px-4 py-3">
        <div className="flex items-center justify-between gap-4 max-w-6xl mx-auto">
          {/* Left: Title + thread selector */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 font-medium text-foreground hover:bg-muted">
                  <span className="max-w-[200px] truncate">
                    {activeThread?.title || "Energy Assistant"}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Conversations
                </div>
                <DropdownMenuSeparator />
                {threads.map((thread) => (
                  <DropdownMenuItem
                    key={thread.id}
                    onClick={() => selectThread(thread.id)}
                    className={cn(
                      "gap-2 cursor-pointer",
                      thread.id === activeThreadId && "bg-accent"
                    )}
                  >
                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                    <span className="truncate flex-1">{thread.title}</span>
                    {thread.id === activeThreadId && (
                      <div className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleNewChat} disabled={isCreating} className="gap-2 cursor-pointer">
                  <Plus className="w-4 h-4" />
                  <span>New conversation</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Right: Capability badges */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/8 text-primary text-xs font-medium">
              <Zap className="w-3 h-3" />
              <span>Real-time</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-chart-2/10 text-chart-2 text-xs font-medium">
              <BarChart3 className="w-3 h-3" />
              <span>Analytics</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs">
              <Clock className="w-3 h-3" />
              <span>24/7</span>
            </div>
          </div>

          {/* New chat button */}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleNewChat}
            disabled={isCreating}
            className="gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </header>

      {/* Chat container */}
      <div className="flex-1 min-h-0 overflow-hidden chat-area">
        <CopilotChat
          agentId={AGENT_NAME}
          threadId={activeThreadId}
          labels={{
            chatInputPlaceholder: CHAT_LABELS.placeholder,
          }}
          className="h-full min-h-0 overflow-hidden copilot-chat-shell"
        />
      </div>
    </div>
  );
}
