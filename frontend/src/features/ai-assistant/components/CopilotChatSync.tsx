import { useEffect, useMemo, useRef } from "react";
import { useAgent } from "@copilotkitnext/react";
import type { Message as AgMessage } from "@copilotkitnext/react";
import { AGENT_NAME } from "../config/copilot-config";
import { getChatMessages, type ChatMessageDto } from "../api/chatApi";
import { useCopilotSession } from "../hooks/useCopilotSession";

const createMessageId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `msg-${Math.random().toString(16).slice(2)}`;
};

const mapChatMessagesToAgent = (items: ChatMessageDto[]): AgMessage[] =>
  items.map((message) => ({
    id: createMessageId(),
    role: message.role === "user" ? "user" : "assistant",
    content: message.content ?? "",
  }));

export function CopilotChatSync() {
  const { isAuthenticated, username, customerId, activeThreadId, refreshThreads } = useCopilotSession();
  const { agent } = useAgent({ agentId: AGENT_NAME });
  const identity = useMemo(
    () => ({
      username: username.trim() || undefined,
      customerId: customerId.trim() || undefined,
    }),
    [username, customerId]
  );
  const wasRunningRef = useRef(agent.isRunning);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!activeThreadId) return;
    if (!identity.username && !identity.customerId) return;

    let cancelled = false;
    agent.threadId = activeThreadId;
    hasHydratedRef.current = false;
    agent.setMessages([]);

    const loadMessages = async () => {
      try {
        const items = await getChatMessages(activeThreadId, identity);
        if (cancelled) return;
        const mapped = mapChatMessagesToAgent(items);
        agent.threadId = activeThreadId;
        agent.setMessages(mapped);
        hasHydratedRef.current = true;
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load chat messages", error);
        }
      }
    };

    void loadMessages();
    return () => {
      cancelled = true;
    };
  }, [
    isAuthenticated,
    activeThreadId,
    identity.username,
    identity.customerId,
    agent,
  ]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (wasRunningRef.current && !agent.isRunning) {
      void refreshThreads();
    }
    wasRunningRef.current = agent.isRunning;
  }, [agent.isRunning, isAuthenticated, refreshThreads]);

  useEffect(() => {
    const subscription = agent.subscribe({
      onRunStartedEvent: ({ event }) => {
        if (!hasHydratedRef.current) return {};
        const inputMessages = (event as { input?: { messages?: unknown[] } })?.input?.messages;
        if (Array.isArray(inputMessages) && inputMessages.length > 0) {
          return { stopPropagation: true };
        }
        return {};
      },
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [agent]);

  return null;
}
