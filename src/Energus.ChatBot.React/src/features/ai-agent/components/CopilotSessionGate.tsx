import { ReactNode } from "react";
import { AGUI_RUNTIME_URL } from "../config/copilot-config";
import { CopilotLoginCard } from "./CopilotLoginCard";
import { useCopilotSession } from "../hooks/useCopilotSession";

export function CopilotSessionGate({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useCopilotSession();

  if (!AGUI_RUNTIME_URL) {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background px-4 py-8">
        <CopilotLoginCard />
      </div>
    );
  }

  return <>{children}</>;
}
