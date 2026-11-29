/**
 * Dice sounds. The recorded sounds (from Owlbear Rodeo's dice roller, see the README's sound credits)
 * play once they have loaded. Until then, and if they cannot be loaded, the sounds below play
 * instead: short bursts of noise made up on the spot with the browser's audio tools.
 *
 * Every time a die hits something we play a very short burst of filtered
 * noise. What it hits changes how it sounds (a dull thump on the tray floor,
 * a sharper knock on the wooden wall, a light click on another die), and how
 * hard it hits changes how loud it is.
 */

/** What a die can hit. */
type SoundSurface = 'dice' | 'wood' | 'leather';

/** How one kind of hit sounds. */
interface ImpactSoundRecipe {
  /** The kind of filter shaping the noise. */
  filterType: BiquadFilterType;
  /** The filter's middle pitch in hertz: higher sounds sharper. */
  filterHertz: number;
  /** How narrow the filter is: higher rings more. */
  filterSharpness: number;
  /** How quickly the sound fades away, in seconds. */
  fadeSeconds: number;
  /** How loud this surface is compared with the others. */
  loudness: number;
}

const IMPACT_SOUND_RECIPES: Record<SoundSurface, ImpactSoundRecipe> = {
  // The leather floor: a dull, short thump.
  leather: {
    filterType: 'lowpass',
    filterHertz: 700,
    filterSharpness: 0.8,
    fadeSeconds: 0.07,
    loudness: 0.7,
  },
  // The wooden wall: a sharper, ringing knock.
  wood: {
    filterType: 'bandpass',
    filterHertz: 1500,
    filterSharpness: 4,
    fadeSeconds: 0.09,
    loudness: 0.9,
  },
  // Another die: a light click.
  dice: {
    filterType: 'bandpass',
    filterHertz: 3200,
    filterSharpness: 3,
    fadeSeconds: 0.05,
    loudness: 0.6,
  },
};

/** Hits slower than this are too soft to bother making a sound for. */
const QUIETEST_IMPACT_SPEED = 0.12;

/** Hits this fast or faster play at full volume. */
const LOUDEST_IMPACT_SPEED = 2;

/** The least time between two sounds, in seconds, so a pile of dice does not turn into a buzz. */
const SECONDS_BETWEEN_SOUNDS = 0.04;

/** How long the stored noise lasts, in seconds. Each sound uses a short piece of it. */
const NOISE_SECONDS = 0.5;

/** How loud the sounds are overall. */
const MASTER_VOLUME = 0.5;

/** How loud a hit is, from 0 (silent) to 1 (full), for how fast the die was moving when it hit. */
export function calculateImpactVolume(impactSpeed: number): number {
  if (impactSpeed < QUIETEST_IMPACT_SPEED) return 0;
  return Math.min(impactSpeed / LOUDEST_IMPACT_SPEED, 1);
}

/** Gets the recipe for a surface. */
export function getImpactSoundRecipe(surface: SoundSurface): ImpactSoundRecipe {
  return IMPACT_SOUND_RECIPES[surface];
}

/**
 * Works out what a die hit from the tag its body carries.
 * Anything unknown counts as the soft floor.
 */
export function readSoundSurface(bodyTag: unknown): SoundSurface {
  if (typeof bodyTag === 'object' && bodyTag !== null && 'material' in bodyTag) {
    const material = (bodyTag as { material: unknown }).material;
    if (material === 'dice' || material === 'wood' || material === 'leather') return material;
  }
  return 'leather';
}

let audioContext: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isSoundOn = true;
let lastSoundTime = 0;

/** Turns the dice sounds on or off. */
export function setDiceSoundOn(turnOn: boolean) {
  isSoundOn = turnOn;
}

/**
 * Recorded sounds from the Savage Worlds Dice roller (GPL-3.0, see the README for credit).
 * Vite turns every file in the sounds folder into a web address. The file names are the
 * surface and a number, for example "wood-02.mp3", and "shake.mp3" for the shaking dice.
 */
