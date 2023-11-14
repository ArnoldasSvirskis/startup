import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCopilotSession } from "../hooks/useCopilotSession";

type CopilotThreadBarProps = {
  variant?: "full" | "compact";
  className?: string;
};

export function CopilotThreadBar({ variant = "full", className }: CopilotThreadBarProps) {
  const { threads, activeThreadId, createThread, selectThread } = useCopilotSession();
  const resolvedActiveId = activeThreadId ?? threads[0]?.id;
  const hasThreads = threads.length > 0;
  const isCompact = variant === "compact";

  if (isCompact) {
    return (
      <div className={cn("flex items-center gap-2 text-dashboard-sidebar-foreground", className)}>
        <Select
          value={resolvedActiveId}
          onValueChange={selectThread}
          disabled={!hasThreads}
        >
          <SelectTrigger
            className={cn(
              "h-8 w-[160px]",
              "bg-input text-dashboard-sidebar-foreground border-border placeholder:text-dashboard-sidebar-foreground",
              resolvedActiveId ? "ring-1 ring-primary/40" : null
            )}
          >
            <SelectValue placeholder="Select chat" />
          </SelectTrigger>
          <SelectContent className="draggable-chat-theme bg-input text-dashboard-sidebar-foreground border-border">
            {threads.map((thread) => (
              <SelectItem
                key={thread.id}
                value={thread.id}
                className={cn(
                  "data-[state=checked]:bg-accent/60 data-[state=checked]:text-dashboard-sidebar-foreground",
                  "text-dashboard-sidebar-foreground focus:bg-accent/60 focus:text-dashboard-sidebar-foreground"
                )}
              >
                {thread.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          className={cn(
            "h-8 w-8",
            "bg-input text-dashboard-sidebar-foreground border-border hover:bg-accent/60 hover:text-dashboard-sidebar-foreground"
          )}
          onClick={() => void createThread()}
          title="New chat"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button variant="outline" size="sm" onClick={() => void createThread()}>
        New chat
      </Button>
      <div className="flex flex-wrap gap-2">
        {threads.map((thread) => {
          const isActive = thread.id === resolvedActiveId;
          return (
            <Button
              key={thread.id}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => selectThread(thread.id)}
              className={cn(
                "gap-2",
                isActive ? "shadow-sm ring-1 ring-primary/40" : "bg-card/70"
              )}
              aria-current={isActive ? "true" : undefined}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  isActive ? "bg-primary-foreground" : "bg-muted-foreground/60"
                )}
              />
              {thread.title}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
