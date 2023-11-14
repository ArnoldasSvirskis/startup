import { cn } from '@/lib/utils';
import { 
  HEIGHTS, 
  BORDERS, 
  CONTAINERS, 
  SHADOWS, 
  BACKGROUNDS,
  TRANSITIONS,
  RADIUS,
} from '../tokens';

/**
 * Hook for consistent container styles
 */
export function useContainerStyles() {
  return {
    filterRow: CONTAINERS.filterRow,
    filterRowCompact: CONTAINERS.filterRowCompact,
    widget: CONTAINERS.widget,
    widgetHover: CONTAINERS.widgetHover,
    card: CONTAINERS.card,
    cardHover: CONTAINERS.cardHover,
    section: CONTAINERS.section,
  };
}

/**
 * Hook for consistent button styles with selection state
 */
export function useButtonStyles(hasSelection: boolean = false) {
  const baseStyles = cn(
    HEIGHTS.button.default,
    RADIUS.default,
    TRANSITIONS.colors,
  );
  
  const selectionStyles = hasSelection 
    ? BORDERS.selected 
    : 'border-[1.5px] border-input';
  
  return cn(baseStyles, selectionStyles);
}

/**
 * Hook for consistent control row styles
 */
export function useControlRowStyles() {
  return {
    container: cn(
      CONTAINERS.filterRow,
      HEIGHTS.controlRow,
      'flex-wrap',
    ),
    compactContainer: cn(
      CONTAINERS.filterRowCompact,
      'gap-2',
    ),
  };
}

/**
 * Hook for consistent input styles
 */
export function useInputStyles() {
  return {
    base: cn(
      HEIGHTS.input,
      BORDERS.input,
      RADIUS.default,
      BACKGROUNDS.transparent,
      'px-3',
      TRANSITIONS.colors,
      'focus:border-primary focus:ring-1 focus:ring-primary',
    ),
    withIcon: cn(
      HEIGHTS.input,
      BORDERS.input,
      RADIUS.default,
      BACKGROUNDS.transparent,
      'pl-9 pr-3',
      TRANSITIONS.colors,
    ),
  };
}

/**
 * Hook for consistent card styles
 */
export function useCardStyles() {
  return {
    base: CONTAINERS.card,
    hover: CONTAINERS.cardHover,
    widget: CONTAINERS.widget,
    widgetHover: CONTAINERS.widgetHover,
  };
}

/**
 * Hook for generating button className based on selection state
 */
export function getButtonClassName(hasSelection: boolean): string {
  return cn(
    'justify-start text-left font-normal',
    HEIGHTS.button.default,
    'px-3',
    hasSelection ? BORDERS.selected : 'border-[1.5px] border-input',
  );
}

/**
 * Hook for consistent selector/dropdown trigger styles
 */
export function useSelectorStyles(hasSelection: boolean = false) {
  return cn(
    'justify-start text-left font-normal',
    HEIGHTS.button.default,
    'px-3',
    BORDERS.input,
    hasSelection && BORDERS.selected,
    TRANSITIONS.colors,
  );
}
