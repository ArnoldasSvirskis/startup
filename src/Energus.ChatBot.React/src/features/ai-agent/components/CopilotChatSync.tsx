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
  const { isAuthenticated, username, customerId, activeThreadId, refreshThreads, threads, chatReloadKey } = useCopilotSession();
  const { agent } = useAgent({ agentId: AGENT_NAME });
  const identity = useMemo(
    () => ({
      username: username.trim() || undefined,
      customerId: customerId.trim() || undefined,
    }),
    [username, customerId]
  );
  const wasRunningRef = useRef(agent.isRunning);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) ?? null,
    [threads, activeThreadId]
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!activeThreadId) return;
    if (!identity.username && !identity.customerId) return;

    let cancelled = false;
    agent.threadId = activeThreadId;
    agent.setMessages([]);

    const loadMessages = async () => {
      try {
        const items = await getChatMessages(activeThreadId, identity);
        if (cancelled) return;
        const mapped = mapChatMessagesToAgent(items);
        agent.threadId = activeThreadId;
        agent.setMessages(mapped);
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
    activeThread?.isLocal,
    identity.username,
    identity.customerId,
    agent,
    chatReloadKey,
  ]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (wasRunningRef.current && !agent.isRunning) {
      void refreshThreads();
    }
    wasRunningRef.current = agent.isRunning;
  }, [agent.isRunning, isAuthenticated, refreshThreads]);

  return null;
}
