import { CopilotPopup } from "@copilotkitnext/react";
import { AGENT_NAME, AGUI_RUNTIME_URL, CHAT_LABELS } from "../config/copilot-config";
import { useCopilotSession } from "../hooks/useCopilotSession";

/**
 * Floating chat popup component.
 * 
 * Renders as a button in the bottom-right corner that expands
 * into a full chat interface when clicked.
 * 
 * Only renders when the AG-UI runtime URL is configured.
 */
export function FloatingChat() {
  const { isAuthenticated, activeThreadId } = useCopilotSession();

  // Don't render if no runtime URL is configured
  if (!AGUI_RUNTIME_URL || !isAuthenticated || !activeThreadId) {
    return null;
  }

  return (
    <CopilotPopup
      agentId={AGENT_NAME}
      threadId={activeThreadId}
      labels={{ chatInputPlaceholder: CHAT_LABELS.placeholder }}
      className="z-50"
    />
  );
}