const SOUND_FILE_ADDRESSES = import.meta.glob('../assets/sounds/*.mp3', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** The recorded impact sounds for each surface, once they have loaded. */
const recordedImpactSounds: Record<SoundSurface, AudioBuffer[]> = {
  dice: [],
  wood: [],
  leather: [],
};
/** Which recording to play next on each surface, so the same one does not play twice in a row. */
const nextRecordingNumber: Record<SoundSurface, number> = { dice: 0, wood: 0, leather: 0 };
let recordedShakeSound: AudioBuffer | null = null;
let hasStartedLoadingRecordings = false;

/** Loads and decodes the recorded sounds. Until they are ready, the generated sounds play instead. */
function loadRecordedSounds(context: AudioContext) {
  if (hasStartedLoadingRecordings) return;
  hasStartedLoadingRecordings = true;

  for (const [filePath, address] of Object.entries(SOUND_FILE_ADDRESSES)) {
    const fileName = filePath.split('/').pop()?.replace('.mp3', '') ?? '';
    const surface = fileName.split('-')[0];
    void fetch(address)
      .then((response) => response.arrayBuffer())
      .then((bytes) => context.decodeAudioData(bytes))
      .then((buffer) => {
        if (fileName === 'shake') recordedShakeSound = buffer;
        else if (surface === 'dice' || surface === 'wood' || surface === 'leather') {
          recordedImpactSounds[surface].push(buffer);
        }
      })
      // A sound that fails to load is not a problem: the generated sound is used instead.
      .catch(() => undefined);
  }
}

/**
 * Gets the audio ready. Browsers only allow sound after the person has
 * tapped something, so call this from a tap or click (the Roll button does).
 */
export function prepareDiceSounds() {
  if (typeof AudioContext === 'undefined') return;
  audioContext ??= new AudioContext();
  if (audioContext.state === 'suspended') void audioContext.resume();
  loadRecordedSounds(audioContext);

  if (!noiseBuffer) {
    // A little burst of random noise that every sound is cut from.
    noiseBuffer = audioContext.createBuffer(
      1,
      Math.floor(audioContext.sampleRate * NOISE_SECONDS),
      audioContext.sampleRate,
    );
    const noise = noiseBuffer.getChannelData(0);
    for (let sampleNumber = 0; sampleNumber < noise.length; sampleNumber++) {
      noise[sampleNumber] = Math.random() * 2 - 1;
    }
  }
}

/** Plays the sound of a die hitting a surface at the given speed. */
export function playImpactSound(surface: SoundSurface, impactSpeed: number) {
  if (!isSoundOn || !audioContext || !noiseBuffer || audioContext.state !== 'running') return;

  const volume = calculateImpactVolume(impactSpeed);
  if (volume === 0) return;

  const now = audioContext.currentTime;
  if (now - lastSoundTime < SECONDS_BETWEEN_SOUNDS) return;
  lastSoundTime = now;

  // Use a recording when there is one, going through them in turn.
  const recordings = recordedImpactSounds[surface];
  if (recordings.length > 0) {
    const recordingNumber = nextRecordingNumber[surface] % recordings.length;
    nextRecordingNumber[surface] = recordingNumber + 1;
    const recordedSource = audioContext.createBufferSource();
    recordedSource.buffer = recordings[recordingNumber] ?? null;
    const recordedLoudness = audioContext.createGain();
    recordedLoudness.gain.value = volume;
    recordedSource.connect(recordedLoudness).connect(audioContext.destination);
    recordedSource.start(now);
    return;
  }

  const recipe = getImpactSoundRecipe(surface);

  const source = audioContext.createBufferSource();
  source.buffer = noiseBuffer;

  const filter = audioContext.createBiquadFilter();
  filter.type = recipe.filterType;
  filter.frequency.value = recipe.filterHertz;
  filter.Q.value = recipe.filterSharpness;

  // Starts at full volume and fades away quickly.
  const fade = audioContext.createGain();
  fade.gain.setValueAtTime(volume * recipe.loudness * MASTER_VOLUME, now);
  fade.gain.exponentialRampToValueAtTime(0.0001, now + recipe.fadeSeconds);

  source.connect(filter).connect(fade).connect(audioContext.destination);
  // Each sound starts at a different spot in the noise, so they do not all sound the same.
  source.start(now, Math.random() * (NOISE_SECONDS - recipe.fadeSeconds), recipe.fadeSeconds);
}

/** How hard the two clicks of the roll notification sound are, which sets how quiet they are. */
const NOTIFICATION_IMPACT_SPEED = 0.7;
/** The time between the two clicks of the roll notification sound, in milliseconds. */
const NOTIFICATION_CLICK_GAP_MILLISECONDS = 110;

/**
 * A quiet cue that another player rolled: two light dice clicks. The roll log page has no
 * Roll button to tap, so this asks the browser to allow sound itself. If the browser says no,
 * nothing plays, which is fine.
 */
export async function playRollNotificationSound() {
  if (!isSoundOn || typeof AudioContext === 'undefined') return;
  prepareDiceSounds();
  await audioContext?.resume().catch(() => undefined);

  playImpactSound('dice', NOTIFICATION_IMPACT_SPEED);
  window.setTimeout(
    () => playImpactSound('dice', NOTIFICATION_IMPACT_SPEED),
    NOTIFICATION_CLICK_GAP_MILLISECONDS,
  );
}

/** A shake sound that is playing right now. */
interface RunningShakeSound {
  /** Makes the shake faster and louder as the throw charges. Charge goes from 0 to 1. */
  update: (charge: number) => void;
  stop: () => void;
}

let runningShakeSound: RunningShakeSound | null = null;

/** How loud the generated shake is, before the master volume. */
const SHAKE_BASE_LOUDNESS = 0.12;

/** How loud the recorded shake is, and how fast it is played, before it charges up. */
const RECORDED_SHAKE_LOUDNESS = 0.55;
const RECORDED_SHAKE_SPEED = 0.8;
/** At full charge the recorded shake plays this much faster and louder. */
const CHARGED_SHAKE_SPEED_BOOST = 0.4;
const CHARGED_SHAKE_LOUDNESS_BOOST = 0.35;

/** Plays the recorded shake in a loop. */
function startRecordedShake(context: AudioContext, recording: AudioBuffer): RunningShakeSound {
  const source = context.createBufferSource();
  source.buffer = recording;
  source.loop = true;
  source.playbackRate.value = RECORDED_SHAKE_SPEED;
  const loudness = context.createGain();
  loudness.gain.value = RECORDED_SHAKE_LOUDNESS;
  source.connect(loudness).connect(context.destination);
  source.start();

  return {
    update(charge) {
      const now = context.currentTime;
      source.playbackRate.setTargetAtTime(
        RECORDED_SHAKE_SPEED + charge * CHARGED_SHAKE_SPEED_BOOST,
        now,
        0.05,
      );
      loudness.gain.setTargetAtTime(
        RECORDED_SHAKE_LOUDNESS + charge * CHARGED_SHAKE_LOUDNESS_BOOST,
        now,
        0.05,
      );
    },
    stop: () => source.stop(),
  };
}

/** Makes a shake sound from noise that rattles. Used until the recording has loaded. */
function startGeneratedShake(context: AudioContext, noise: AudioBuffer): RunningShakeSound {
  const noiseSource = context.createBufferSource();
  noiseSource.buffer = noise;
  noiseSource.loop = true;

  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2800;
  filter.Q.value = 0.8;

  // The loudness goes up and down quickly, which makes the noise rattle.
  const loudness = context.createGain();
  loudness.gain.value = SHAKE_BASE_LOUDNESS * MASTER_VOLUME;
  const rattleWobble = context.createOscillator();
  rattleWobble.type = 'square';
  rattleWobble.frequency.value = 10;
  const rattleDepth = context.createGain();
  rattleDepth.gain.value = SHAKE_BASE_LOUDNESS * MASTER_VOLUME * 0.9;
  rattleWobble.connect(rattleDepth).connect(loudness.gain);

  noiseSource.connect(filter).connect(loudness).connect(context.destination);
  noiseSource.start();
  rattleWobble.start();

  return {
    update(charge) {
      const now = context.currentTime;
      rattleWobble.frequency.setTargetAtTime(10 + charge * 14, now, 0.05);
      noiseSource.playbackRate.setTargetAtTime(1 + charge * 0.5, now, 0.05);
      loudness.gain.setTargetAtTime(SHAKE_BASE_LOUDNESS * MASTER_VOLUME * (1 + charge), now, 0.05);
    },
    stop() {
      noiseSource.stop();
      rattleWobble.stop();
    },
  };
}

/** Starts the sound of dice being shaken in a hand. Call stopShakeSound() to end it. */
export function startShakeSound() {
  if (runningShakeSound) return;
  if (!isSoundOn || !audioContext || !noiseBuffer || audioContext.state !== 'running') return;

  runningShakeSound = recordedShakeSound
    ? startRecordedShake(audioContext, recordedShakeSound)
    : startGeneratedShake(audioContext, noiseBuffer);
}

/** Makes the shake faster and louder as the throw charges. Charge goes from 0 to 1. */
export function updateShakeSound(charge: number) {
  runningShakeSound?.update(charge);
}

/** Stops the shake sound, if it is playing. */
export function stopShakeSound() {
  runningShakeSound?.stop();
  runningShakeSound = null;
}
