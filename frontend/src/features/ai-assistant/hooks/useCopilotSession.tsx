import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createChat, listChats, type ChatIdentity, type ChatThreadDto } from "../api/chatApi";

type CopilotThread = {
  id: string;
  title: string;
  updatedAt: string;
  isLocal?: boolean;
};

type CopilotSessionState = {
  isAuthenticated: boolean;
  username: string;
  customerId: string;
  currentDate: string;
  activeThreadId: string | null;
  threads: CopilotThread[];
};

type CopilotSessionContextValue = CopilotSessionState & {
  setUsername: (value: string) => void;
  setCustomerId: (value: string) => void;
  startSession: () => void;
  createThread: () => Promise<void>;
  selectThread: (threadId: string) => void;
  refreshThreads: () => Promise<void>;
};

const SESSION_STORAGE_KEY = "copilot-session";

const sortThreads = (threads: CopilotThread[]) =>
  [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

const padTime = (value: number) => String(value).padStart(2, "0");
const padMillis = (value: number) => String(value).padStart(3, "0");

const getBrowserTime = () => {
  const date = new Date();
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absOffset = Math.abs(offsetMinutes);
  const offsetHours = padTime(Math.floor(absOffset / 60));
  const offsetMins = padTime(absOffset % 60);
  return (
    `${date.getFullYear()}-${padTime(date.getMonth() + 1)}-${padTime(date.getDate())}` +
    `T${padTime(date.getHours())}:${padTime(date.getMinutes())}:${padTime(date.getSeconds())}` +
    `.${padMillis(date.getMilliseconds())}${sign}${offsetHours}:${offsetMins}`
  );
};

const buildIdentity = (username: string, customerId: string): ChatIdentity => ({
  username: username.trim() || undefined,
  customerId: customerId.trim() || undefined,
});

const mapThreads = (items: ChatThreadDto[]): CopilotThread[] =>
  items.map((item) => ({
    id: item.threadId,
    title: item.title || "Chat",
    updatedAt: item.updatedAt,
  }));

const getDefaultSession = (): CopilotSessionState => ({
  isAuthenticated: false,
  username: "",
  customerId: "",
  currentDate: getBrowserTime(),
  activeThreadId: null,
  threads: [],
});

const readStoredSession = (): CopilotSessionState => {
  if (typeof window === "undefined") {
    return getDefaultSession();
  }
  const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!stored) {
    return getDefaultSession();
  }
  try {
    const parsed = JSON.parse(stored) as Partial<CopilotSessionState>;
    const threads = Array.isArray(parsed.threads)
      ? parsed.threads.filter(
          (thread): thread is CopilotThread =>
            !!thread &&
            typeof thread.id === "string" &&
            typeof thread.title === "string" &&
            typeof thread.updatedAt === "string"
        )
      : [];
    const activeThreadId = typeof parsed.activeThreadId === "string" ? parsed.activeThreadId : null;
    return {
      isAuthenticated: parsed.isAuthenticated ?? false,
      username: parsed.username ?? "",
      customerId: parsed.customerId ?? "",
      currentDate: getBrowserTime(),
      activeThreadId,
      threads: sortThreads(threads),
    };
  } catch {
    return getDefaultSession();
  }
};

const CopilotSessionContext = createContext<CopilotSessionContextValue | null>(null);

export function CopilotSessionProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(readStoredSession, []);
  const [session, setSession] = useState<CopilotSessionState>(initialSession);
  const wasAuthenticatedRef = useRef(session.isAuthenticated);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  const refreshThreads = useCallback(async () => {
    const identity = buildIdentity(session.username, session.customerId);
    if (!identity.username && !identity.customerId) return;
    try {
      const items = await listChats(identity);
      const threads = sortThreads(mapThreads(items));
      setSession((prev) => {
        const localOnly = prev.threads.filter(
          (thread) => thread.isLocal && !threads.some((remote) => remote.id === thread.id)
        );
        const merged = [...localOnly, ...threads];
        const nextActive =
          prev.activeThreadId && merged.some((thread) => thread.id === prev.activeThreadId)
            ? prev.activeThreadId
            : merged[0]?.id ?? null;
        return { ...prev, threads: merged, activeThreadId: nextActive };
      });
    } catch (error) {
      console.error("Failed to load chats", error);
    }
  }, [session.username, session.customerId]);

  const createThread = useCallback(async () => {
    const identity = buildIdentity(session.username, session.customerId);
    if (!identity.username && !identity.customerId) return;
    const activeThread = session.activeThreadId
      ? session.threads.find((thread) => thread.id === session.activeThreadId)
      : null;
    if (activeThread?.isLocal) return;
    try {
      const response = await createChat({ ...identity, title: null });
      const threadId = response.threadId;
      setSession((prev) => {
        const withoutLocal = prev.threads.filter((thread) => !thread.isLocal);
        const exists = withoutLocal.some((thread) => thread.id === threadId);
        const newThread: CopilotThread | null = exists
          ? null
          : {
              id: threadId,
              title: "New chat",
              updatedAt: new Date().toISOString(),
              isLocal: true,
            };
        const nextThreads = newThread ? [newThread, ...withoutLocal] : withoutLocal;
        return {
          ...prev,
          threads: nextThreads,
          activeThreadId: threadId,
        };
      });
    } catch (error) {
      console.error("Failed to create chat", error);
    }
  }, [session.username, session.customerId, session.activeThreadId, session.threads]);

  useEffect(() => {
    if (!session.isAuthenticated) {
      wasAuthenticatedRef.current = false;
      return;
    }
    if (!wasAuthenticatedRef.current) {
      return;
    }
    void refreshThreads();
  }, [session.isAuthenticated, session.username, session.customerId, refreshThreads]);

  useEffect(() => {
    if (!session.isAuthenticated) return;
    if (wasAuthenticatedRef.current) return;
    wasAuthenticatedRef.current = true;
    if (!session.username.trim() || !session.customerId.trim()) return;
    const initializeSession = async () => {
      await refreshThreads();
      await createThread();
    };
    void initializeSession();
  }, [session.isAuthenticated, session.username, session.customerId, refreshThreads, createThread]);

  const value = useMemo<CopilotSessionContextValue>(
    () => ({
      ...session,
      setUsername: (value) => setSession((prev) => ({ ...prev, username: value })),
      setCustomerId: (value) => setSession((prev) => ({ ...prev, customerId: value })),
      startSession: () =>
        setSession((prev) => {
          if (!prev.username.trim() || !prev.customerId.trim()) {
            return prev;
          }
          return { ...prev, isAuthenticated: true, currentDate: getBrowserTime() };
        }),
      createThread,
      selectThread: (threadId) =>
        setSession((prev) => {
          if (prev.activeThreadId === threadId) return prev;
          const selected = prev.threads.find((thread) => thread.id === threadId);
          if (!selected) return prev;
          const threads = selected.isLocal
            ? prev.threads
            : prev.threads.filter((thread) => !thread.isLocal);
          return { ...prev, activeThreadId: threadId, threads };
        }),
      refreshThreads,
    }),
    [session, createThread, refreshThreads]
  );

  return <CopilotSessionContext.Provider value={value}>{children}</CopilotSessionContext.Provider>;
}

export function useCopilotSession() {
  const context = useContext(CopilotSessionContext);
  if (!context) {
    throw new Error("useCopilotSession must be used within CopilotSessionProvider");
  }
  return context;
}
