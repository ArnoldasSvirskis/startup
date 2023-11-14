import { ReactNode } from "react";
import { AGUI_RUNTIME_URL } from "../config/copilot-config";
import { CopilotSessionCard } from "./CopilotSessionCard";
import { useCopilotSession } from "../hooks/useCopilotSession";

export function CopilotSessionGate({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useCopilotSession();

  if (!AGUI_RUNTIME_URL) {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background p-4">
        <CopilotSessionCard />
      </div>
    );
  }

  return <>{children}</>;
}
