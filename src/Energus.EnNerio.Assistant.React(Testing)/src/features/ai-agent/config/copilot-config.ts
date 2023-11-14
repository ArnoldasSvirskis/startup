/**
 * CopilotKit / AG-UI Configuration
 * 
 * This configuration controls how CopilotKit connects to your AG-UI backend agent.
 * The runtimeUrl should point to your AG-UI endpoint.
 */

// AG-UI endpoint URL - use full URL in production, proxy path in development
const AGENT_BASE = import.meta.env.DEV 
  ? "http://192.168.0.48:32031/api/assistant" 
  : "https://unlearnt-chace-deposable.ngrok-free.dev";
export const AGUI_RUNTIME_URL = import.meta.env.VITE_AGUI_RUNTIME_URL || `${AGENT_BASE}/orchestration-agent`;

// Agent name (if using named agents)
export const AGENT_NAME = import.meta.env.VITE_AGENT_NAME || "default";

// Default chat labels
export const CHAT_LABELS = {
  title: "Energy Assistant",
  initial: "How can I help you analyze your building energy data?",
  placeholder: "Ask about energy consumption, buildings, or get help with filters...",
} as const;

// System instructions for the agent (if not handled server-side)
export const SYSTEM_INSTRUCTIONS = `You are an AI assistant for an energy analytics dashboard. 
You can help users:
- Analyze building energy consumption data
- Navigate between different views and dashboards  
- Set filters for buildings, dates, and energy categories
- Explain trends and anomalies in the data
- Generate insights and recommendations

Be concise and helpful. When the user asks to change filters or navigate, use the available tools.`;
