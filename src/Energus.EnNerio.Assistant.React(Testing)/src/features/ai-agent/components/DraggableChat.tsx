import { useEffect, useState } from "react";
import { MessageCircle, X, Maximize2 } from "lucide-react";
import { CopilotChat } from "@copilotkitnext/react";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { AGUI_RUNTIME_URL, CHAT_LABELS, AGENT_NAME } from "../config/copilot-config";
import { useCopilotSession } from "../hooks/useCopilotSession";
import { CopilotThreadBar } from "./CopilotThreadBar";

/**
 * A floating chat launcher that opens a side panel.
 * Uses CopilotKit's CopilotChat component for AG-UI integration.
 * Hidden on the /chat page to avoid duplication.
 */
export function DraggableChat() {
  const [isOpen, setIsOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    activeThreadId,
    threads,
    selectThread,
    refreshThreads,
    triggerChatReload,
  } = useCopilotSession();

  useEffect(() => {
    if (!isOpen) return;
    const syncThreads = async () => {
      await refreshThreads();
      triggerChatReload();
    };
    void syncThreads();
  }, [isOpen, refreshThreads, triggerChatReload]);

  useEffect(() => {
    if (!isOpen) return;
    if (activeThreadId) return;
    const fallbackThread = threads[0]?.id;
    if (fallbackThread) {
      selectThread(fallbackThread);
    }
  }, [isOpen, activeThreadId, threads, selectThread]);

  // Don't render on the /chat page or if no runtime URL is configured
  if (!AGUI_RUNTIME_URL || !isAuthenticated || location.pathname === "/chat") {
    return null;
  }

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow"
          size="icon"
          aria-label="Open chat"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <>
          <div
            data-copilot-scope
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l border-border bg-dashboard-sidebar text-dashboard-sidebar-foreground shadow-2xl draggable-chat-theme"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{CHAT_LABELS.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => navigate("/chat")}
                  aria-label="Open chat page"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Chat page</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="border-b border-border px-4 py-3">
              <div className="text-xs font-semibold uppercase text-dashboard-sidebar-foreground">
                Quick switch
              </div>
              <div className="mt-2">
                <CopilotThreadBar variant="compact" />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden draggable-chat-content">
              {activeThreadId ? (
                <CopilotChat
                  agentId={AGENT_NAME}
                  threadId={activeThreadId}
                  labels={{
                    chatInputPlaceholder: CHAT_LABELS.placeholder,
                  }}
                  className="h-full overflow-hidden copilot-chat-shell"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                  Loading chat.
                </div>
              )}
            </div>

            {/* Override CopilotKit transparent backgrounds */}
            <style>{`
              .draggable-chat-content,
              .draggable-chat-content > div,
              .draggable-chat-content [class*="copilot"],
              .draggable-chat-content [data-copilotkit] {
                background-color: hsl(var(--background)) !important;
              }
            `}</style>
          </div>
        </>
      )}
    </>
  );
}
