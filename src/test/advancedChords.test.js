import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AdvancedChordsList } from '../components/AdvancedChordsList.jsx';
import { LookupMode } from '../components/LookupMode.jsx';
import {
  ADVANCED_CHORD_DEFAULT_ROOT,
  ADVANCED_CHORD_TYPES,
  ADVANCED_DEGREE_LABELS,
  ADVANCED_NOTE_GAP_SEC,
  advancedChordAudioSpecs,
  advancedChordRoot,
  advancedChordRows,
  advancedChordVoicing,
  advancedHighlightAt,
  advancedChordPlaybackPlan,
  miniKeyboardKeys,
} from '../lib/advancedChords.js';
import { lookupFromPick, lookupVoicing } from '../lib/chordLookup.js';
import { CHORD_FORMULAS } from '../lib/constants.js';
import { STRINGS } from '../lib/i18n.js';

const EXPECTED_DEGREES = {
  sus2: ['1', '2', '5'],
  add9: ['1', '3', '5', '9'],
  '9': ['1', '3', '5', '♭7', '9'],
  maj9: ['1', '3', '5', '7', '9'],
  m9: ['1', '♭3', '5', '♭7', '9'],
  m7b5: ['1', '♭3', '♭5', '♭7'],
  dim7: ['1', '♭3', '♭5', '♭♭7'],
  '7#9': ['1', '3', '5', '♭7', '♯9'],
};

