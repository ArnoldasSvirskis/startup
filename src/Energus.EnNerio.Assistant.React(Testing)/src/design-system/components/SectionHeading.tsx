import * as React from 'react';
import { cn } from '@/lib/utils';
import { TYPOGRAPHY, SPACING } from '../tokens';

interface SectionHeadingProps {
  children: React.ReactNode;
  className?: string;
  level?: 'page' | 'section' | 'card' | 'widget';
  description?: string;
}

/**
 * Standardized section heading with proper typography
 * Use this for consistent heading styles across the application
 */
export function SectionHeading({ 
  children, 
  className,
  level = 'section',
  description,
}: SectionHeadingProps) {
  const HeadingTag = level === 'page' ? 'h1' 
    : level === 'section' ? 'h2' 
    : level === 'card' ? 'h3' 
    : 'h4';
  
  return (
    <div className={cn(SPACING.compact, 'flex flex-col', className)}>
      <HeadingTag className={TYPOGRAPHY.heading[level]}>
        {children}
      </HeadingTag>
      {description && (
        <p className={TYPOGRAPHY.body.muted}>
          {description}
        </p>
      )}
    </div>
  );
}

interface PageTitleProps {
  children: React.ReactNode;
  className?: string;
  subtitle?: string;
}

/**
 * Standardized page title component
 */
export function PageTitle({ children, className, subtitle }: PageTitleProps) {
  return (
    <div className={cn('mb-6', className)}>
      <h1 className={TYPOGRAPHY.heading.page}>{children}</h1>
      {subtitle && (
        <p className={cn(TYPOGRAPHY.body.muted, 'mt-1')}>{subtitle}</p>
      )}
    </div>
  );
}
