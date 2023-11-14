import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, LayoutTemplate, RotateCcw } from "lucide-react";

interface TemplateConfig {
  id: string;
  name: string;
  selectedFields: string[];
}

interface PivotConfigSelectorProps {
  templates: Record<string, TemplateConfig>;
  currentTemplateId: string | null;
  onTemplateSelect: (templateId: string) => void;
  onTemplateReset: (templateId: string) => void;
}

export function PivotConfigSelector({ 
  templates, 
  currentTemplateId, 
  onTemplateSelect,
  onTemplateReset 
}: PivotConfigSelectorProps) {
  const currentTemplateName = currentTemplateId 
    ? templates[currentTemplateId]?.name 
    : 'Templates';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <LayoutTemplate className="h-4 w-4" />
          <span>{currentTemplateName}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-background z-50">
        <DropdownMenuLabel>Quick Templates</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {Object.values(templates).map((template) => (
          <div key={template.id} className="flex items-center">
            <DropdownMenuItem
              className="flex-1"
              onClick={() => onTemplateSelect(template.id)}
            >
              <span className={currentTemplateId === template.id ? 'font-semibold' : ''}>
                {template.name}
              </span>
            </DropdownMenuItem>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 mr-1"
              onClick={(e) => {
                e.stopPropagation();
                onTemplateReset(template.id);
              }}
              title="Reset to default"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
