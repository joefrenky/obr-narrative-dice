/**
 * The message that carries a finished roll from one player to everyone else.
 *
 * Messages come over the network from other people's browsers, so nothing in
 * one can be trusted. `readRollMessage` checks every part and rebuilds the
 * faces and the summary itself, instead of believing what the sender wrote.
 */
import { DIE_FACES, DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import type { DieFace, DieKind, RollSummary, SingleDieRoll } from '../dice/dieTypes';
import { createNoFixedSymbols, readFixedSymbols } from '../dice/fixedSymbols';
import { summarizeRoll } from '../dice/summarizeRoll';

/** What is sent over the network. Only the die kinds and the face that landed up. */
interface RollMessage {
  /** A name that is different for every roll, so the same roll is never listed twice. */
  rollId: string;
  /** When the roll finished, in milliseconds since 1970. */
  rolledAt: number;
  playerId: string;
  playerName: string;
  /** The player's color in Owlbear, for example "#ff8800". */
  playerColor: string;
  /** One entry per die. */
  dice: { dieKind: DieKind; faceIndex: number }[];
  /** Symbols the roller added by hand. Left out by older versions, which means none. */
  fixedSymbols: DieFace;
}

/** A roll as shown in the shared log. */
export interface SharedRoll {
  rollId: string;
  rolledAt: number;
  playerId: string;
  playerName: string;
  playerColor: string;
  rolls: SingleDieRoll[];
  /** Symbols the roller added by hand, which count with the dice in the summary. */
  fixedSymbols: DieFace;
  summary: RollSummary;
  /** True when the roller is a GM. The background page works this out, the sender cannot claim it. */
  isFromGameMaster: boolean;
  /** True for a GM's hidden roll, which only shows in that GM's own log. */
  isGameMasterOnly: boolean;
}

/** Who rolled. */
export interface RollingPlayer {
  playerId: string;
  playerName: string;
  playerColor: string;
}

/** No pool is bigger than this, so a message with more dice is thrown away. */
const MOST_DICE_IN_A_ROLL = 60;

/** Names are cut to this many letters, so one player cannot fill the log. */
const LONGEST_PLAYER_NAME = 40;

/** The color to use when a message has no usable color. */
const FALLBACK_PLAYER_COLOR = '#888888';

/** How many rolls the shared log keeps. */
const MOST_ROLLS_IN_LOG = 50;

/** Makes a name that is different every time. */
function createRollId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Builds the message for a roll that has just finished. */
export function createRollMessage(
  player: RollingPlayer,
  rolls: SingleDieRoll[],
  fixedSymbols: DieFace = createNoFixedSymbols(),
  rolledAt: number = Date.now(),
): RollMessage {
  return {
    rollId: createRollId(),
    rolledAt,
    ...player,
    dice: rolls.map((roll) => ({ dieKind: roll.dieKind, faceIndex: roll.faceIndex })),
    fixedSymbols,
  };
}

/** True for a plain object, so its parts can be looked at safely. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** True when the text looks like a color such as "#fa0" or "#ff8800". */
function isHexColor(text: unknown): text is string {
  return typeof text === 'string' && /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(text);
}

/**
 * Checks a message received from the network and turns it into a roll for the log.
 * Returns null when anything is wrong with it.
 */
export function readRollMessage(received: unknown): SharedRoll | null {
  if (!isPlainObject(received)) return null;
  const { rollId, rolledAt, playerId, playerName, playerColor, dice } = received;
  const fixedSymbols = readFixedSymbols(received.fixedSymbols);
  if (!fixedSymbols) return null;

  if (typeof rollId !== 'string' || rollId === '' || rollId.length > 80) return null;
  if (typeof rolledAt !== 'number' || !Number.isFinite(rolledAt)) return null;
  if (typeof playerId !== 'string' || playerId.length > 200) return null;
  if (typeof playerName !== 'string') return null;
  if (!Array.isArray(dice) || dice.length === 0 || dice.length > MOST_DICE_IN_A_ROLL) return null;

  const rolls: SingleDieRoll[] = [];
  for (const sentDie of dice as unknown[]) {
    if (!isPlainObject(sentDie)) return null;
    const { dieKind, faceIndex } = sentDie;
    if (!DIE_KINDS_IN_ORDER.some((knownKind) => knownKind === dieKind)) return null;
    // After the check above, the kind is one we know. Look the face up ourselves.
    const knownKind = dieKind as DieKind;
    if (typeof faceIndex !== 'number' || !Number.isInteger(faceIndex)) return null;
    const face = DIE_FACES[knownKind][faceIndex];
    if (face === undefined) return null;
    rolls.push({ dieKind: knownKind, faceIndex, face });
  }

  return {
    rollId,
    rolledAt,
    playerId,
    playerName: playerName.trim().slice(0, LONGEST_PLAYER_NAME) || 'Player',
    playerColor: isHexColor(playerColor) ? playerColor : FALLBACK_PLAYER_COLOR,
    rolls,
    fixedSymbols,
    summary: summarizeRoll(rolls, fixedSymbols),
    // The roller's role is not something a message can be trusted to say. The page that
    // receives the message looks it up and fills these in.
    isFromGameMaster: false,
    isGameMasterOnly: false,
  };
}

/**
 * Adds a roll to the top of the log. A roll that is already in the log is
 * ignored, and the log never grows past the limit.
 */
export function addRollToLog(
  log: SharedRoll[],
  newRoll: SharedRoll,
  mostRolls: number = MOST_ROLLS_IN_LOG,
): SharedRoll[] {
  if (log.some((loggedRoll) => loggedRoll.rollId === newRoll.rollId)) return log;
  return [newRoll, ...log].slice(0, mostRolls);
}
