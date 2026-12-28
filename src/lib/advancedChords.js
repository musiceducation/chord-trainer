import { lookupFromPick, lookupVoicing } from './chordLookup.js';
import { ALL_KEYS, FULL_END, FULL_START, NOTE_TO_PC } from './constants.js';

/** Teaching list inside Lookup. Order matches the confirmed product list. */
export const ADVANCED_CHORD_TYPES = ['sus2', 'add9', '9', 'maj9', 'm9', 'm7b5', 'dim7', '7#9'];

export const ADVANCED_CHORD_DEFAULT_ROOT = 'D';

/** Gap between arpeggio attacks, and between the last note and the full chord. */
export const ADVANCED_NOTE_GAP_MS = 420;
export const ADVANCED_NOTE_GAP_SEC = ADVANCED_NOTE_GAP_MS / 1000;

export const ADVANCED_DEGREE_LABELS = {
  sus2: ['1', '2', '5'],
  add9: ['1', '3', '5', '9'],
  '9': ['1', '3', '5', '♭7', '9'],
  maj9: ['1', '3', '5', '7', '9'],
  m9: ['1', '♭3', '5', '♭7', '9'],
  m7b5: ['1', '♭3', '♭5', '♭7'],
  dim7: ['1', '♭3', '♭5', '♭♭7'],
  '7#9': ['1', '3', '5', '♭7', '♯9'],
};

export const ADVANCED_CHORD_NAME_KEYS = {
  sus2: 'advancedChord.sus2',
  add9: 'advancedChord.add9',
  '9': 'advancedChord.ninth',
  maj9: 'advancedChord.maj9',
  m9: 'advancedChord.m9',
  m7b5: 'advancedChord.m7b5',
  dim7: 'advancedChord.dim7',
  '7#9': 'advancedChord.sevenSharp9',
};

export function advancedChordRoot(lookupRoot) {
  if (lookupRoot && Object.prototype.hasOwnProperty.call(NOTE_TO_PC, lookupRoot)) {
    return lookupRoot;
  }
  return ADVANCED_CHORD_DEFAULT_ROOT;
}

export function advancedDegreeLabels(type) {
  return ADVANCED_DEGREE_LABELS[type] ? ADVANCED_DEGREE_LABELS[type].slice() : [];
}

/**
 * One Lookup row: existing formula voicing, degree labels, and chord symbol.
 * Degrees stay in formula order so they line up with `lookupVoicing`.
 */
export function advancedChordRow(root, type) {
  const resolvedRoot = advancedChordRoot(root);
  if (!ADVANCED_CHORD_TYPES.includes(type)) return null;
  const found = lookupFromPick(resolvedRoot, type);
  if (!found.ok) return null;
  const degrees = advancedDegreeLabels(type);
  const voicing = found.voicing.slice();
  if (degrees.length !== voicing.length) return null;
  return {
    root: resolvedRoot,
    type,
    name: found.name,
    degrees,
    voicing,
    tones: voicing.map((midi, index) => ({ midi, degree: degrees[index] })),
    nameKey: ADVANCED_CHORD_NAME_KEYS[type],
  };
}

export function advancedChordRows(root) {
  const resolvedRoot = advancedChordRoot(root);
  return ADVANCED_CHORD_TYPES.map((type) => advancedChordRow(resolvedRoot, type)).filter(Boolean);
}

/**
 * Mini-keyboard window that contains every sounded MIDI, padded to white keys.
 * Compound 9ths stay visible because the window follows the actual voicing.
 */
export function miniKeyboardKeys(midis) {
  const notes = (midis || []).filter((midi) => Number.isFinite(midi));
  if (!notes.length) return [];
  let start = Math.min(...notes);
  let end = Math.max(...notes);
  const keyAt = (midi) => ALL_KEYS.find((key) => key.midi === midi);
  while (start > FULL_START && keyAt(start)?.isBlack) start -= 1;
  while (end < FULL_END && keyAt(end)?.isBlack) end += 1;
  if (!keyAt(start) || keyAt(start).isBlack) {
    start = Math.max(FULL_START, start - 1);
  }
  if (!keyAt(end) || keyAt(end).isBlack) {
    end = Math.min(FULL_END, end + 1);
  }
  return ALL_KEYS.filter((key) => key.midi >= start && key.midi <= end);
}

/**
 * Playback plan: each voicing tone alone, in Lookup order, then the chord together.
 * Offsets are seconds so the piano engine can schedule them on the audio clock.
 */
export function advancedChordPlaybackPlan(voicing, gapSec = ADVANCED_NOTE_GAP_SEC) {
  const notes = Array.isArray(voicing) ? voicing.filter((midi) => Number.isFinite(midi)) : [];
  const gap = Number.isFinite(gapSec) && gapSec > 0 ? gapSec : ADVANCED_NOTE_GAP_SEC;
  const steps = notes.map((midi, index) => ({
    kind: 'note',
    index,
    midi,
    offset: index * gap,
  }));
  if (notes.length) {
    steps.push({
      kind: 'chord',
      midis: notes.slice(),
      offset: notes.length * gap,
    });
  }
  return steps;
}

export function advancedChordAudioSpecs(voicing, {
  gapSec = ADVANCED_NOTE_GAP_SEC,
  noteSustain = 3.0,
  noteGain = 0.78,
  chordSustain = 3.5,
  chordGain = 0.4,
  strum = 0.015,
} = {}) {
  const plan = advancedChordPlaybackPlan(voicing, gapSec);
  const specs = [];
  for (const step of plan) {
    if (step.kind === 'note') {
      specs.push({
        midi: step.midi,
        offset: step.offset,
        sustain: noteSustain,
        gain: noteGain,
      });
    } else if (step.kind === 'chord') {
      const sorted = [...step.midis].sort((a, b) => a - b);
      sorted.forEach((midi, index) => {
        specs.push({
          midi,
          offset: step.offset + index * strum,
          sustain: chordSustain,
          gain: chordGain,
        });
      });
    }
  }
  return specs;
}

/**
 * Highlight state from elapsed milliseconds since the tap.
 * Notes accumulate; after the last gap the full chord stays lit.
 */
export function advancedHighlightAt(elapsedMs, toneCount, gapMs = ADVANCED_NOTE_GAP_MS) {
  const count = Number.isInteger(toneCount) && toneCount > 0 ? toneCount : 0;
  if (!count) return { phase: 'idle', litCount: 0, soundingIndex: -1 };
  const gap = Number.isFinite(gapMs) && gapMs > 0 ? gapMs : ADVANCED_NOTE_GAP_MS;
  const elapsed = Number.isFinite(elapsedMs) ? elapsedMs : 0;
  if (elapsed < 0) return { phase: 'idle', litCount: 0, soundingIndex: -1 };
  const chordAt = count * gap;
  if (elapsed < chordAt) {
    const index = Math.min(count - 1, Math.floor(elapsed / gap));
    return { phase: 'note', litCount: index + 1, soundingIndex: index };
  }
  return { phase: 'chord', litCount: count, soundingIndex: -1 };
}

/** Same voicing Lookup already plays for this root and quality. */
export function advancedChordVoicing(root, type) {
  return lookupVoicing(advancedChordRoot(root), type);
}
