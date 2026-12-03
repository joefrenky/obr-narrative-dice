/**
 * Like useState, but the value is also saved in this browser, so it is still there when the
 * page loads again. Storage can be missing or blocked, so every use is guarded, and a value
 * that cannot be read or saved just falls back to the starting value.
 */
import { useCallback, useState } from 'react';

/** Reads and decodes a saved value. The caller is trusted to ask for the type it saved. */
export function readStoredValue<Value>(storageKey: string, startingValue: Value): Value {
  try {
    const savedText = window.localStorage.getItem(storageKey);
    return savedText === null ? startingValue : (JSON.parse(savedText) as Value);
  } catch {
    return startingValue;
  }
}

/**
 * Gives the saved value and a function that changes and saves it, like useState does.
 * The saved value is read once, when the page loads.
 */
export function useStoredValue<Value>(
  storageKey: string,
  startingValue: Value,
): [Value, (newValue: Value) => void] {
  const [value, setValue] = useState<Value>(() => readStoredValue(storageKey, startingValue));

  const changeValue = useCallback(
    (newValue: Value) => {
      setValue(newValue);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(newValue));
      } catch {
        // Not being able to save is fine. The value still works until the page closes.
      }
    },
    [storageKey],
  );

  return [value, changeValue];
}
