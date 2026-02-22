/**
 * Centralized design system utilities
 * Single source of truth for level styling, colors, and design patterns
 */

import { ComplexityLevel } from "@/types";

/**
 * Get consistent styling classes for complexity levels
 * Used across level-tabs, complexity-badge, and other components
 */
export function getLevelClasses(level: ComplexityLevel) {
  const styles = {
    beginner: {
      text: 'text-teal-700 dark:text-teal-400',
      bg: 'bg-teal-500/10 dark:bg-teal-500/20',
      border: 'border-teal-500/20 dark:border-teal-500/30',
      hover: 'hover:bg-teal-500/20 dark:hover:bg-teal-500/30',
      active: 'bg-teal-500/20 dark:bg-teal-500/30',
    },
    intermediate: {
      text: 'text-amber-700 dark:text-amber-400',
      bg: 'bg-amber-500/10 dark:bg-amber-500/20',
      border: 'border-amber-500/20 dark:border-amber-500/30',
      hover: 'hover:bg-amber-500/20 dark:hover:bg-amber-500/30',
      active: 'bg-amber-500/20 dark:bg-amber-500/30',
    },
    advanced: {
      text: 'text-blue-700 dark:text-blue-400',
      bg: 'bg-blue-500/10 dark:bg-blue-500/20',
      border: 'border-blue-500/20 dark:border-blue-500/30',
      hover: 'hover:bg-blue-500/20 dark:hover:bg-blue-500/30',
      active: 'bg-blue-500/20 dark:bg-blue-500/30',
    },
    expert: {
      text: 'text-rose-700 dark:text-rose-400',
      bg: 'bg-rose-500/10 dark:bg-rose-500/20',
      border: 'border-rose-500/20 dark:border-rose-500/30',
      hover: 'hover:bg-rose-500/20 dark:hover:bg-rose-500/30',
      active: 'bg-rose-500/20 dark:bg-rose-500/30',
    },
  } as const;

  return styles[level];
}

/**
 * Get combined classes for active tab state
 */
export function getActiveTabClasses(level: ComplexityLevel) {
  const classes = getLevelClasses(level);
  return `${classes.active} ${classes.text}`;
}

/**
 * Get combined classes for inactive tab state
 */
export function getInactiveTabClasses(level: ComplexityLevel) {
  const classes = getLevelClasses(level);
  return `${classes.hover}`;
}

/**
 * Get consistent focus indicator classes for accessibility
 * WCAG 2.1 AA compliant (2.4.7 Focus Visible)
 * Uses Ocean theme primary color for consistency
 */
export function getFocusClasses() {
  return [
    'focus-visible:outline-none',
    'focus-visible:ring-2',
    'focus-visible:ring-primary',
    'focus-visible:ring-offset-2',
    'dark:focus-visible:ring-offset-slate-900'
  ].join(' ');
}
