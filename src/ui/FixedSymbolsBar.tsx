/**
 * Eight small buttons in the dice bar, one under the other, for adding symbols to the roll by hand,
 * such as the automatic advantage a talent gives, or a light or dark pip. Tap one to add a symbol
 * (the count shows next to the symbol), right-click it to remove one. The symbols are counted
 * together with the dice.
 */
import { SYMBOL_WORDS } from '../dice/describeResult';
import { FIXED_SYMBOL_ORDER } from '../dice/fixedSymbols';
import type { DieFace } from '../dice/dieTypes';
import { SymbolIcon } from './SymbolIcon';
import { withIndefiniteArticle } from './withIndefiniteArticle';

interface FixedSymbolsBarProps {
  fixedSymbols: DieFace;
  disabled: boolean;
  onChange: (symbol: keyof DieFace, change: number) => void;
}

/** The name of a symbol for a tooltip or a screen reader: "advantage", "light pip". */
function nameSymbol(symbol: keyof DieFace): string {
  const word = SYMBOL_WORDS[symbol].singular;
  return symbol === 'lightSide' || symbol === 'darkSide' ? `${word} pip` : word;
}

export function FixedSymbolsBar({ fixedSymbols, disabled, onChange }: FixedSymbolsBarProps) {
  return (
    <div className="dice-bar-group fixed-symbols" role="group" aria-label="Added symbols">
      {FIXED_SYMBOL_ORDER.map((symbol) => (
        <button
          key={symbol}
          type="button"
          className={
            fixedSymbols[symbol] > 0
              ? 'fixed-symbol-button fixed-symbol-active'
              : 'fixed-symbol-button'
          }
          title={`Add ${withIndefiniteArticle(nameSymbol(symbol))} (right-click to remove one)`}
          aria-label={
            fixedSymbols[symbol] > 0
              ? `Add one ${nameSymbol(symbol)}, ${fixedSymbols[symbol]} added`
              : `Add one ${nameSymbol(symbol)}`
          }
          disabled={disabled}
          onClick={() => onChange(symbol, 1)}
          // Right-click removes one, like on the dice.
          onContextMenu={(event) => {
            event.preventDefault();
            onChange(symbol, -1);
          }}
        >
          <SymbolIcon symbol={symbol} size={18} />
          {fixedSymbols[symbol] > 0 && (
            <span className="fixed-symbol-count">{fixedSymbols[symbol]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
