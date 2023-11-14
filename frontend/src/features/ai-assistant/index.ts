// AI Agent feature module
// Provides CopilotKit integration with AG-UI backend

// Components
export { AssistantPanel } from './components/AssistantPanel';
export { AssistantChatPanel } from './components/AssistantChatPanel';
export { CopilotKitProvider } from './components/CopilotKitProvider';
export { CopilotSessionGate } from './components/CopilotSessionGate';
export { CopilotSessionCard } from './components/CopilotSessionCard';
export { CopilotChatSync } from './components/CopilotChatSync';

// Hooks
export { useDashboardActions } from './hooks/useDashboardActions';
export { useAgentReadableData } from './hooks/useAgentReadableData';

// Config
export { 
  AGUI_RUNTIME_URL, 
  AGENT_NAME, 
  CHAT_LABELS, 
  SYSTEM_INSTRUCTIONS 
} from './config/copilot-config';
