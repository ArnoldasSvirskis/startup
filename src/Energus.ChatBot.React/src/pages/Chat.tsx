import { FullPageChat } from "@/features/ai-agent";

/**
 * Dedicated AI Chat page.
 * Immersive, edge-to-edge chat experience.
 */
export default function ChatPage() {
  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <FullPageChat />
    </div>
  );
}
