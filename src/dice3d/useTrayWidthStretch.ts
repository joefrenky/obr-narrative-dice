/**
 * How much wider than normal the tray is right now, so that it fills the area it is shown in.
 * Use this inside the 3D canvas. See calculateTrayWidthStretch for the details.
 */
import { useThree } from '@react-three/fiber';
import { calculateTrayWidthStretch } from './trayLayout';

export function useTrayWidthStretch(): number {
  const canvasSize = useThree((state) => state.size);
  return calculateTrayWidthStretch(canvasSize.width, canvasSize.height);
}
