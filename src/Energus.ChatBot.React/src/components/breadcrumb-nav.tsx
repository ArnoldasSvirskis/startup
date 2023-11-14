import { useLocation } from "react-router-dom";
import { ChevronRight, Home, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionNavigation, sections } from "@/features/buildings-overview/components/SectionNavigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

interface BreadcrumbItem {
  title: string;
  path: string;
}

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/heatmap": "Buildings Overview",
  "/anomalies": "Anomalies",
  "/clusterization": "Building Clusterization", 
  "/settings": "Settings",
};

export function BreadcrumbNav() {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<string>('summary');
  
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [];
    
    // Always start with Dashboard for root
    if (location.pathname === "/") {
      return [{ title: "Dashboard", path: "/" }];
    }
    
    // Build breadcrumb path
    let currentPath = "";
    for (const segment of pathSegments) {
      currentPath += `/${segment}`;
      const title = routeTitles[currentPath] || segment;
      breadcrumbs.push({ title, path: currentPath });
    }
    
    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();
  const showSectionNav = location.pathname.startsWith("/heatmap");

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const header = document.getElementById('app-sticky-header');
      const offset = header ? header.offsetHeight : 80;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      });
    }
  };

  const currentSectionLabel = sections.find(s => s.id === activeSection)?.label || 'Summary';

  return (
    <div className="flex items-center gap-6">
      <nav className="flex items-center space-x-2 text-sm font-inter" aria-label="Breadcrumb">
        <Home size={16} className="text-muted-foreground" />
        {breadcrumbs.map((item, index) => (
          <div key={item.path} className="flex items-center space-x-2">
            <ChevronRight size={14} className="text-muted-foreground" />
            <span
              className={cn(
                "font-medium",
                index === breadcrumbs.length - 1 && !showSectionNav
                  ? "text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground cursor-pointer"
              )}
            >
              {item.title}
            </span>
          </div>
        ))}
        
        {showSectionNav && (
          <>
            <ChevronRight size={14} className="text-muted-foreground" />
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 font-medium text-foreground font-semibold hover:text-foreground/80 transition-colors">
                {currentSectionLabel}
                <ChevronDown size={14} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {sections.map((section) => (
                  <DropdownMenuItem
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      "cursor-pointer",
                      activeSection === section.id && "bg-accent"
                    )}
                  >
                    {section.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </nav>

      {showSectionNav && (
        <div className="hidden">
          <SectionNavigation onActiveSectionChange={setActiveSection} />
        </div>
      )}
    </div>
  );
}