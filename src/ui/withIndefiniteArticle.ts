/**
 * Puts "a" or "an" in front of a word, for tooltips such as "Add an advantage" and "Add a threat".
 * It goes by the first letter, which is right for every symbol name we have.
 */
export function withIndefiniteArticle(word: string): string {
  return /^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`;
}
