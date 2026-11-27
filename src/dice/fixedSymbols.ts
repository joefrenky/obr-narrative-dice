/**
 * Fixed symbols: symbols added to a roll by hand, such as the "automatic advantage" a talent
 * or a piece of gear gives. They are counted together with the symbols on the dice.
 *
 * They are stored like the symbols of a die face, one number per kind of symbol. That includes
 * the light and dark pips of the light and dark die.
 */
import type { DieFace } from './dieTypes';

/** The most of one kind of symbol that can be added by hand. */
export const MOST_FIXED_SYMBOLS = 9;

/**
 * The order the symbols are shown in, two to a row: the good one on the left and the bad
 * one on the right (successes then failures, advantages then threats, triumphs then despairs).
 */
export const FIXED_SYMBOL_ORDER: readonly (keyof DieFace)[] = [
  'success',
  'failure',
  'advantage',
  'threat',
  'triumph',
  'despair',
  'lightSide',
  'darkSide',
];

/** Symbols that older versions did not have, so a message or saved log without them has none. */
const SYMBOLS_ADDED_LATER: readonly (keyof DieFace)[] = ['lightSide', 'darkSide'];

/** No fixed symbols at all. */
export function createNoFixedSymbols(): DieFace {
  return {
    success: 0,
    failure: 0,
    advantage: 0,
    threat: 0,
    triumph: 0,
    despair: 0,
    lightSide: 0,
    darkSide: 0,
  };
}

/** Adds or removes some of one symbol, staying between none and the most allowed. */
export function changeFixedSymbol(
  fixedSymbols: DieFace,
  symbol: keyof DieFace,
  change: number,
): DieFace {
  const newCount = Math.min(MOST_FIXED_SYMBOLS, Math.max(0, fixedSymbols[symbol] + change));
  return { ...fixedSymbols, [symbol]: newCount };
}

/** True when at least one symbol has been added by hand. */
export function hasFixedSymbols(fixedSymbols: DieFace): boolean {
  return FIXED_SYMBOL_ORDER.some((symbol) => fixedSymbols[symbol] > 0);
}

/**
 * Checks the symbols a roller added by hand. A message without them (from an older version)
 * has none. Anything else must have a whole number from 0 to the most allowed for each
 * kind of symbol, or it is not accepted.
 */
export function readFixedSymbols(sent: unknown): DieFace | null {
  if (sent === undefined) return createNoFixedSymbols();
  if (typeof sent !== 'object' || sent === null || Array.isArray(sent)) return null;
  const sentCounts = sent as Record<string, unknown>;

  const fixedSymbols = createNoFixedSymbols();
  for (const symbol of FIXED_SYMBOL_ORDER) {
    const sentCount = sentCounts[symbol];
    const count = sentCount === undefined && SYMBOLS_ADDED_LATER.includes(symbol) ? 0 : sentCount;
    if (typeof count !== 'number' || !Number.isInteger(count)) return null;
    if (count < 0 || count > MOST_FIXED_SYMBOLS) return null;
    fixedSymbols[symbol] = count;
  }
  return fixedSymbols;
}
