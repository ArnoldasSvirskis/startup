import { CopilotKitProvider as CopilotKitRuntimeProvider, HttpAgent, useAgentContext, useCopilotKit, defineToolCallRenderer } from "@copilotkitnext/react";
import { ReactNode, useEffect } from "react";
import { z } from "zod";
import { AGUI_RUNTIME_URL, AGENT_NAME, SYSTEM_INSTRUCTIONS } from "../config/copilot-config";
import copilotStyles from "@copilotkitnext/react/styles.css?raw";
import { CopilotSessionProvider, useCopilotSession } from "../hooks/useCopilotSession";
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

const COPILOT_STYLES_ID = "copilotkitnext-styles";
const ACTIVITY_CONTENT_SCHEMA = z.record(z.any());

const formatActivityType = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatActivityKey = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();

const buildActivitySummary = (content: Record<string, unknown>) => {
  const message = content.message ?? content.detail ?? content.status ?? content.title ?? content.type;
  if (typeof message === "string") return message;
  if (typeof content.stepName === "string") return `Step: ${content.stepName}`;
  return null;
};

const ACTIVITY_META_KEYS = ["runId", "threadId", "stepName", "toolCallName", "code", "status"] as const;
// Scope CopilotKit's injected Tailwind CSS to chat containers only.
const COPILOT_SCOPE_SELECTOR = ":where([data-copilot-scope], [data-copilot-popup], [data-copilot-sidebar])";

const truncateText = (value: string, maxLength = 220) =>
  value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;

const formatToolPayload = (value: unknown) => {
  if (value == null) return null;
  try {
    const json = JSON.stringify(value);
    if (!json || json === "{}") return null;
    return truncateText(json);
  } catch {
    return null;
  }
};

const splitSelectors = (value: string) => {
  const selectors: string[] = [];
  let current = "";
  let inString: string | null = null;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];

    if (inString) {
      current += char;
      if (char === "\\" && i + 1 < value.length) {
        current += value[i + 1];
        i += 1;
        continue;
      }
      if (char === inString) {
        inString = null;
      }
      continue;
    }

    if (char === "\"" || char === "'") {
      inString = char;
      current += char;
      continue;
    }

    if (char === "(") {
      parenDepth += 1;
      current += char;
      continue;
    }
    if (char === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      current += char;
      continue;
    }
    if (char === "[") {
      bracketDepth += 1;
      current += char;
      continue;
    }
    if (char === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += char;
      continue;
    }

    if (char === "," && parenDepth === 0 && bracketDepth === 0) {
      if (current.trim()) {
        selectors.push(current);
      }
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    selectors.push(current);
  }

  return selectors;
};

