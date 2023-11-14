import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  Map,
  AlertTriangle,
  Building2,
  Settings,
  Menu,
  X,
  GitCompare,
  MapPin,
  MessageSquare,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: BarChart3,
  },
  {
    title: "Buildings Overview",
    url: "/heatmap",
    icon: Map,
  },
  {
    title: "Building Analysis",
    url: "/building-analysis",
    icon: Building2,
  },
  {
    title: "Comparisons",
    url: "/comparisons",
    icon: GitCompare,
  },
  {
    title: "Map",
    url: "/map",
    icon: MapPin,
  },
  {
    title: "Anomalies",
    url: "/anomalies", 
    icon: AlertTriangle,
  },
  {
    title: "Building Clusterization",
    url: "/clusterization",
    icon: Building2,
  },
  {
    title: "AI Chat",
    url: "/chat",
    icon: MessageSquare,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function DashboardSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <Sidebar
      collapsible="offcanvas"
      className="bg-dashboard-sidebar border-r z-40"
    >
      <SidebarContent className="bg-dashboard-sidebar text-dashboard-sidebar-foreground">
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-dashboard-primary rounded-lg flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h2 className="font-poppins font-semibold text-lg text-white">Analytics</h2>
                <p className="text-xs text-white/60 font-inter">Dashboard</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup className="px-3 py-4">
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 font-inter font-medium",
                        isActive(item.url)
                          ? "bg-dashboard-primary text-white shadow-sm"
                          : "text-white/70 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <item.icon size={20} />
                      {!isCollapsed && (
                        <span className="text-sm">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Footer */}
        {!isCollapsed && (
          <div className="mt-auto p-6 border-t border-white/10">
            <div className="text-xs text-white/50 font-inter">
              v1.0.0 • Analytics Platform
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}