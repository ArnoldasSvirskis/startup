import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ReactNode } from 'react';

interface YearComparisonBarProps {
  year: string;
  value: string;
  barWidth: number;
  barColor?: string;
  labelContent: ReactNode;
  tooltipContent: ReactNode;
  isPreviousYear?: boolean;
  hideYearLabel?: boolean;
}

export function YearComparisonBar({
  year,
  value,
  barWidth,
  barColor,
  labelContent,
  tooltipContent,
  isPreviousYear = false,
  hideYearLabel = false
}: YearComparisonBarProps) {
  const bgClass = barColor ? '' : 'bg-primary';
  const textColorClass = isPreviousYear ? 'text-white' : 'text-primary-foreground';
  const valueColorClass = isPreviousYear ? 'text-muted-foreground' : 'text-foreground';

  return (
    <div className="space-y-1">
      {!hideYearLabel && (
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="font-inter text-muted-foreground">{year}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex-1 bg-muted/30 rounded-full h-5 overflow-hidden cursor-help">
              <div 
                className={`${bgClass} h-full transition-all duration-300 flex items-center justify-end px-2`}
                style={barColor ? { width: `${barWidth}%`, backgroundColor: barColor } : { width: `${barWidth}%` }}
              >
                {barWidth > 15 && (
                  <span className={`text-xs font-inter ${textColorClass}`}>
                    {labelContent}
                  </span>
                )}
              </div>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm space-y-1">
              {tooltipContent}
            </div>
          </TooltipContent>
        </Tooltip>
        <span className={`text-xs font-inter font-semibold ${valueColorClass} whitespace-nowrap`}>
          {value}
        </span>
      </div>
    </div>
  );
}
