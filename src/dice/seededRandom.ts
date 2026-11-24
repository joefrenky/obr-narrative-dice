/**
 * A random number generator that you can start from a known "seed".
 *
 * The same seed always produces the same sequence of numbers. Tests use this
 * so a statistical check gives the same answer every run instead of failing
 * once in a while by bad luck.
 */
import type { RandomNumberGenerator } from './dieTypes';

/**
 * Creates a repeatable random number generator (the "mulberry32" method).
 * Each call to the returned function gives a number from 0 up to (but not including) 1.
 */
export function createSeededRandomNumberGenerator(seed: number): RandomNumberGenerator {
  let state = seed >>> 0;

  return () => {
    // These steps scramble the state so the output looks random.
    state = (state + 0x6d2b79f5) >>> 0;
    let scrambled = state;
    scrambled = Math.imul(scrambled ^ (scrambled >>> 15), scrambled | 1);
    scrambled ^= scrambled + Math.imul(scrambled ^ (scrambled >>> 7), scrambled | 61);
    return ((scrambled ^ (scrambled >>> 14)) >>> 0) / 4294967296;
  };
}
