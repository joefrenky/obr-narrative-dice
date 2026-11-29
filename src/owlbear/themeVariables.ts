/**
 * Turns Owlbear Rodeo's theme into CSS variables, so our pages can use the same colors as the
 * rest of Owlbear (dark or light) instead of colors we picked ourselves.
 *
 * Every variable has a fallback in the stylesheets that use it, so a page still looks right
 * outside Owlbear, where there is no theme.
 */
import type { Theme } from '@owlbear-rodeo/sdk';

/** The CSS variables for a theme, by name. */
export function buildThemeVariables(theme: Theme): Record<string, string> {
  const isDark = theme.mode === 'DARK';

  return {
    // Straight from Owlbear.
    '--obr-background': theme.background.default,
    '--obr-paper': theme.background.paper,
    '--obr-text': theme.text.primary,
    '--obr-text-secondary': theme.text.secondary,
    '--obr-primary': theme.primary.main,
    '--obr-primary-contrast': theme.primary.contrastText,

    // A faint layer over the paper color, to lift cards and buttons off it: light on a dark
    // theme, dark on a light one. The hover shade works the same way.
    '--obr-overlay': isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
    '--obr-overlay-strong': isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    '--obr-hover': isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',

    // Our own colors for good and bad results, light enough to read on a dark theme and dark enough
    // on a light one.
    '--obr-success': isDark ? '#c9f5d2' : '#1b6b35',
    '--obr-failure': isDark ? '#f7c3bf' : '#a8281f',
  };
}
