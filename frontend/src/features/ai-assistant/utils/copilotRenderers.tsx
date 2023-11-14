import { defineToolCallRenderer } from "@copilotkitnext/react";
import { z } from "zod";

const ACTIVITY_CONTENT_SCHEMA = z.record(z.any());
const ACTIVITY_META_KEYS = ["runId", "threadId", "stepName", "toolCallName", "code", "status"] as const;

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

export const toolCallRenderers = [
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

export const activityRenderers = [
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
