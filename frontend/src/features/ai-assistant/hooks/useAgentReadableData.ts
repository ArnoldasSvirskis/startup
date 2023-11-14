import { useAgentContext } from "@copilotkitnext/react";

interface BuildingData {
  name: string;
  consumption: number;
  area?: number;
  consumptionPerM2?: number;
  yoyChange?: number;
}

interface UseAgentReadableDataProps {
  buildings?: BuildingData[];
  portfolioSummary?: {
    totalConsumption: number;
    averagePerM2: number;
    yoyChange: number;
  };
  currentPage?: string;
}

/**
 * Hook to make dashboard data readable by the AI agent.
 * 
 * This allows the agent to access current data context
 * when answering questions about buildings, consumption, etc.
 * 
 * Usage:
 * ```tsx
 * useAgentReadableData({
 *   buildings: buildingsList,
 *   portfolioSummary: { totalConsumption: 1000, averagePerM2: 50, yoyChange: -5 },
 *   currentPage: 'dashboard'
 * });
 * ```
 */
export function useAgentReadableData({
  buildings,
  portfolioSummary,
  currentPage,
}: UseAgentReadableDataProps) {
  // Make building data readable
  useAgentContext({
    description: "Current list of buildings with their energy consumption data",
    value: buildings ? JSON.stringify(buildings) : "",
  });

  // Make portfolio summary readable
  useAgentContext({
    description: "Portfolio-level energy consumption summary including total, average per m2, and year-over-year change",
    value: portfolioSummary ? JSON.stringify(portfolioSummary) : "",
  });

  // Make current page context readable
  useAgentContext({
    description: "The current page the user is viewing",
    value: currentPage ?? "",
  });
}
