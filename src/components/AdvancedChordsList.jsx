import { MiniKeyboard } from './MiniKeyboard.jsx';
import { advancedChordRows } from '../lib/advancedChords.js';
import { useI18n } from '../hooks/useI18n.jsx';

const ROW_COLORS = [
  '#E8C36A',
  '#7EB6E8',
  '#B39DDB',
  '#7ADCC8',
  '#E0B089',
  '#E39AAA',
  '#D7A6E8',
  '#6FCFC3',
];

function litMidisFor(row, highlight) {
  if (!row || !highlight || highlight.phase === 'idle') return new Set();
  return new Set(row.voicing.slice(0, highlight.litCount));
}

export function AdvancedChordsList({
  root,
  activeType = null,
  highlight = null,
  onPlayRow,
}) {
  const { t } = useI18n();
  const rows = advancedChordRows(root);

  return (
    <section className="mt-1 mb-3" data-testid="lookup-advanced" aria-label={t('lookup.advancedTitle')}>
      <div className="text-[10px] text-slate-500 uppercase tracking-[0.25em] mb-1.5 font-semibold">
        {t('lookup.advancedTitle')}
      </div>
      <p className="text-[11px] text-slate-500 leading-snug mb-2">{t('lookup.advancedHint')}</p>
      <div className="flex flex-col gap-1.5" role="list">
        {rows.map((row, rowIndex) => {
          const active = activeType === row.type;
          const rowHighlight = active ? highlight : null;
          const lit = litMidisFor(row, rowHighlight);
          const soundingMidi = rowHighlight?.phase === 'note'
            ? row.voicing[rowHighlight.soundingIndex]
            : null;
          const color = ROW_COLORS[rowIndex % ROW_COLORS.length];
          return (
            <button
              key={row.type}
              type="button"
              role="listitem"
              data-testid={`lookup-advanced-row-${row.type}`}
              data-root={row.root}
              data-symbol={row.name}
              data-phase={rowHighlight?.phase || 'idle'}
              aria-label={t('lookup.advancedPlay', { name: row.name })}
              onClick={() => onPlayRow?.(row)}
              className="w-full text-left rounded-xl px-2 py-1.5 touch-none active:scale-[0.99]"
              style={{
                background: active
                  ? 'linear-gradient(135deg, rgba(240,208,128,0.16), rgba(255,255,255,0.03))'
                  : 'rgba(255,255,255,0.025)',
                border: `1px solid ${active ? 'rgba(240,208,128,0.4)' : 'rgba(255,255,255,0.05)'}`,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <MiniKeyboard
                  voicing={row.voicing}
                  litMidis={lit}
                  soundingMidi={soundingMidi}
                  color={color}
                />
                <div
                  className="flex flex-wrap gap-0.5 min-w-0 flex-1"
                  data-testid={`lookup-advanced-degrees-${row.type}`}
                >
                  {row.degrees.map((degree, index) => {
                    const isLit = Boolean(rowHighlight && index < rowHighlight.litCount);
                    const isSounding = rowHighlight?.phase === 'note' && rowHighlight.soundingIndex === index;
                    return (
                      <span
                        key={`${row.type}-${degree}-${index}`}
                        data-testid={`lookup-advanced-degree-${row.type}-${index}`}
                        data-lit={isLit ? 'true' : undefined}
                        data-sounding={isSounding ? 'true' : undefined}
                        className="inline-flex items-center justify-center min-w-[1.15rem] px-1 py-0.5 rounded-full text-[10px] font-semibold leading-none"
                        style={{
                          background: isSounding
                            ? '#FFE7A8'
                            : isLit
                              ? color
                              : 'rgba(255,255,255,0.04)',
                          color: isSounding || isLit ? '#12141C' : '#8B93B0',
                          border: `1px solid ${isLit ? 'transparent' : 'rgba(255,255,255,0.06)'}`,
                        }}
                      >
                        {degree}
                      </span>
                    );
                  })}
                </div>
                <div className="shrink-0 text-right min-w-[4.5rem]">
                  <div className="text-[12px] font-semibold text-slate-100 leading-tight">
                    {t(row.nameKey)}
                  </div>
                  <div
                    className="text-[10px] text-slate-400 leading-tight"
                    data-testid={`lookup-advanced-symbol-${row.type}`}
                  >
                    {row.name}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
