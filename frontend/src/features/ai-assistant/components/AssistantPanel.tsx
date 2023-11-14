import * as React from "react";
import { BaseComponentProps } from "@energus/ennerio-shell";
import { AssistantChatPanel } from "./AssistantChatPanel";
import { CopilotKitProvider } from "./CopilotKitProvider";
import { CopilotSessionGate } from "./CopilotSessionGate";
import { useCopilotSession } from "../hooks/useCopilotSession";

type Claims = Record<string, unknown>;

const USER_ID_CLAIM_KEYS = [
  "sub",
  "oid",
  "userId",
  "user_id",
  "uid",
  "preferred_username",
];

const CUSTOMER_ID_CLAIM_KEYS = [
  "customerId",
  "customer_id",
  "customer",
  "tenantId",
  "tenant_id",
  "accountId",
  "account_id",
  "organizationId",
  "organization_id",
];

const normalizeClaimValue = (value: unknown) => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
};

const pickClaim = (claims: Claims, keys: string[]) => {
  for (const key of keys) {
    const value = normalizeClaimValue(claims[key]);
    if (value) return value;
  }
  return "";
};

const decodeJwtPayload = (token: string): Claims | null => {
  if (typeof atob !== "function") return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const json = atob(padded);
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object" ? (parsed as Claims) : null;
  } catch {
    return null;
  }
};

const AssistantPanelContent: React.FC<{ piral: BaseComponentProps["piral"] }> = ({ piral }) => {
  const {
    isAuthenticated,
    username,
    customerId,
    setUsername,
    setCustomerId,
    startSession,
  } = useCopilotSession();
  const usernameRef = React.useRef(username);
  const customerIdRef = React.useRef(customerId);
  const shouldAutoStartRef = React.useRef(false);

  React.useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  React.useEffect(() => {
    customerIdRef.current = customerId;
  }, [customerId]);

  React.useEffect(() => {
    if (isAuthenticated) return;
    let cancelled = false;

    const bootstrapSession = async () => {
      try {
        const profilePromise = piral.getProfile?.() ?? Promise.resolve(undefined);
        const tokenPromise = piral.getAccessToken?.() ?? Promise.resolve(undefined);
        const [profile, token] = await Promise.all([profilePromise, tokenPromise]);
        if (cancelled) return;

        const tokenClaims = typeof token === "string" ? decodeJwtPayload(token) : null;
        const claims: Claims = {
          ...(tokenClaims ?? {}),
          ...(profile ?? {}),
        };

        const resolvedUserId = pickClaim(claims, USER_ID_CLAIM_KEYS);
        const resolvedCustomerId = pickClaim(claims, CUSTOMER_ID_CLAIM_KEYS);

        const shouldAutoStart =
          !!resolvedUserId &&
          !!resolvedCustomerId &&
          !usernameRef.current.trim() &&
          !customerIdRef.current.trim();

        if (shouldAutoStart) {
          shouldAutoStartRef.current = true;
        }

        if (resolvedUserId && !usernameRef.current.trim()) {
          setUsername(resolvedUserId);
        }
        if (resolvedCustomerId && !customerIdRef.current.trim()) {
          setCustomerId(resolvedCustomerId);
        }
      } catch (error) {
        console.warn("[CopilotKit] Failed to resolve user identity.", error);
      }
    };

    void bootstrapSession();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, piral, setUsername, setCustomerId]);

  React.useEffect(() => {
    if (isAuthenticated) return;
    if (!shouldAutoStartRef.current) return;
    if (!username.trim() || !customerId.trim()) return;
    shouldAutoStartRef.current = false;
    startSession();
  }, [isAuthenticated, username, customerId, startSession]);

  return (
    <CopilotSessionGate>
      <AssistantChatPanel />
    </CopilotSessionGate>
  );
};

export const AssistantPanel: React.FC<BaseComponentProps> = ({ piral }) => (
  <CopilotKitProvider>
    <div className="h-full min-h-0 w-full overflow-hidden">
      <AssistantPanelContent piral={piral} />
    </div>
  </CopilotKitProvider>
);

export default AssistantPanel;
