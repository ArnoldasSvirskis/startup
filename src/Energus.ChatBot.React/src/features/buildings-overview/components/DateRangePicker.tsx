import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subDays, subWeeks, subMonths, subYears, setHours, setMinutes } from 'date-fns';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { HEIGHTS, BORDERS, SPACING } from '@/design-system/tokens';

interface DateRangePickerProps {
  dateRange: { from: Date; to: Date };
  onSelect: (range: { from: Date; to: Date }) => void;
}

type QuickSelectKey = 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'previousMonth' | 'thisYear' | 'previousYear';

interface QuickSelectPreset {
  label: string;
  getValue: () => { from: Date; to: Date };
}

const QUICK_SELECT_PRESETS: Record<QuickSelectKey, QuickSelectPreset> = {
  'today': {
    label: 'Today',
    getValue: () => ({
      from: startOfDay(new Date()),
      to: endOfDay(new Date()),
    }),
  },
  'yesterday': {
    label: 'Yesterday',
    getValue: () => ({
      from: startOfDay(subDays(new Date(), 1)),
      to: endOfDay(subDays(new Date(), 1)),
    }),
  },
  'thisWeek': {
    label: 'This week',
    getValue: () => ({
      from: startOfWeek(new Date(), { weekStartsOn: 1 }),
      to: endOfWeek(new Date(), { weekStartsOn: 1 }),
    }),
  },
  'lastWeek': {
    label: 'Last week',
    getValue: () => {
      const lastWeek = subWeeks(new Date(), 1);
      return {
        from: startOfWeek(lastWeek, { weekStartsOn: 1 }),
        to: endOfWeek(lastWeek, { weekStartsOn: 1 }),
      };
    },
  },
  'thisMonth': {
    label: 'This month',
    getValue: () => ({
      from: startOfMonth(new Date()),
      to: endOfMonth(new Date()),
    }),
  },
  'previousMonth': {
    label: 'Previous month',
    getValue: () => {
      const lastMonth = subMonths(new Date(), 1);
      return {
        from: startOfMonth(lastMonth),
        to: endOfMonth(lastMonth),
      };
    },
  },
  'thisYear': {
    label: 'This year',
    getValue: () => ({
      from: startOfYear(new Date()),
      to: endOfYear(new Date()),
    }),
  },
  'previousYear': {
    label: 'Previous year',
    getValue: () => {
      const lastYear = subYears(new Date(), 1);
      return {
        from: startOfYear(lastYear),
        to: endOfYear(lastYear),
      };
    },
  },
};

export function DateRangePicker({ dateRange, onSelect }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState(dateRange);
  const timeInputClass =
    "w-16 h-9 text-center pr-5 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

  const isPresetActive = (presetKey: QuickSelectKey) => {
    const preset = QUICK_SELECT_PRESETS[presetKey].getValue();
    return (
      dateRange.from.getTime() === preset.from.getTime() &&
      dateRange.to.getTime() === preset.to.getTime()
    );
  };

  const handleQuickSelect = (presetKey: QuickSelectKey) => {
    const range = QUICK_SELECT_PRESETS[presetKey].getValue();
    onSelect(range);
  };

  const handleCustomRangeSelect = (range: any) => {
    if (range?.from) {
      const newFrom = setMinutes(setHours(range.from, tempRange.from.getHours()), tempRange.from.getMinutes());
      const newTo = range.to 
        ? setMinutes(setHours(range.to, tempRange.to.getHours()), tempRange.to.getMinutes())
        : setMinutes(setHours(range.from, tempRange.to.getHours()), tempRange.to.getMinutes());
      setTempRange({ from: newFrom, to: newTo });
    }
  };

  const handleTimeChange = (type: 'from' | 'to', field: 'hours' | 'minutes', value: string) => {
    const numValue = parseInt(value) || 0;
    const clampedValue = field === 'hours' 
      ? Math.max(0, Math.min(23, numValue))
      : Math.max(0, Math.min(59, numValue));
    
    setTempRange(prev => ({
      ...prev,
      [type]: field === 'hours' 
        ? setHours(prev[type], clampedValue)
        : setMinutes(prev[type], clampedValue)
    }));
  };

  const handleApply = () => {
    onSelect(tempRange);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setTempRange(dateRange);
    }
    setIsOpen(open);
  };

  const formatTimeValue = (value: number) => value.toString().padStart(2, '0');

  return (
    <div className={`flex items-center ${SPACING.inline}`}>
      <div className={`flex items-center ${SPACING.inline}`}>
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(HEIGHTS.button.default, 'justify-start text-left font-normal')}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(dateRange.from, "MMM dd, yy HH:mm")} - {format(dateRange.to, "MMM dd, yy HH:mm")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <div className="flex flex-col">
              <Calendar
                mode="range"
                selected={{ from: tempRange.from, to: tempRange.to }}
                onSelect={handleCustomRangeSelect}
                numberOfMonths={2}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
              
              {/* Time Selection */}
              <div className="px-3 py-3 border-t flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">From:</span>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    value={formatTimeValue(tempRange.from.getHours())}
                    onChange={(e) => handleTimeChange('from', 'hours', e.target.value)}
                    className={timeInputClass}
                  />
                  <span>:</span>
                  <Input
                    type="number"
                    min={0}
                    max={59}
                    value={formatTimeValue(tempRange.from.getMinutes())}
                    onChange={(e) => handleTimeChange('from', 'minutes', e.target.value)}
                    className={timeInputClass}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">To:</span>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    value={formatTimeValue(tempRange.to.getHours())}
                    onChange={(e) => handleTimeChange('to', 'hours', e.target.value)}
                    className={timeInputClass}
                  />
                  <span>:</span>
                  <Input
                    type="number"
                    min={0}
                    max={59}
                    value={formatTimeValue(tempRange.to.getMinutes())}
                    onChange={(e) => handleTimeChange('to', 'minutes', e.target.value)}
                    className={timeInputClass}
                  />
                </div>
              </div>

              <div className="px-3 py-3 border-t flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {format(tempRange.from, "LLL dd, y HH:mm")} - {format(tempRange.to, "LLL dd, y HH:mm")}
                </div>
                <div className={`flex ${SPACING.inline}`}>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleApply} size="sm">
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="h-6 w-px bg-border" />

      <div className={`flex ${SPACING.compact} flex-wrap`}>
        {(Object.entries(QUICK_SELECT_PRESETS) as [QuickSelectKey, QuickSelectPreset][]).map(
          ([key, preset]) => (
            <Button
              key={key}
              variant={isPresetActive(key) ? "default" : "outline"}
              size="sm"
              className={cn(
                HEIGHTS.button.default,
                'px-3',
                isPresetActive(key) && BORDERS.selected
              )}
              onClick={() => handleQuickSelect(key)}
            >
              {preset.label}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
