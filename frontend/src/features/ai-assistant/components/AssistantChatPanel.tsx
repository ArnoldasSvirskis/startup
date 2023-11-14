import * as React from "react";
import {
  MessageCircle,
  Sparkles,
  Plus,
  ChevronDown,
  Cpu,
  Settings2,
} from "lucide-react";
import { CopilotChat, type CopilotChatViewProps } from "@copilotkitnext/react";
import { cn } from "@/lib/utils";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@energus/ennerio-ui";
import { AGENT_NAME, AGUI_RUNTIME_URL, CHAT_LABELS } from "../config/copilot-config";
import { useCopilotSession } from "../hooks/useCopilotSession";

const PanelChatView: React.FC<CopilotChatViewProps> = ({ className, ...props }) => (
  <CopilotChat.View
    {...props}
    className={cn("h-full min-h-0", className)}
    inputContainer={{
      className: "border-t border-border bg-card/95 px-3 py-2 backdrop-blur",
    }}
  />
);

/**
 * Shell panel chat interface scoped to the assistant panel.
 */
export function AssistantChatPanel() {
  const { threads, activeThreadId, createThread, selectThread } = useCopilotSession();
  const [isCreating, setIsCreating] = React.useState(false);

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
      <div className="flex h-full min-h-0 items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted">
              <Settings2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <CardTitle>Configuration Required</CardTitle>
              <CardDescription>
                Set <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">VITE_AGUI_RUNTIME_URL</code> to enable the AI assistant.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Loading state
  if (!activeThreadId) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted">
            <Cpu className="h-6 w-6 animate-spin text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Starting session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col p-3">
      <Card className="flex h-full min-h-0 flex-col overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-muted">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 px-2">
                  <span className="max-w-[180px] truncate">
                    {activeThread?.title || CHAT_LABELS.title}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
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
                      "cursor-pointer gap-2",
                      thread.id === activeThreadId && "bg-accent"
                    )}
                  >
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{thread.title}</span>
                    {thread.id === activeThreadId ? (
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    ) : null}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleNewChat} disabled={isCreating} className="gap-2">
                  <Plus className="h-4 w-4" />
                  <span>New conversation</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNewChat}
            disabled={isCreating}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </CardHeader>

        <CardContent className="flex-1 min-h-0 overflow-hidden p-0">
          <div className="h-full min-h-0 w-full" data-enn-assistant-root>
            <CopilotChat
              agentId={AGENT_NAME}
              threadId={activeThreadId}
              labels={{
                chatInputPlaceholder: CHAT_LABELS.placeholder,
              }}
              className="h-full min-h-0 w-full"
              chatView={PanelChatView}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
