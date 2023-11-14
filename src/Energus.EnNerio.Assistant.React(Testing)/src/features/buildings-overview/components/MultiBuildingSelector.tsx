import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Building2, ChevronDown, Check, X, Search } from 'lucide-react';
import { useState } from 'react';
import { HEIGHTS, BORDERS, SPACING } from '@/design-system/tokens';
import { cn } from '@/lib/utils';

interface MultiBuildingSelectorProps {
  buildings: string[];
  selectedBuildings: string[];
  onSelect: (buildings: string[]) => void;
  maxSelection?: number;
}

export function MultiBuildingSelector({
  buildings,
  selectedBuildings,
  onSelect,
  maxSelection = 2,
}: MultiBuildingSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggleBuilding = (building: string) => {
    const isSelected = selectedBuildings.includes(building);
    
    if (isSelected) {
      // Remove building
      onSelect(selectedBuildings.filter(b => b !== building));
    } else {
      // Add building if under max
      if (selectedBuildings.length < maxSelection) {
        onSelect([...selectedBuildings, building]);
      }
    }
  };

  const handleRemoveBuilding = (building: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(selectedBuildings.filter(b => b !== building));
  };

  // Filter buildings based on search query
  const filteredBuildings = buildings.filter(building =>
    building.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`flex items-center ${SPACING.inline} flex-wrap`}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'w-[400px] justify-between py-1 px-3',
              HEIGHTS.button.default,
              selectedBuildings.length > 0 && BORDERS.selected
            )}
          >
            <div className={`flex items-center ${SPACING.inline}`}>
              <Building2 size={16} className="shrink-0" />
              {selectedBuildings.length === 0 ? (
                <span className="text-muted-foreground text-sm">Select buildings...</span>
              ) : (
                <span className="text-sm font-medium">
                  {selectedBuildings.length} {selectedBuildings.length === 1 ? 'building' : 'buildings'}
                </span>
              )}
            </div>
            <ChevronDown size={16} className="shrink-0 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[400px] max-h-[400px] bg-popover z-50">
          <div className="p-2 border-b border-border sticky top-0 bg-popover">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search buildings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn('pl-8', HEIGHTS.button.default)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div className="max-h-[300px] overflow-y-auto">
            {filteredBuildings.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                No buildings found
              </div>
            ) : (
              filteredBuildings.map((building) => {
                const isSelected = selectedBuildings.includes(building);
                const isDisabled = !isSelected && selectedBuildings.length >= maxSelection;
                
                return (
                  <DropdownMenuItem
                    key={building}
                    onClick={() => handleToggleBuilding(building)}
                    disabled={isDisabled}
                    className={SPACING.inline}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={isDisabled ? 'text-muted-foreground' : ''}>
                        {building}
                      </span>
                      {isSelected && <Check size={16} className="text-primary" />}
                    </div>
                  </DropdownMenuItem>
                );
              })
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      
      {/* Selected Buildings Chips */}
      {selectedBuildings.map((building) => (
        <Badge
          key={building}
          variant="secondary"
          className={cn('gap-1.5 pr-1 pl-2.5 py-1 flex items-center', HEIGHTS.button.sm)}
        >
          <span className="text-xs font-medium">{building}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveBuilding(building, e);
            }}
            className="hover:bg-secondary-foreground/20 rounded-sm cursor-pointer inline-flex p-0.5 transition-colors"
            aria-label={`Remove ${building}`}
          >
            <X size={14} />
          </button>
        </Badge>
      ))}
    </div>
  );
}