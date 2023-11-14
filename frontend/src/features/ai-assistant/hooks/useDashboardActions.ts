import { useAgentContext, useFrontendTool } from "@copilotkitnext/react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";

interface DashboardFilters {
  selectedYear?: number;
  selectedMonth?: number;
  selectedBuildings?: string[];
  energyCategory?: 'electricity' | 'heating' | 'all';
}

interface UseDashboardActionsProps {
  currentFilters: DashboardFilters;
  onFiltersChange: (filters: Partial<DashboardFilters>) => void;
  availableBuildings?: string[];
  availableYears?: number[];
}

/**
 * Hook to register frontend actions that allow the AI agent
 * to control dashboard filters and navigation.
 * 
 * Usage:
 * ```tsx
 * useDashboardActions({
 *   currentFilters: { selectedYear: 2024, selectedMonth: 11 },
 *   onFiltersChange: (filters) => setFilters(prev => ({ ...prev, ...filters })),
 *   availableBuildings: ['Building A', 'Building B'],
 *   availableYears: [2023, 2024]
 * });
 * ```
 */
export function useDashboardActions({
  currentFilters,
  onFiltersChange,
  availableBuildings = [],
  availableYears = [],
}: UseDashboardActionsProps) {
  const navigate = useNavigate();

  // Make current filter state readable by the agent
  useAgentContext({
    description: "Current dashboard filter settings",
    value: JSON.stringify(currentFilters),
  });

  useAgentContext({
    description: "List of available buildings that can be selected",
    value: JSON.stringify(availableBuildings),
  });

  useAgentContext({
    description: "List of available years for data selection",
    value: JSON.stringify(availableYears),
  });

  // Action: Set the year filter
  useFrontendTool(
    {
      name: "setYear",
      description: "Set the selected year for data analysis",
      parameters: z.object({
        year: z.number(),
      }),
      handler: async ({ year }) => {
        onFiltersChange({ selectedYear: year });
        return `Year filter set to ${year}`;
      },
    },
    [onFiltersChange],
  );

  // Action: Set the month filter
  useFrontendTool(
    {
      name: "setMonth",
      description: "Set the selected month for data analysis (1-12)",
      parameters: z.object({
        month: z.number(),
      }),
      handler: async ({ month }) => {
        onFiltersChange({ selectedMonth: month - 1 }); // Convert to 0-indexed
        return `Month filter set to ${month}`;
      },
    },
    [onFiltersChange],
  );

  // Action: Set energy category
  useFrontendTool(
    {
      name: "setEnergyCategory",
      description: "Set the energy category to display (electricity, heating, or all)",
      parameters: z.object({
        category: z.string(),
      }),
      handler: async ({ category }) => {
        const validCategory = category as 'electricity' | 'heating' | 'all';
        onFiltersChange({ energyCategory: validCategory });
        return `Energy category set to ${category}`;
      },
    },
    [onFiltersChange],
  );

  // Action: Select buildings
  useFrontendTool(
    {
      name: "selectBuildings",
      description: "Select specific buildings to analyze",
      parameters: z.object({
        buildings: z.array(z.string()),
      }),
      handler: async ({ buildings }) => {
        onFiltersChange({ selectedBuildings: buildings });
        return `Selected ${buildings.length} building(s): ${buildings.join(', ')}`;
      },
    },
    [onFiltersChange],
  );

  // Action: Navigate to different pages
  useFrontendTool(
    {
      name: "navigateTo",
      description: "Navigate to a different page in the dashboard",
      parameters: z.object({
        page: z.string(),
      }),
      handler: async ({ page }) => {
        const routes: Record<string, string> = {
          dashboard: '/',
          heatmap: '/heatmap',
          'building-analysis': '/building-analysis',
          comparisons: '/comparisons',
          map: '/map',
          anomalies: '/anomalies',
          clusterization: '/clusterization',
          settings: '/settings',
          chat: '/chat',
        };

        const route = routes[page.toLowerCase()];
        if (route) {
          navigate(route);
          return `Navigated to ${page}`;
        }
        return `Unknown page: ${page}`;
      },
    },
    [navigate],
  );

  // Action: Clear all filters
  useFrontendTool(
    {
      name: "clearFilters",
      description: "Clear all filters and reset to default view",
      handler: async () => {
        onFiltersChange({
          selectedYear: undefined,
          selectedMonth: undefined,
          selectedBuildings: undefined,
          energyCategory: undefined,
        });
        return "All filters cleared";
      },
    },
    [onFiltersChange],
  );
}
