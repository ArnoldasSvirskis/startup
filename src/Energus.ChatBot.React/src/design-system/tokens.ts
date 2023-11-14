// =============================================================================
// DESIGN SYSTEM TOKENS
// Centralized design tokens for consistent styling across the application
// =============================================================================

// Typography Presets
export const TYPOGRAPHY = {
  heading: {
    page: 'text-2xl font-poppins font-bold text-foreground',
    section: 'text-lg font-poppins font-semibold text-foreground',
    card: 'text-base font-poppins font-semibold text-foreground',
    widget: 'text-sm font-inter font-medium text-muted-foreground',
  },
  body: {
    default: 'text-sm font-inter text-foreground',
    small: 'text-xs font-inter text-foreground',
    muted: 'text-sm font-inter text-muted-foreground',
  },
  label: 'text-sm font-inter font-medium text-foreground',
  value: {
    large: 'text-2xl font-inter font-bold text-foreground',
    default: 'text-base font-inter font-semibold text-foreground',
    small: 'text-sm font-inter font-medium text-foreground',
  },
} as const;

// Spacing Tokens
export const SPACING = {
  page: 'p-4 md:p-6',
  section: 'gap-6',
  card: 'p-4 md:p-6',
  items: 'gap-4',
  inline: 'gap-2',
  compact: 'gap-1',
  controlRow: 'gap-3',
} as const;

// Component Heights
export const HEIGHTS = {
  button: {
    sm: 'h-8',
    default: 'h-9',
    lg: 'h-10',
  },
  input: 'h-9',
  controlRow: 'min-h-[52px]',
} as const;

// Border Styles
export const BORDERS = {
  default: 'border border-border',
  input: 'border-[1.5px] border-input',
  strong: 'border-2 border-border',
  selected: 'border-2 border-primary',
  container: 'border-[1.5px] border-border',
  divider: 'border-t border-border',
} as const;

// Border Radius
export const RADIUS = {
  sm: 'rounded-md',
  default: 'rounded-lg',
  lg: 'rounded-xl',
  full: 'rounded-full',
} as const;

// Shadow Styles
export const SHADOWS = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  default: 'shadow-md',
  lg: 'shadow-lg',
  card: 'shadow-sm hover:shadow-md',
  container: 'shadow-md hover:shadow-lg',
} as const;

// Background Colors
export const BACKGROUNDS = {
  page: 'bg-background',
  card: 'bg-card',
  muted: 'bg-muted',
  mutedSubtle: 'bg-muted/30',
  mutedMedium: 'bg-muted/60',
  accent: 'bg-accent',
  primary: 'bg-primary',
  transparent: 'bg-transparent',
} as const;

// Container Composite Styles
export const CONTAINERS = {
  filterRow: 'bg-muted/60 rounded-lg px-4 py-3 shadow-md border border-border flex items-center',
  filterRowCompact: 'bg-muted/30 rounded-lg px-3 py-2 flex items-center',
  widget: 'bg-muted/30 rounded-lg border-[1.5px] border-border shadow-md',
  widgetHover: 'bg-muted/30 rounded-lg border-[1.5px] border-border shadow-md hover:shadow-lg transition-shadow',
  card: 'bg-card rounded-lg border border-border shadow-sm',
  cardHover: 'bg-card rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow',
  section: 'bg-muted/30 rounded-lg border-2 border-border shadow-md hover:shadow-lg transition-shadow',
} as const;

// Chart Colors - Primary Palette
export const CHART_COLORS = [
  'hsl(142, 76%, 36%)',  // Green
  'hsl(221, 83%, 53%)',  // Blue
  'hsl(262, 83%, 58%)',  // Purple
  'hsl(24, 95%, 53%)',   // Orange
  'hsl(346, 87%, 43%)',  // Red
  'hsl(47, 96%, 53%)',   // Yellow
  'hsl(173, 80%, 40%)',  // Teal
  'hsl(291, 64%, 42%)',  // Magenta
] as const;

// Chart Colors - Heating Palette (warm colors)
export const CHART_COLORS_HEATING = [
  'hsl(0, 85%, 55%)',    // Red
  'hsl(25, 90%, 50%)',   // Orange
  'hsl(45, 95%, 50%)',   // Amber
  'hsl(15, 85%, 45%)',   // Deep Orange
  'hsl(350, 80%, 50%)',  // Rose
] as const;

// Chart Colors - Cooling Palette (cool colors)
export const CHART_COLORS_COOLING = [
  'hsl(210, 90%, 55%)',  // Blue
  'hsl(190, 85%, 50%)',  // Cyan
  'hsl(230, 75%, 60%)',  // Indigo
  'hsl(180, 70%, 45%)',  // Teal
  'hsl(200, 80%, 55%)',  // Sky
] as const;

// Status Colors
export const STATUS_COLORS = {
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  error: 'text-rose-600',
  info: 'text-blue-600',
  neutral: 'text-muted-foreground',
} as const;

// Trend Colors (for YoY comparisons)
export const TREND_COLORS = {
  positive: 'text-emerald-600',  // Improvement (decrease in consumption)
  negative: 'text-rose-600',     // Decline (increase in consumption)
  neutral: 'text-muted-foreground',
} as const;

// Animation/Transition Presets
export const TRANSITIONS = {
  default: 'transition-all duration-200',
  fast: 'transition-all duration-150',
  slow: 'transition-all duration-300',
  shadow: 'transition-shadow duration-200',
  colors: 'transition-colors duration-200',
  transform: 'transition-transform duration-300',
} as const;

// Z-Index Scale
export const Z_INDEX = {
  base: 'z-0',
  dropdown: 'z-10',
  sticky: 'z-20',
  modal: 'z-50',
  tooltip: 'z-[100]',
} as const;
