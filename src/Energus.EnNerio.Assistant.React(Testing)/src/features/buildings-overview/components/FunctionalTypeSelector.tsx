import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Zap, Thermometer, Cloud, Gauge, ChevronDown, X } from 'lucide-react';
import { FUNCTIONAL_TYPE_CONFIG } from '@/types/functional-types-api';
import { HEIGHTS, BORDERS, SPACING } from '@/design-system/tokens';
import { cn } from '@/lib/utils';

interface SelectedFunctionalType {
  code: string;
  label: string;
  aggregation: string;
  system: string;
  unit: string;
}

interface FunctionalTypeSelectorProps {
  selectedTypes: SelectedFunctionalType[];
  onToggle: (type: SelectedFunctionalType) => void;
  availableCodes?: string[];
}

export function FunctionalTypeSelector({
  selectedTypes,
  onToggle,
  availableCodes,
}: FunctionalTypeSelectorProps) {
  const isTypeSelected = (code: string) =>
    selectedTypes.some((t) => t.code === code);

  const isAvailable = (code: string) =>
    !availableCodes || availableCodes.includes(code);

  const handleEnergySelect = (option: { label: string; code: string; aggregation: string; system: string; unit: string }) => {
    onToggle({
      code: option.code,
      label: option.label,
      aggregation: option.aggregation,
      system: option.system,
      unit: option.unit,
    });
  };

  const handleMicroclimateSelect = (option: { label: string; code: string; aggregation: string; system: string; unit: string }) => {
    onToggle({
      code: option.code,
      label: option.label,
      aggregation: option.aggregation,
      system: option.system,
      unit: option.unit,
    });
  };

  const handleOutdoorSelect = (option: { label: string; code: string; aggregation: string; system: string; unit: string }) => {
    onToggle({
      code: option.code,
      label: option.label,
      aggregation: option.aggregation,
      system: option.system,
      unit: option.unit,
    });
  };

  const handleDegreeDaysSelect = (option: { label: string; code: string; aggregation: string; system: string; unit: string }) => {
    onToggle({
      code: option.code,
      label: option.label,
      aggregation: option.aggregation,
      system: option.system,
      unit: option.unit,
    });
  };

  const energySelected = FUNCTIONAL_TYPE_CONFIG.energy.options.filter(opt =>
    isTypeSelected(opt.code)
  );

  const microclimateSelected = FUNCTIONAL_TYPE_CONFIG.microclimate.options.filter(opt =>
    isTypeSelected(opt.code)
  );

  const outdoorSelected = FUNCTIONAL_TYPE_CONFIG.outdoor.options.filter(opt =>
    isTypeSelected(opt.code)
  );

  const degreeDaysSelected = FUNCTIONAL_TYPE_CONFIG.degreeDays.options.filter(opt =>
    isTypeSelected(opt.code)
  );

  const buttonBaseClass = cn(
    HEIGHTS.button.default,
    'px-3',
    SPACING.inline
  );

  return (
    <>
      <div className={`flex flex-wrap ${SPACING.inline}`}>
        {/* Energy Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn(buttonBaseClass, energySelected.length > 0 && BORDERS.selected)}
            >
              <Zap size={16} />
              <span className="text-sm">
                {FUNCTIONAL_TYPE_CONFIG.energy.label}
              </span>
              {energySelected.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {energySelected.length}
                </Badge>
              )}
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {FUNCTIONAL_TYPE_CONFIG.energy.options.map((option) => {
              const selected = isTypeSelected(option.code);
              const available = isAvailable(option.code);
              return (
                <DropdownMenuItem
                  key={option.code}
                  onClick={() => handleEnergySelect(option)}
                  disabled={!available}
                  className={SPACING.inline}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {selected && <X size={14} className="text-muted-foreground" />}
                  </div>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Microclimate Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn(buttonBaseClass, microclimateSelected.length > 0 && BORDERS.selected)}
            >
              <Thermometer size={16} />
              <span className="text-sm">
                {FUNCTIONAL_TYPE_CONFIG.microclimate.label}
              </span>
              {microclimateSelected.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {microclimateSelected.length}
                </Badge>
              )}
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {FUNCTIONAL_TYPE_CONFIG.microclimate.options.map((option) => {
              const selected = isTypeSelected(option.code);
              const available = isAvailable(option.code);
              return (
                <DropdownMenuItem
                  key={option.code}
                  onClick={() => handleMicroclimateSelect(option)}
                  disabled={!available}
                  className={SPACING.inline}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {selected && <X size={14} className="text-muted-foreground" />}
                  </div>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Outdoor Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn(buttonBaseClass, outdoorSelected.length > 0 && BORDERS.selected)}
            >
              <Cloud size={16} />
              <span className="text-sm">
                {FUNCTIONAL_TYPE_CONFIG.outdoor.label}
              </span>
              {outdoorSelected.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {outdoorSelected.length}
                </Badge>
              )}
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {FUNCTIONAL_TYPE_CONFIG.outdoor.options.map((option) => {
              const selected = isTypeSelected(option.code);
              const available = isAvailable(option.code);
              return (
                <DropdownMenuItem
                  key={option.code}
                  onClick={() => handleOutdoorSelect(option)}
                  disabled={!available}
                  className={SPACING.inline}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {selected && <X size={14} className="text-muted-foreground" />}
                  </div>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Degree Days Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn(buttonBaseClass, degreeDaysSelected.length > 0 && BORDERS.selected)}
            >
              <Gauge size={16} />
              <span className="text-sm">
                {FUNCTIONAL_TYPE_CONFIG.degreeDays.label}
              </span>
              {degreeDaysSelected.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {degreeDaysSelected.length}
                </Badge>
              )}
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {FUNCTIONAL_TYPE_CONFIG.degreeDays.options.map((option) => {
              const selected = isTypeSelected(option.code);
              const available = isAvailable(option.code);
              return (
                <DropdownMenuItem
                  key={option.code}
                  onClick={() => handleDegreeDaysSelect(option)}
                  disabled={!available}
                  className={SPACING.inline}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {selected && <X size={14} className="text-muted-foreground" />}
                  </div>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}