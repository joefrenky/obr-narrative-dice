/**
 * Keeps the page's colors in step with Owlbear Rodeo's theme: reads it when the page opens,
 * and again whenever the player changes it. The colors are set as CSS variables on the page
 * (see themeVariables.ts). Outside Owlbear nothing is set, and the stylesheets' own
 * fallback colors are used.
 */
import OBR from '@owlbear-rodeo/sdk';
import type { Theme } from '@owlbear-rodeo/sdk';
import { useEffect } from 'react';
import { buildThemeVariables } from './themeVariables';

/** Sets the CSS variables for a theme on the page. */
function applyTheme(theme: Theme) {
  const pageStyle = document.documentElement.style;
  for (const [name, value] of Object.entries(buildThemeVariables(theme))) {
    pageStyle.setProperty(name, value);
  }
}

/** @param isInOwlbear Whether the page is ready inside Owlbear (see useOwlbearPlayer). */
export function useOwlbearTheme(isInOwlbear: boolean) {
  useEffect(() => {
    if (!isInOwlbear) return;
    let hasEnded = false;

    void OBR.theme.getTheme().then((theme) => {
      if (!hasEnded) applyTheme(theme);
    });
    const stopListening = OBR.theme.onChange(applyTheme);

    return () => {
      hasEnded = true;
      stopListening();
    };
  }, [isInOwlbear]);
}
