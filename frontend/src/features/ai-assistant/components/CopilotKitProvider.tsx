import {
  CopilotKitProvider as CopilotKitRuntimeProvider,
  HttpAgent,
  useAgentContext,
  useCopilotKit,
} from "@copilotkitnext/react";
import { ReactNode, useEffect } from "react";
import { AGUI_RUNTIME_URL, AGENT_NAME, SYSTEM_INSTRUCTIONS } from "../config/copilot-config";
import copilotStyles from "@copilotkitnext/react/styles.css?raw";
import { CopilotSessionProvider, useCopilotSession } from "../hooks/useCopilotSession";
import { activityRenderers, toolCallRenderers } from "../utils/copilotRenderers";
import { COPILOT_STYLES_ID, getScopedCopilotCss, removeCopilotGlobalStyles } from "../utils/copilotStyles";
import { CopilotChatSync } from "./CopilotChatSync";

interface CopilotKitProviderProps {
  children: ReactNode;
}

/**
 * CopilotKit Provider wrapper that configures the AG-UI connection.
 * 
 * Wraps the entire app to provide CopilotKit context and enable
 * the floating chat and frontend actions throughout the application.
 * 
 * If no runtime URL is configured, the children are rendered without
 * CopilotKit to avoid errors.
 */
const agent = new HttpAgent({ url: AGUI_RUNTIME_URL, agentId: AGENT_NAME });
const agents = { [AGENT_NAME]: agent };

function CopilotInstructions() {
  useAgentContext({
    description: "System instructions for the assistant",
    value: SYSTEM_INSTRUCTIONS,
  });
  return null;
}

function CopilotStyles() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    removeCopilotGlobalStyles(document);
    const existing = document.getElementById(COPILOT_STYLES_ID);
    if (existing) {
      existing.remove();
    }

    // CopilotKit's bundled Tailwind expects CSS variables like `--background` to be
    // full colors (e.g. `hsl(...)`). Our design system stores HSL channels.
    let scopedCss: string | null = null;
    try {
      scopedCss = getScopedCopilotCss(copilotStyles);
    } catch (error) {
      console.warn("[CopilotKit] Failed to scope styles, skipping injection.", error);
    }

    if (!scopedCss) return;

    const style = document.createElement("style");
    style.id = COPILOT_STYLES_ID;
    style.textContent = scopedCss;
    document.head.appendChild(style);
  }, []);
  return null;
}

function CopilotHeaders() {
  const { copilotkit } = useCopilotKit();
  const { isAuthenticated, username, customerId, currentDate, activeThreadId } = useCopilotSession();

  useEffect(() => {
    const userId = isAuthenticated ? username.trim() : "";
    const customer = isAuthenticated ? customerId.trim() : "";
    const currentTime = isAuthenticated ? currentDate : "";
    const nextHeaders = { ...copilotkit.headers };
    nextHeaders["ngrok-skip-browser-warning"] = "1";
    if (userId) {
      nextHeaders["X-User-Id"] = userId;
    } else {
      delete nextHeaders["X-User-Id"];
    }
    if (customer) {
      nextHeaders["X-Customer-Id"] = customer;
    } else {
      delete nextHeaders["X-Customer-Id"];
    }
    if (currentTime) {
      nextHeaders["X-Current-Time"] = currentTime;
    } else {
      delete nextHeaders["X-Current-Time"];
    }
    if (isAuthenticated && activeThreadId) {
      nextHeaders["X-Thread-Id"] = activeThreadId;
    } else {
      delete nextHeaders["X-Thread-Id"];
    }
    copilotkit.setHeaders(nextHeaders);
  }, [copilotkit, isAuthenticated, username, customerId, currentDate, activeThreadId]);

  return null;
}

export function CopilotKitProvider({ children }: CopilotKitProviderProps) {
  // If no runtime URL is configured, just render children without CopilotKit
  if (!AGUI_RUNTIME_URL) {
    console.info(
      "[CopilotKit] VITE_AGUI_RUNTIME_URL is not configured. " +
      "Set this environment variable to enable the AI agent. " +
      "The app will work normally without the AI chat features."
    );
    return <CopilotSessionProvider>{children}</CopilotSessionProvider>;
  }

  return (
    <CopilotKitRuntimeProvider
      agents__unsafe_dev_only={agents}
      renderActivityMessages={activityRenderers}
      renderToolCalls={toolCallRenderers}
      showDevConsole={import.meta.env.DEV}
    >
      <CopilotSessionProvider>
        <CopilotStyles />
        <CopilotHeaders />
        <CopilotChatSync />
        <CopilotInstructions />
        {children}
      </CopilotSessionProvider>
    </CopilotKitRuntimeProvider>
  );
}
