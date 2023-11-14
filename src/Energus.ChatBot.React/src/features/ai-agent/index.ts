// AI Agent feature module
// Provides CopilotKit integration with AG-UI backend

// Components
export { CopilotKitProvider } from './components/CopilotKitProvider';
export { FloatingChat } from './components/FloatingChat';
export { DraggableChat } from './components/DraggableChat';
export { FullPageChat } from './components/FullPageChat';
export { CopilotSessionGate } from './components/CopilotSessionGate';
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