const isCopilotRootSelector = (selector: string) =>
  /^\[data-copilot-/.test(selector) ||
  /^div\[data-(popup|sidebar)-chat\]/.test(selector) ||
  /^\[data-(popup|sidebar)-chat\]/.test(selector);

const scopeCopilotSelector = (selector: string) => {
  const trimmed = selector.trim();
  if (!trimmed) return trimmed;

  if (isCopilotRootSelector(trimmed)) {
    return trimmed;
  }

  if (/^(:root|:host|html|body)(?=[\s>+~.#:\[]|$)/.test(trimmed)) {
    return trimmed.replace(/^(:root|:host|html|body)/, COPILOT_SCOPE_SELECTOR);
  }

  if (/^\.dark(?=[\s>+~.#:\[]|$)/.test(trimmed)) {
    return trimmed.replace(/^\.dark(?=[\s>+~.#:\[]|$)/, `.dark ${COPILOT_SCOPE_SELECTOR}`);
  }

  return `${COPILOT_SCOPE_SELECTOR} ${trimmed}`;
};

const scopeCopilotSelectors = (selectorText: string) =>
  splitSelectors(selectorText).map(scopeCopilotSelector).join(",");

const finalizeCopilotCss = (css: string) => {
  const rootSelector = `(^|[}\\s{])(:root|:host)(?=[\\s>+~.#:\\[]*\\{)`;
  const htmlBodySelector = `(^|[}\\s{])(html|body)(?=[\\s>+~.#:\\[]*\\{)`;
  const darkSelector =
    `(^|[}\\s{])\\.dark(?!\\s*:where\\(\\[data-copilot-scope\\])(?=[\\s>+~.#:\\[]*\\{)`;

  return css
    .replace(new RegExp(rootSelector, "g"), `$1${COPILOT_SCOPE_SELECTOR}`)
    .replace(new RegExp(htmlBodySelector, "g"), `$1${COPILOT_SCOPE_SELECTOR}`)
    .replace(new RegExp(darkSelector, "g"), `$1.dark ${COPILOT_SCOPE_SELECTOR}`);
};

const scopeCopilotCss = (css: string) => {
  let i = 0;
  const length = css.length;
  const output: string[] = [];

  const consumeComment = () => {
    const end = css.indexOf("*/", i + 2);
    const endIndex = end === -1 ? length : end + 2;
    output.push(css.slice(i, endIndex));
    i = endIndex;
  };

  const consumeString = (quote: string) => {
    output.push(quote);
    i += 1;
    while (i < length) {
      const char = css[i];
      output.push(char);
      if (char === "\\") {
        i += 1;
        if (i < length) {
          output.push(css[i]);
          i += 1;
        }
        continue;
      }
      if (char === quote) {
        i += 1;
        return;
      }
      i += 1;
    }
  };

  const skipString = (start: number) => {
    const quote = css[start];
    let index = start + 1;
    while (index < length) {
      const char = css[index];
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === quote) {
        return index + 1;
      }
      index += 1;
    }
    return index;
  };

  const skipComment = (start: number) => {
    const end = css.indexOf("*/", start + 2);
    return end === -1 ? length : end + 2;
  };

  const consumeRawBlock = () => {
    let depth = 1;
    while (i < length && depth > 0) {
      const char = css[i];
      if (char === "/" && css[i + 1] === "*") {
        consumeComment();
        continue;
      }
      if (char === "\"" || char === "'") {
        consumeString(char);
        continue;
      }
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
      }
      output.push(char);
      i += 1;
    }
  };

  const findNextBlockStart = () => {
    let index = i;
    while (index < length) {
      const char = css[index];
      if (char === "\"" || char === "'") {
        index = skipString(index);
        continue;
      }
      if (char === "/" && css[index + 1] === "*") {
        index = skipComment(index);
        continue;
      }
      if (char === "{") {
        return index;
      }
      index += 1;
    }
    return index;
  };

  const processRules = () => {
    while (i < length) {
      const char = css[i];
      if (/\s/.test(char)) {
        output.push(char);
        i += 1;
        continue;
      }
      if (char === "/" && css[i + 1] === "*") {
        consumeComment();
        continue;
      }
      if (char === "\"" || char === "'") {
        consumeString(char);
        continue;
      }
      if (char === "}") {
        output.push(char);
        i += 1;
        return;
      }
      if (char === "@") {
        processAtRule();
        continue;
      }

      const selectorStart = i;
      const selectorEnd = findNextBlockStart();
      const selectorText = css.slice(selectorStart, selectorEnd);
      const scopedSelectors = scopeCopilotSelectors(selectorText);
      output.push(scopedSelectors || selectorText);
      output.push("{");
      i = Math.min(selectorEnd + 1, length);
      consumeRawBlock();
    }
  };

  const processAtRule = () => {
    const atStart = i;
    i += 1;
    const nameStart = i;
    while (i < length && /[a-zA-Z0-9_-]/.test(css[i])) {
      i += 1;
    }
    const name = css.slice(nameStart, i);

    while (i < length) {
      const char = css[i];
      if (char === "\"" || char === "'") {
        i = skipString(i);
        continue;
      }
      if (char === "/" && css[i + 1] === "*") {
        i = skipComment(i);
        continue;
      }
      if (char === ";") {
        output.push(css.slice(atStart, i + 1));
        i += 1;
        return;
      }
      if (char === "{") {
        output.push(css.slice(atStart, i + 1));
        i += 1;
        const isRawAtRule =
          name === "property" || name === "font-face" || name.endsWith("keyframes");
        if (isRawAtRule) {
          consumeRawBlock();
        } else {
          processRules();
        }
        return;
      }
      i += 1;
    }
  };

  processRules();
  return finalizeCopilotCss(output.join(""));
};

const toolCallRenderers = [
  defineToolCallRenderer({
    name: "*",
    render: ({ name, status, args, result }) => {
      const argsPreview = formatToolPayload(args);
      const resultPreview = typeof result === "string" ? truncateText(result) : null;
      return (
        <div className="my-2 rounded-lg border border-border/70 bg-card/80 px-3 py-2 text-xs text-foreground">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">{name}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {formatActivityType(String(status))}
            </span>
          </div>
          {argsPreview ? (
            <div className="mt-1 text-[11px] text-muted-foreground">args: {argsPreview}</div>
          ) : null}
          {resultPreview ? (
            <div className="mt-1 text-[11px] text-muted-foreground">result: {resultPreview}</div>
          ) : null}
        </div>
      );
    },
  }),
];

const activityRenderers = [
  {
    activityType: "*",
    content: ACTIVITY_CONTENT_SCHEMA,
    render: ({ activityType, content }: { activityType: string; content: Record<string, unknown> }) => {
      const summary = buildActivitySummary(content);
      const meta = ACTIVITY_META_KEYS.flatMap((key) => {
        const value = content[key];
        if (typeof value === "string" || typeof value === "number") {
          return [{ key, value: String(value) }];
        }
        return [];
      });

      return (
        <div className="my-2 rounded-lg border border-dashed border-border/70 bg-accent/40 px-3 py-2 text-xs text-foreground">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {formatActivityType(activityType)}
            </span>
          </div>
          {summary ? <div className="mt-1 text-sm text-foreground">{summary}</div> : null}
          {meta.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
              {meta.map((item) => (
                <span key={`${item.key}-${item.value}`} className="rounded-full bg-background/80 px-2 py-0.5">
                  {formatActivityKey(item.key)}: {item.value}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      );
    },
  },
];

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
    if (document.getElementById(COPILOT_STYLES_ID)) return;

    const patchColorVar = (css: string, token: string) =>
      css.replace(
        new RegExp(`(?<!hsl\\()var\\(--${token}\\)`, "g"),
        `hsl(var(--${token}))`
      );

    // CopilotKit's bundled Tailwind expects CSS variables like `--background` to be
    // full colors (e.g. `hsl(...)`). Our design system stores HSL channels
    // (e.g. `0 0% 100%`), so we patch the injected CSS to wrap color vars in `hsl()`.
    const patchedCss = [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "primary",
      "primary-foreground",
      "secondary",
      "secondary-foreground",
      "muted",
      "muted-foreground",
      "accent",
      "accent-foreground",
      "destructive",
      "destructive-foreground",
      "border",
      "input",
      "ring",
    ].reduce((acc, token) => patchColorVar(acc, token), copilotStyles);

    let scopedCss = patchedCss;
    try {
      scopedCss = scopeCopilotCss(patchedCss);
    } catch (error) {
      console.warn("[CopilotKit] Failed to scope styles, using global styles.", error);
    }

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
