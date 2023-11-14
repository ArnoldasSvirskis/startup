import { useState } from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FIELD_CATEGORIES } from "@/config/pivot-fields";

interface PivotFieldSelectorProps {
  selectedFields: string[];
  onFieldsChange: (fields: string[]) => void;
}

export function PivotFieldSelector({ selectedFields, onFieldsChange }: PivotFieldSelectorProps) {
  const [open, setOpen] = useState(false);

  const toggleField = (fieldId: string) => {
    if (selectedFields.includes(fieldId)) {
      // Don't allow removing the 'building' field - it's required
      if (fieldId === 'building') return;
      onFieldsChange(selectedFields.filter(id => id !== fieldId));
    } else {
      onFieldsChange([...selectedFields, fieldId]);
    }
  };

  const selectedCount = selectedFields.length;

  return (
    <TooltipProvider>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2">
            <span>Columns</span>
            <span className="text-xs text-muted-foreground">({selectedCount})</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          className="w-80 max-h-96 overflow-y-auto bg-background z-50" 
          align="end"
        >
          <DropdownMenuLabel className="flex items-center justify-between">
            <span>Select Columns</span>
            {selectedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs"
                onClick={() => onFieldsChange(['building'])} // Keep building always
              >
                Reset
              </Button>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {Object.entries(FIELD_CATEGORIES).map(([categoryId, category]) => (
            <div key={categoryId}>
              <DropdownMenuLabel className="text-xs text-muted-foreground uppercase">
                {category.label}
              </DropdownMenuLabel>
              {category.fields.map((field) => {
                const isSelected = selectedFields.includes(field.id);
                const isRequired = field.id === 'building';
                
                return (
                  <DropdownMenuCheckboxItem
                    key={field.id}
                    checked={isSelected}
                    onCheckedChange={() => toggleField(field.id)}
                    disabled={isRequired}
                    className="flex items-center gap-2"
                  >
                    <div className="flex-1 flex items-center gap-2">
                      <span>{field.label}</span>
                      {field.description && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent side="left">
                            <p className="text-xs max-w-xs">{field.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                    {isRequired && (
                      <span className="text-xs text-muted-foreground">Required</span>
                    )}
                  </DropdownMenuCheckboxItem>
                );
              })}
              <DropdownMenuSeparator />
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  );
}
