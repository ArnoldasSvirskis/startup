import { useState } from 'react';
import { Check, ChevronsUpDown, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { HEIGHTS, BORDERS, SPACING, TYPOGRAPHY } from '@/design-system/tokens';

interface BuildingSelectorProps {
  buildings: string[];
  selectedBuilding: string;
  onSelect: (building: string) => void;
}

export function BuildingSelector({
  buildings,
  selectedBuilding,
  onSelect,
}: BuildingSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={SPACING.compact}>
      <label className={TYPOGRAPHY.label}>
        Select Building
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              'w-full justify-between',
              HEIGHTS.button.default,
              selectedBuilding && BORDERS.selected
            )}
          >
            {selectedBuilding ? (
              <span className={`flex items-center ${SPACING.inline}`}>
                <Building2 size={16} />
                {selectedBuilding}
              </span>
            ) : (
              "Select building..."
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Search building..." />
            <CommandList>
              <CommandEmpty>No building found.</CommandEmpty>
              <CommandGroup>
                {buildings.map((building) => (
                  <CommandItem
                    key={building}
                    value={building}
                    onSelect={() => {
                      onSelect(building);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedBuilding === building
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {building}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}