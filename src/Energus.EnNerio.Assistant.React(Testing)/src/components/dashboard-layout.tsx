import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";
import { BreadcrumbNav } from "./breadcrumb-nav";
import { Menu } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation();
  const isChatRoute = location.pathname === "/chat";

  return (
    <SidebarProvider>
      <div
        className={`flex w-full bg-background ${
          isChatRoute ? "h-[100dvh] overflow-hidden" : "min-h-screen"
        }`}
      >
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Header */}
          <header id="app-sticky-header" className="sticky top-0 z-50 border-b bg-card flex items-center justify-between px-6 py-3 flex-shrink-0">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <SidebarTrigger className="hover:bg-muted p-2 rounded-lg">
                <Menu size={20} />
              </SidebarTrigger>
              <BreadcrumbNav />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground font-inter">
                Welcome back!
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main
            className={`flex-1 min-h-0 p-3 sm:p-4 md:p-6 bg-background overflow-x-hidden ${
              isChatRoute ? "overflow-hidden" : "overflow-y-auto"
            }`}
          >
            <div className="max-w-full h-full min-h-0">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
