/**
 * Gives the 3D die icon pictures to the screen parts that show them. The
 * pictures are drawn once, the first time anything asks for them. Until they
 * are ready this gives nothing, and the flat drawing is shown instead.
 */
import { useEffect, useState } from 'react';
import type { DieIconPictures } from '../dice3d/renderDieIcons';

/** The one drawing job, shared by everything that asks. */
let iconDrawingJob: Promise<DieIconPictures> | null = null;

export function useDieIcons(): DieIconPictures | null {
  const [pictures, setPictures] = useState<DieIconPictures | null>(null);

  useEffect(() => {
    // The drawing code uses the 3D library, so it is only loaded when the icons are first asked
    // for.
    iconDrawingJob ??= import('../dice3d/renderDieIcons').then((module) => module.renderDieIcons());
    let isStillShown = true;
    iconDrawingJob.then(
      (drawnPictures) => {
        if (isStillShown) setPictures(drawnPictures);
      },
      // If drawing fails (for example, no 3D support), the flat drawings stay.
      () => undefined,
    );
    return () => {
      isStillShown = false;
    };
  }, []);

  return pictures;
}
