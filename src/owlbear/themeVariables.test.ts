/** Checks turning an Owlbear theme into CSS variables. */
import type { Theme } from '@owlbear-rodeo/sdk';
import { describe, expect, it } from 'vitest';
import { buildThemeVariables } from './themeVariables';

/** A theme made up for the test, in dark or light mode. */
function makeTheme(mode: Theme['mode']): Theme {
  const color = { light: '#aaa', main: '#bb99ff', dark: '#333', contrastText: '#000' };
  return {
    mode,
    primary: color,
    secondary: color,
    background: { default: '#1c1b22', paper: '#1e2231' },
    text: { primary: '#ffffff', secondary: '#cccccc', disabled: '#888888' },
  };
}

describe('buildThemeVariables', () => {
  it('passes Owlbear colors through', () => {
    const variables = buildThemeVariables(makeTheme('DARK'));
    expect(variables['--obr-paper']).toBe('#1e2231');
    expect(variables['--obr-primary']).toBe('#bb99ff');
    expect(variables['--obr-primary-contrast']).toBe('#000');
    expect(variables['--obr-text']).toBe('#ffffff');
  });

  it('lifts surfaces with white on a dark theme and black on a light one', () => {
    expect(buildThemeVariables(makeTheme('DARK'))['--obr-overlay']).toContain('255');
    expect(buildThemeVariables(makeTheme('LIGHT'))['--obr-overlay']).toContain('0, 0, 0');
  });

  it('uses different result colors for dark and light themes', () => {
    const dark = buildThemeVariables(makeTheme('DARK'));
    const light = buildThemeVariables(makeTheme('LIGHT'));
    expect(dark['--obr-success']).not.toBe(light['--obr-success']);
    expect(dark['--obr-failure']).not.toBe(light['--obr-failure']);
  });
});
