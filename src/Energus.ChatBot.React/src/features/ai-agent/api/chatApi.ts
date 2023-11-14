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
  if (identity.userId) params.set("userId", identity.userId);
  if (identity.username) params.set("username", identity.username);
  if (identity.customerId) params.set("customerId", identity.customerId);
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
  ? "" 
  : "https://unlearnt-chace-deposable.ngrok-free.dev";

export const listChats = async (identity: ChatIdentity) => {
  const response = await fetch(`${API_BASE}/api/chats${buildQuery(identity)}`, {
    headers: NGROK_SKIP_HEADER,
  });
  await assertOk(response, "Failed to load chats");
  return (await response.json()) as ChatThreadDto[];
};

export const getChatMessages = async (threadId: string, identity: ChatIdentity) => {
  const response = await fetch(`${API_BASE}/api/chats/${encodeURIComponent(threadId)}/messages${buildQuery(identity)}`, {
    headers: NGROK_SKIP_HEADER,
  });
  await assertOk(response, "Failed to load chat messages");
  return (await response.json()) as ChatMessageDto[];
};

export const createChat = async (request: CreateChatRequest) => {
  const response = await fetch(`${API_BASE}/api/chats`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...NGROK_SKIP_HEADER },
    body: JSON.stringify(request),
  });
  await assertOk(response, "Failed to create chat");
  return (await response.json()) as CreateChatResponse;
};
