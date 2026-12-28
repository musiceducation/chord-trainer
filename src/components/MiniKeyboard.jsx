import { miniKeyboardKeys } from '../lib/advancedChords.js';

export function MiniKeyboard({
  voicing,
  litMidis,
  soundingMidi = null,
  color = '#7ADCC8',
}) {
  const keys = miniKeyboardKeys(voicing);
  const whites = keys.filter((key) => !key.isBlack);
  const chord = new Set(voicing || []);
  const lit = litMidis instanceof Set ? litMidis : new Set(litMidis || []);

  const keyFill = (midi, isBlack) => {
    if (soundingMidi === midi) return isBlack ? '#F0D080' : '#FFE7A8';
    if (lit.has(midi)) return isBlack ? color : color;
    if (chord.has(midi)) return isBlack ? `${color}99` : `${color}66`;
    return isBlack ? '#15171F' : '#E8E4DA';
  };

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-md"
      style={{ width: 78, height: 36, background: '#0B0D14' }}
      aria-hidden="true"
      data-testid="mini-keyboard"
    >
      <div className="absolute inset-0 flex">
        {whites.map((key) => (
          <div
            key={key.midi}
            data-midi={key.midi}
            data-lit={lit.has(key.midi) ? 'true' : undefined}
            data-sounding={soundingMidi === key.midi ? 'true' : undefined}
            className="flex-1"
            style={{
              background: keyFill(key.midi, false),
              borderRight: '1px solid rgba(0,0,0,0.28)',
              boxShadow: soundingMidi === key.midi ? 'inset 0 -4px 0 rgba(0,0,0,0.12)' : undefined,
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 flex pointer-events-none">
        {whites.map((wk, index) => {
          const blackKey = keys.find((key) => key.isBlack && key.midi === wk.midi + 1);
          const isLast = index === whites.length - 1;
          if (!blackKey || isLast) return <div key={wk.midi} className="flex-1" />;
          return (
            <div key={wk.midi} className="flex-1 relative">
              <div
                data-midi={blackKey.midi}
                data-lit={lit.has(blackKey.midi) ? 'true' : undefined}
                data-sounding={soundingMidi === blackKey.midi ? 'true' : undefined}
                className="absolute rounded-b-sm"
                style={{
                  width: '68%',
                  height: '58%',
                  right: '-34%',
                  top: 0,
                  background: keyFill(blackKey.midi, true),
                  border: '1px solid rgba(0,0,0,0.7)',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
