export type ChatIdentity = {
  userId?: string;
  username?: string;
  customerId?: string;
};

export type ChatThreadDto = {
  threadId: string;
  title: string;
  updatedAt: string;
  lastMessagePreview?: string | null;
};

export type ChatMessageDto = {
  role: string;
  content: string;
};

type CreateChatRequest = ChatIdentity & {
  title?: string | null;
};

type CreateChatResponse = {
  threadId: string;
};

const buildQuery = (identity: ChatIdentity) => {
  const params = new URLSearchParams();
  if (identity.username) params.set("userId", identity.username);
  const query = params.toString();
  return query ? `?${query}` : "";
};

const assertOk = async (response: Response, message: string) => {
  if (response.ok) return;
  const detail = await response.text();
  throw new Error(detail ? `${message}: ${detail}` : message);
};

const NGROK_SKIP_HEADER = { "ngrok-skip-browser-warning": "1" };

// Use full URL in production, proxy path in development
const API_BASE = import.meta.env.DEV 
  ? "http://192.168.0.48:32031/api/assistant/v1" 
  : "https://unlearnt-chace-deposable.ngrok-free.dev";

const createThreadId = () => {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") {
      return crypto.randomUUID().replace(/-/g, "");
    }
    if (typeof crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    }
  }

  let fallback = "";
  for (let i = 0; i < 32; i += 1) {
    fallback += Math.floor(Math.random() * 16).toString(16);
  }
  return fallback;
};

export const listChats = async (identity: ChatIdentity) => {
  const response = await fetch(`${API_BASE}/chats/list${buildQuery(identity)}`, {
    headers: NGROK_SKIP_HEADER,
  });
  await assertOk(response, "Failed to load chats");
  return (await response.json()) as ChatThreadDto[];
};

export const getChatMessages = async (threadId: string, identity: ChatIdentity) => {
  const response = await fetch(`${API_BASE}/chats/${encodeURIComponent(threadId)}/messages${buildQuery(identity)}`, {
    headers: NGROK_SKIP_HEADER,
  });
  await assertOk(response, "Failed to load chat messages");
  return (await response.json()) as ChatMessageDto[];
};

export const createChat = async (request: CreateChatRequest) => {
  void request;
  return { threadId: createThreadId() } as CreateChatResponse;
};
