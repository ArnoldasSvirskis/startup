import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/dashboard-layout";
import Dashboard from "./pages/Dashboard";
import { BuildingsOverviewPage, BuildingAnalysisPage } from "./features/buildings-overview";
import { ComparisonsPage } from "./features/comparisons";
import { BuildingMapPage } from "./features/building-map";
import Anomalies from "./pages/Anomalies";
import BuildingClusterization from "./pages/BuildingClusterization";
import Settings from "./pages/Settings";
import ChatPage from "./pages/Chat";
import ChatV2 from "./pages/ChatV2";
import NotFound from "./pages/NotFound";
import { CopilotKitProvider, CopilotSessionGate, DraggableChat } from "./features/ai-agent";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CopilotKitProvider>
        <Toaster />
        <Sonner />
        <CopilotSessionGate>
          <BrowserRouter>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/heatmap" element={<BuildingsOverviewPage />} />
                <Route path="/building-analysis" element={<BuildingAnalysisPage />} />
                <Route path="/comparisons" element={<ComparisonsPage />} />
                <Route path="/map" element={<BuildingMapPage />} />
                <Route path="/anomalies" element={<Anomalies />} />
                <Route path="/clusterization" element={<BuildingClusterization />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/chat-v2" element={<ChatV2 />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </DashboardLayout>
            {/* Side chat available on all pages */}
            <DraggableChat />
          </BrowserRouter>
        </CopilotSessionGate>
      </CopilotKitProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
