import { ChevronUp, ChevronDown } from 'lucide-react';
import { SortDirection } from '@/core/types/common';

interface SortIconProps {
  direction: SortDirection | null;
}

export function SortIcon({ direction }: SortIconProps) {
  if (!direction) return null;
  
  return direction === 'asc' ? (
    <ChevronUp className="h-4 w-4 ml-1" />
  ) : (
    <ChevronDown className="h-4 w-4 ml-1" />
  );
}
