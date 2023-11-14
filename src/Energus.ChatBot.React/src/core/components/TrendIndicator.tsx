import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { TrendType } from '@/core/types/common';

interface TrendIndicatorProps {
  type: TrendType;
  className?: string;
}

export function TrendIndicator({ type, className = "" }: TrendIndicatorProps) {
  if (type === 'up') {
    return <ArrowUp className={`h-4 w-4 ${className}`} />;
  }
  if (type === 'down') {
    return <ArrowDown className={`h-4 w-4 ${className}`} />;
  }
  if (type === 'flat') {
    return <Minus className={`h-4 w-4 ${className}`} />;
  }
  return null;
}
