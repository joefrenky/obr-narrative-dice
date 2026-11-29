/**
 * How much wider than normal the tray is right now, so that it fills the area it is shown in.
 * Use this inside the 3D canvas. See calculateTrayWidthStretch for the details.
 */
import { useThree } from '@react-three/fiber';
import { calculateTrayWidthStretch } from './trayLayout';

/** How much to stretch the tray sideways so it fills the canvas it is drawn in (1 is none). */
export function useTrayWidthStretch(): number {
  const canvasSize = useThree((state) => state.size);
  return calculateTrayWidthStretch(canvasSize.width, canvasSize.height);
}
