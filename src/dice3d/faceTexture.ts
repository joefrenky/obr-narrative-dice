/**
 * Draws the symbols shown on each die face.
 *
 * All the drawings here are our own simple shapes, not the artwork from the
 * printed game:
 *   success   = a check mark in a ring
 *   failure   = a cross in a ring
 *   advantage = a solid triangle
 *   threat    = an outline of a triangle (hollow)
 *   triumph   = a solid star
 *   despair   = a solid skull
 *   lightSide = a pale disc, darkSide = a near-black disc (the light and dark die)
 *
 * A die can land at any angle, so "pointing up" versus "pointing down" cannot
 * be read reliably. That is why good and bad symbols differ in shape, and in
 * solid versus hollow, which look the same from every angle.
 */
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { DieFace } from '../dice/dieTypes';
import { SKULL_PATH_DATA } from '../dice/skullShape';
import { PIP_COLORS } from './dieAppearance';

type SymbolName =
  'success' | 'failure' | 'advantage' | 'threat' | 'triumph' | 'despair' | 'lightSide' | 'darkSide';

/** The order symbols are drawn in when a face shows more than one. */
const SYMBOL_DRAWING_ORDER: readonly SymbolName[] = [
  'triumph',
  'despair',
  'success',
  'failure',
  'advantage',
  'threat',
  'lightSide',
  'darkSide',
];

/** Size of the square picture drawn for each face, in pixels. */
const TEXTURE_SIZE_IN_PIXELS = 256;

/** Lists the symbols on a face, one entry per symbol (so two successes is listed twice). */
function listSymbolsOnFace(face: DieFace): SymbolName[] {
  const symbols: SymbolName[] = [];
  for (const symbolName of SYMBOL_DRAWING_ORDER) {
    for (let copy = 0; copy < face[symbolName]; copy++) {
      symbols.push(symbolName);
    }
  }
  return symbols;
}

/** Draws a ring around a symbol. */
function drawRing(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
) {
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.95, 0, Math.PI * 2);
  context.stroke();
}

/** Draws a star with five points, either solid or as an outline. */
function drawStar(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  isSolid: boolean,
) {
  const innerRadius = radius * 0.45;
  const firstAngle = -Math.PI / 2;

  context.beginPath();
  // A five-pointed star has ten corners, alternating between outer tips and inner dips.
  for (let corner = 0; corner < 10; corner++) {
    const cornerRadius = corner % 2 === 0 ? radius : innerRadius;
    const angle = firstAngle + (corner * Math.PI) / 5;
    const cornerX = centerX + Math.cos(angle) * cornerRadius;
    const cornerY = centerY + Math.sin(angle) * cornerRadius;
    if (corner === 0) {
      context.moveTo(cornerX, cornerY);
    } else {
      context.lineTo(cornerX, cornerY);
    }
  }
  context.closePath();
  fillOrOutline(context, isSolid);
}

/**
 * Draws a pip: a disc in its own colors (pale or near-black), with an edge in the opposite shade.
 */
function drawPip(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  side: 'light' | 'dark',
) {
  context.save();
  context.fillStyle = PIP_COLORS[side].fill;
  context.strokeStyle = PIP_COLORS[side].edge;
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.86, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

/** The skull as a shape that can be drawn on the canvas, made once. */
const SKULL_PATH = new Path2D(SKULL_PATH_DATA);

/** Draws a solid skull. Its eyes and nose are holes, so the die color shows through them. */
function drawSkull(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
) {
  // The skull is described in a 100 by 100 box, so it is moved and scaled to fit the symbol.
  const scale = (radius * 2) / 100;
  context.save();
  context.translate(centerX - radius, centerY - radius);
  context.scale(scale, scale);
  context.fill(SKULL_PATH, 'evenodd');
  context.restore();
}

/** Draws a triangle, either solid or as an outline. */
function drawTriangle(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  isSolid: boolean,
) {
  context.beginPath();
  context.moveTo(centerX, centerY - radius * 0.9);
  context.lineTo(centerX + radius * 0.9, centerY + radius * 0.7);
  context.lineTo(centerX - radius * 0.9, centerY + radius * 0.7);
  context.closePath();
  fillOrOutline(context, isSolid);
}

/** Paints the shape just drawn: filled in for a solid shape, or only its edge for a hollow one. */
function fillOrOutline(context: CanvasRenderingContext2D, isSolid: boolean) {
  if (isSolid) {
    context.fill();
  } else {
    context.stroke();
  }
}

/** Draws one symbol, centered at the given point, with the given overall width. */
function drawSymbol(
  context: CanvasRenderingContext2D,
  symbolName: SymbolName,
  centerX: number,
  centerY: number,
  width: number,
) {
  const radius = width / 2;

  switch (symbolName) {
    case 'success':
      drawRing(context, centerX, centerY, radius);
      // A check mark.
      context.beginPath();
      context.moveTo(centerX - radius * 0.45, centerY);
      context.lineTo(centerX - radius * 0.1, centerY + radius * 0.35);
      context.lineTo(centerX + radius * 0.5, centerY - radius * 0.35);
      context.stroke();
      break;
    case 'failure':
      drawRing(context, centerX, centerY, radius);
      // A cross.
      context.beginPath();
      context.moveTo(centerX - radius * 0.4, centerY - radius * 0.4);
      context.lineTo(centerX + radius * 0.4, centerY + radius * 0.4);
      context.moveTo(centerX + radius * 0.4, centerY - radius * 0.4);
      context.lineTo(centerX - radius * 0.4, centerY + radius * 0.4);
      context.stroke();
      break;
    case 'advantage':
      drawTriangle(context, centerX, centerY, radius, true);
      break;
    case 'threat':
      drawTriangle(context, centerX, centerY, radius, false);
      break;
    case 'triumph':
      drawStar(context, centerX, centerY, radius, true);
      break;
    case 'despair':
      drawSkull(context, centerX, centerY, radius);
      break;
    case 'lightSide':
      drawPip(context, centerX, centerY, radius, 'light');
      break;
    case 'darkSide':
      drawPip(context, centerX, centerY, radius, 'dark');
      break;
  }
}

/** Pictures already drawn, so each different face is only drawn once. */
const textureCache = new Map<string, CanvasTexture | null>();

/**
 * Makes the picture to put on a die face, or null for a blank face (nothing to draw).
 * The picture has a see-through background so the die color shows around the symbols.
 */
export function createFaceTexture(face: DieFace, symbolColor: string): CanvasTexture | null {
  const symbols = listSymbolsOnFace(face);
  if (symbols.length === 0) return null;

  const cacheKey = `${symbolColor}|${symbols.join(',')}`;
  const cachedTexture = textureCache.get(cacheKey);
  if (cachedTexture !== undefined) return cachedTexture;

  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE_IN_PIXELS;
  canvas.height = TEXTURE_SIZE_IN_PIXELS;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not get a 2D drawing surface to draw the die symbols');
  }

  context.fillStyle = symbolColor;
  context.strokeStyle = symbolColor;
  context.lineCap = 'round';
  context.lineJoin = 'round';

  // One symbol is drawn large in the middle. Two are drawn smaller, side by side.
  const middle = TEXTURE_SIZE_IN_PIXELS / 2;
  const symbolWidth = symbols.length === 1 ? 200 : 118;
  context.lineWidth = symbolWidth * 0.1;

  const centersAcross = symbols.length === 1 ? [middle] : [middle - 66, middle + 66];
  symbols.forEach((symbolName, symbolNumber) => {
    drawSymbol(context, symbolName, centersAcross[symbolNumber] ?? middle, middle, symbolWidth);
  });

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}
