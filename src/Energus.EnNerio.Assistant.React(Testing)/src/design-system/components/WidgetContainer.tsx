import * as React from 'react';
import { cn } from '@/lib/utils';
import { CONTAINERS, SPACING, TRANSITIONS } from '../tokens';

interface WidgetContainerProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'card' | 'section';
  noPadding?: boolean;
}

/**
 * Standardized widget container with consistent styling
 * Use this to wrap widget content for consistent borders, shadows, and padding
 */
export function WidgetContainer({ 
  children, 
  className,
  variant = 'default',
  noPadding = false,
}: WidgetContainerProps) {
  const variantStyles = {
    default: CONTAINERS.widgetHover,
    card: CONTAINERS.cardHover,
    section: CONTAINERS.section,
  };
  
  return (
    <div 
      className={cn(
        variantStyles[variant],
        !noPadding && 'p-4',
        TRANSITIONS.shadow,
        className
      )}
    >
      {children}
    </div>
  );
}

interface WidgetHeaderProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Standardized widget header for title and controls
 */
export function WidgetHeader({ children, className }: WidgetHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between', SPACING.inline, 'mb-4', className)}>
      {children}
    </div>
  );
}

interface WidgetTitleProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Standardized widget title
 */
export function WidgetTitle({ children, className }: WidgetTitleProps) {
  return (
    <h3 className={cn('text-sm font-inter font-medium text-muted-foreground', className)}>
      {children}
    </h3>
  );
}

interface WidgetContentProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Standardized widget content area
 */
export function WidgetContent({ children, className }: WidgetContentProps) {
  return (
    <div className={cn('w-full', className)}>
      {children}
    </div>
  );
}
