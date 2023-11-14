import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { HEIGHTS, BORDERS } from '@/design-system/tokens';

interface YearSelectorProps {
  selectedYears: string[];
  onYearsChange: (years: string[]) => void;
  availableYears: string[];
}

export function YearSelector({ selectedYears, onYearsChange, availableYears }: YearSelectorProps) {
  const [open, setOpen] = useState(false);

  const toggleYear = (year: string) => {
    if (selectedYears.includes(year)) {
      onYearsChange(selectedYears.filter(y => y !== year));
    } else {
      onYearsChange([...selectedYears, year]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-[200px] justify-between',
            HEIGHTS.button.default,
            selectedYears.length > 0 && BORDERS.selected
          )}
        >
          {selectedYears.length === 0
            ? "Select years..."
            : `${selectedYears.length} year(s) selected`}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder="Search year..." />
          <CommandList>
            <CommandEmpty>No year found.</CommandEmpty>
            <CommandGroup>
              {availableYears.map((year) => (
                <CommandItem
                  key={year}
                  value={year}
                  onSelect={() => toggleYear(year)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedYears.includes(year) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {year}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}