describe('advanced chords list', () => {
  it('lists the eight confirmed qualities in order with matching degree formulas', () => {
    expect(ADVANCED_CHORD_TYPES).toEqual(['sus2', 'add9', '9', 'maj9', 'm9', 'm7b5', 'dim7', '7#9']);
    expect(ADVANCED_CHORD_DEFAULT_ROOT).toBe('D');
    expect(advancedChordRoot(null)).toBe('D');
    expect(advancedChordRoot('F#')).toBe('F#');
    for (const type of ADVANCED_CHORD_TYPES) {
      expect(ADVANCED_DEGREE_LABELS[type]).toEqual(EXPECTED_DEGREES[type]);
      expect(CHORD_FORMULAS[type].intervals).toHaveLength(EXPECTED_DEGREES[type].length);
    }
    expect(CHORD_FORMULAS.add9.intervals).toEqual([0, 4, 7, 14]);
    expect(CHORD_FORMULAS['9'].intervals).toEqual([0, 4, 7, 10, 14]);
    expect(CHORD_FORMULAS.maj9.intervals).toEqual([0, 4, 7, 11, 14]);
    expect(CHORD_FORMULAS.m9.intervals).toEqual([0, 3, 7, 10, 14]);
    expect(CHORD_FORMULAS['7#9'].intervals).toEqual([0, 4, 7, 10, 15]);
  });

  it('defaults to D and rebuilds every row from Lookup voicing when the root changes', () => {
    const inD = advancedChordRows(null);
    expect(inD.map((row) => row.type)).toEqual(ADVANCED_CHORD_TYPES);
    expect(inD.map((row) => row.name)).toEqual([
      'Dsus2', 'Dadd9', 'D9', 'Dmaj9', 'Dm9', 'Dm7b5', 'Ddim7', 'D7#9',
    ]);
    for (const row of inD) {
      expect(row.voicing).toEqual(lookupVoicing('D', row.type));
      expect(row.voicing).toEqual(lookupFromPick('D', row.type).voicing);
      expect(row.degrees).toEqual(EXPECTED_DEGREES[row.type]);
      expect(row.tones.map((tone) => tone.midi)).toEqual(row.voicing);
      expect(miniKeyboardKeys(row.voicing).some((key) => row.voicing.includes(key.midi))).toBe(true);
      for (const midi of row.voicing) {
        expect(miniKeyboardKeys(row.voicing).map((key) => key.midi)).toContain(midi);
      }
    }

    const inF = advancedChordRows('F');
    expect(inF.map((row) => row.name)).toEqual([
      'Fsus2', 'Fadd9', 'F9', 'Fmaj9', 'Fm9', 'Fm7b5', 'Fdim7', 'F7#9',
    ]);
    expect(inF.map((row) => row.degrees)).toEqual(inD.map((row) => row.degrees));
    for (const row of inF) {
      expect(row.root).toBe('F');
      expect(row.voicing).toEqual(lookupVoicing('F', row.type));
      expect(row.voicing).not.toEqual(advancedChordVoicing('D', row.type));
    }
  });

  it('plays each Lookup tone alone, then the chord together', () => {
    const voicing = lookupVoicing('D', 'maj9');
    const plan = advancedChordPlaybackPlan(voicing);
    expect(plan.map((step) => step.kind)).toEqual(['note', 'note', 'note', 'note', 'note', 'chord']);
    expect(plan.filter((step) => step.kind === 'note').map((step) => step.midi)).toEqual(voicing);
    expect(plan.at(-1).midis).toEqual(voicing);
    expect(plan.map((step) => step.offset)).toEqual([
      0,
      ADVANCED_NOTE_GAP_SEC,
      ADVANCED_NOTE_GAP_SEC * 2,
      ADVANCED_NOTE_GAP_SEC * 3,
      ADVANCED_NOTE_GAP_SEC * 4,
      ADVANCED_NOTE_GAP_SEC * 5,
    ]);

    const specs = advancedChordAudioSpecs(voicing);
    const noteSpecs = specs.slice(0, voicing.length);
    const chordSpecs = specs.slice(voicing.length);
    expect(noteSpecs.map((spec) => spec.midi)).toEqual(voicing);
    expect(noteSpecs.map((spec) => spec.offset)).toEqual(plan.slice(0, -1).map((step) => step.offset));
    expect(chordSpecs.map((spec) => spec.midi).sort((a, b) => a - b)).toEqual([...voicing].sort((a, b) => a - b));
    expect(chordSpecs[0].offset).toBe(plan.at(-1).offset);
    expect(chordSpecs.every((spec) => spec.offset >= plan.at(-1).offset)).toBe(true);

    expect(advancedHighlightAt(0, voicing.length)).toEqual({ phase: 'note', litCount: 1, soundingIndex: 0 });
    expect(advancedHighlightAt(ADVANCED_NOTE_GAP_SEC * 1000, voicing.length)).toEqual({
      phase: 'note', litCount: 2, soundingIndex: 1,
    });
    expect(advancedHighlightAt(ADVANCED_NOTE_GAP_SEC * 1000 * voicing.length, voicing.length)).toEqual({
      phase: 'chord', litCount: voicing.length, soundingIndex: -1,
    });
  });

  it('renders the D list inside Lookup without dropping existing Lookup controls', () => {
    const html = renderToStaticMarkup(createElement(LookupMode, {
      soundOn: false,
      pianoSound: 'acoustic',
      hidden: false,
    }));
    expect(html).toContain('data-testid="lookup-advanced"');
    expect(html).toContain('Advanced Chords');
    expect(html).toContain('data-testid="lookup-advanced-row-sus2"');
    expect(html).toContain('data-testid="lookup-advanced-row-add9"');
    expect(html).toContain('data-testid="lookup-advanced-row-9"');
    expect(html).toContain('data-testid="lookup-advanced-row-maj9"');
    expect(html).toContain('data-testid="lookup-advanced-row-m9"');
    expect(html).toContain('data-testid="lookup-advanced-row-m7b5"');
    expect(html).toContain('data-testid="lookup-advanced-row-dim7"');
    expect(html).toContain('data-testid="lookup-advanced-row-7#9"');
    expect(html).toContain('>Dsus2<');
    expect(html).toContain('>Dadd9<');
    expect(html).toContain('>D9<');
    expect(html).toContain('>Dmaj9<');
    expect(html).toContain('>Dm9<');
    expect(html).toContain('>Dm7b5<');
    expect(html).toContain('>Ddim7<');
    expect(html).toContain('>D7#9<');
    expect(html).toContain('>Sus2<');
    expect(html).toContain('>Add9<');
    expect(html).toContain('>9th<');
    expect(html).toContain('>Major 9th<');
    expect(html).toContain('>Minor 9th<');
    expect(html).toContain('>Half-diminished 7th<');
    expect(html).toContain('>Diminished 7th<');
    expect(html).toContain('>7♯9<');
    expect(html).toContain('♭♭7');
    expect(html).toContain('♯9');
    expect(html).toContain('data-testid="lookup-root-D"');
    expect(html).toContain('data-testid="lookup-quality-sus2"');
    expect(html).toContain('data-testid="lookup-symbol"');
    expect(html).toContain('data-testid="lookup-queue"');
    expect(html).toContain('data-testid="lookup-advanced-degree-sus2-0"');
    expect(STRINGS['zh-Hant']['lookup.advancedTitle']).toBe('進階和弦');
    expect(STRINGS['zh-Hans']['lookup.advancedTitle']).toBe('进阶和弦');
    expect(STRINGS['zh-Hant']['advancedChord.m7b5']).toBe('半減七和弦');
    expect(STRINGS['zh-Hans']['advancedChord.dim7']).toBe('减七和弦');

    const list = renderToStaticMarkup(createElement(AdvancedChordsList, {
      root: 'C',
      activeType: 'add9',
      highlight: { phase: 'note', litCount: 2, soundingIndex: 1 },
    }));
    expect(list).toContain('>Cadd9<');
    expect(list).toContain('data-phase="note"');
    expect(list).toContain('data-sounding="true"');
    expect(list).not.toContain('>Dadd9<');
  });
});
