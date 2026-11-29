/**
 * Describes a roll in a form the page can show: which symbols are left after
 * cancelling, what each die contributed, and plain-words versions for screen readers.
 *
 * This only reads results. The rules for cancelling are in summarizeRoll.ts.
 */
import type { DieFace, RollSummary } from './dieTypes';

/** The symbols that can appear on a die: the six narrative symbols and the light and dark pips. */
export type ResultSymbol = keyof DieFace;

/** A symbol and how many of it there are. */
interface SymbolCount {
  symbol: ResultSymbol;
  count: number;
}

/** What a settled die contributed, when that is worth pointing out. Ordinary dice have none. */
export type DieHighlight = 'blank' | 'triumph' | 'despair';

/** The words for each symbol, singular and plural. */
export const SYMBOL_WORDS: Record<ResultSymbol, { singular: string; plural: string }> = {
  success: { singular: 'success', plural: 'successes' },
  failure: { singular: 'failure', plural: 'failures' },
  advantage: { singular: 'advantage', plural: 'advantages' },
  threat: { singular: 'threat', plural: 'threats' },
  triumph: { singular: 'triumph', plural: 'triumphs' },
  despair: { singular: 'despair', plural: 'despairs' },
  // Light and dark are counted, not cancelled, and read the same in the singular and the plural.
  lightSide: { singular: 'light', plural: 'light' },
  darkSide: { singular: 'dark', plural: 'dark' },
};

/** The order symbols are listed in on a face. */
const FACE_SYMBOL_ORDER: readonly ResultSymbol[] = [
  'triumph',
  'despair',
  'success',
  'failure',
  'advantage',
  'threat',
  'lightSide',
  'darkSide',
];

/** The word for a count of a symbol, such as "1 success" or "2 failures". */
export function describeSymbolCount({ symbol, count }: SymbolCount): string {
  const words = SYMBOL_WORDS[symbol];
  return `${count} ${count === 1 ? words.singular : words.plural}`;
}

/**
 * The symbols left after cancelling, in display order: successes or failures, then advantages or
 * threats, then triumphs, then despairs, then light and dark. Symbols with a count of zero are left
 * out.
 */
export function listResultSymbols(summary: RollSummary): SymbolCount[] {
  const candidates: SymbolCount[] = [
    {
      symbol: summary.netSuccessCount >= 0 ? 'success' : 'failure',
      count: Math.abs(summary.netSuccessCount),
    },
    {
      symbol: summary.netAdvantageCount >= 0 ? 'advantage' : 'threat',
      count: Math.abs(summary.netAdvantageCount),
    },
    { symbol: 'triumph', count: summary.triumphCount },
    { symbol: 'despair', count: summary.despairCount },
    { symbol: 'lightSide', count: summary.lightSideCount },
    { symbol: 'darkSide', count: summary.darkSideCount },
  ];
  return candidates.filter((candidate) => candidate.count > 0);
}

/**
 * The symbols printed on one die face, one entry per kind of symbol. Blank faces give an empty
 * list.
 */
export function listFaceSymbols(face: DieFace): SymbolCount[] {
  return FACE_SYMBOL_ORDER.map((symbol) => ({ symbol, count: face[symbol] })).filter(
    (symbolCount) => symbolCount.count > 0,
  );
}

/** One piece of the result line, such as "1 Failure". */
interface ResultTextPart {
  text: string;
  /** True for the successes or failures, which the page colors green or red. */
  isOutcome: boolean;
}

/**
 * The symbols left after cancelling as pieces of a short line, such as "1 Failure" and
 * "3 Advantages". The successes or failures always come first, even when they cancelled out
 * ("0 Successes"), so the line always says how the roll went. The other symbols follow. A roll
 * with no outcome (only light and dark dice) has no first part to color, just the pips.
 */
export function listResultTextParts(summary: RollSummary): ResultTextPart[] {
  const symbolCounts = listResultSymbols(summary);
  if (!summary.hasOutcome) {
    return symbolCounts.map((symbolCount) => ({
      text: describeSymbolCount(symbolCount).replace(/ ./, (match) => match.toUpperCase()),
      isOutcome: false,
    }));
  }
  const hasOutcomeSymbol =
    symbolCounts[0]?.symbol === 'success' || symbolCounts[0]?.symbol === 'failure';
  if (!hasOutcomeSymbol) symbolCounts.unshift({ symbol: 'success', count: 0 });

  return symbolCounts.map((symbolCount, partNumber) => ({
    // Start the word with a capital letter after its number: "1 Failure".
    text: describeSymbolCount(symbolCount).replace(/ ./, (match) => match.toUpperCase()),
    isOutcome: partNumber === 0,
  }));
}

/**
 * Says if a face deserves to be pointed out in the tray: blank faces fade back,
 * and triumph and despair faces glow. Other faces return null.
 */
export function classifyDieFace(face: DieFace): DieHighlight | null {
  if (face.triumph > 0) return 'triumph';
  if (face.despair > 0) return 'despair';
  if (listFaceSymbols(face).length === 0) return 'blank';
  return null;
}

/**
 * The whole result in plain words, for screen readers. For example "Failure. 2 net failures, 1 net
 * advantage."
 */
export function describeResult(summary: RollSummary): string {
  const headline = summary.isSuccessful ? 'Success' : 'Failure';
  const details = listResultSymbols(summary).map((symbolCount) => {
    const isCounted = ['triumph', 'despair', 'lightSide', 'darkSide'].includes(symbolCount.symbol);
    return !isCounted
      ? `${symbolCount.count} net ${SYMBOL_WORDS[symbolCount.symbol][symbolCount.count === 1 ? 'singular' : 'plural']}`
      : describeSymbolCount(symbolCount);
  });
  // A roll of only light and dark dice cannot succeed or fail, so it is just the pips.
  if (!summary.hasOutcome) return `${details.join(', ')}.`;
  return details.length === 0
    ? `${headline}. Everything cancelled out.`
    : `${headline}. ${details.join(', ')}.`;
}
