import * as React from 'react';
import { cn } from '@/lib/utils';
import { CONTAINERS, HEIGHTS, SPACING, TRANSITIONS } from '../tokens';

interface FilterContainerProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'compact';
}

/**
 * Standardized filter row container with consistent styling
 * Use this for any row of filter controls (date pickers, selectors, toggles)
 */
export function FilterContainer({ 
  children, 
  className,
  variant = 'default',
}: FilterContainerProps) {
  const baseStyles = variant === 'default' 
    ? CONTAINERS.filterRow 
    : CONTAINERS.filterRowCompact;
  
  return (
    <div 
      className={cn(
        baseStyles,
        HEIGHTS.controlRow,
        SPACING.controlRow,
        'flex-wrap',
        TRANSITIONS.shadow,
        'hover:shadow-lg hover:bg-muted/70',
        className
      )}
    >
      {children}
    </div>
  );
}

interface FilterGroupProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Group related filter controls together within a FilterContainer
 */
export function FilterGroup({ children, className }: FilterGroupProps) {
  return (
    <div className={cn('flex items-center', SPACING.inline, className)}>
      {children}
    </div>
  );
}
