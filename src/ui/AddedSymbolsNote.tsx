/**
 * A small label at the top of the tray, under the clear cross, that lists the symbols added by hand
 * while the setup waits to be rolled. It only shows them, it is not a button. Once the dice are
 * thrown it goes away, because the result lists the symbols together with the dice.
 */
import { SYMBOL_WORDS } from '../dice/describeResult';
import { FIXED_SYMBOL_ORDER } from '../dice/fixedSymbols';
import type { DieFace } from '../dice/dieTypes';
import { SymbolIcon } from './SymbolIcon';

interface AddedSymbolsNoteProps {
  fixedSymbols: DieFace;
}

export function AddedSymbolsNote({ fixedSymbols }: AddedSymbolsNoteProps) {
  const addedSymbols = FIXED_SYMBOL_ORDER.filter((symbol) => fixedSymbols[symbol] > 0);

  return (
    <ul className="added-symbols-note" aria-label="Added symbols">
      {addedSymbols.map((symbol) => (
        <li key={symbol} aria-label={`${fixedSymbols[symbol]} ${SYMBOL_WORDS[symbol].singular}`}>
          <SymbolIcon symbol={symbol} size={16} />
          <span aria-hidden="true">{fixedSymbols[symbol]}</span>
        </li>
      ))}
    </ul>
  );
}
