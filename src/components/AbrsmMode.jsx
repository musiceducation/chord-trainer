import { useState, useEffect, useRef, useCallback } from 'react';
import { Check, SkipForward, Sparkles, Lightbulb } from 'lucide-react';
import { AnswerSurface } from './AnswerSurface.jsx';
import { RomanFigure } from './RomanFigure.jsx';
import { ActionButton } from './motion/ActionButton.jsx';
import { usePiano } from '../hooks/usePiano.js';
import { useTimeoutCleanup } from '../hooks/useTimeoutCleanup.js';
import {
  ABRSM5_MODE_FILTERS,
  ROMAN_TIERS,
  generateAbrsmQuestion,
} from '../lib/abrsm.js';
import { romanPlayIsCorrect } from '../lib/chords.js';
import { FULL_END, FULL_START } from '../lib/constants.js';
import { chordAccidentalSide, displayOctave, pressedAfterNote } from '../lib/noteNames.js';
import {
  computeStreakAfterSuccess,
  computeStreakAfterWrong,
  recordCorrectAttempt,
  recordSkip,
  recordWrongAttempt,
} from '../lib/stats.js';
import { useI18n } from '../hooks/useI18n.jsx';

function statsKey(q) {
  return `${q.tonic} ${q.mode}: ${q.figure || q.symbol}`;
}

function filterButtonStyle(active) {
  return {
    background: active ? 'rgba(187,154,247,0.18)' : 'rgba(255,255,255,0.02)',
    border: `1px solid ${active ? 'rgba(187,154,247,0.5)' : 'rgba(255,255,255,0.05)'}`,
    color: active ? '#E0D4FF' : '#565F89',
  };
}

export function AbrsmMode({
  soundOn,
  pianoSound,
  setStats,
  onScoreChange,
  hidden,
  answerSurface = 'keyboard',
  tier = 'easy',
  onTierChange,
  inversions = false,
  onInversionsChange,
}) {
  const [modeFilter, setModeFilter] = useState('both');
  const [question, setQuestion] = useState(() => generateAbrsmQuestion({
    modeFilter: 'both',
    tier,
    inversions,
  }));
  const [pressed, setPressed] = useState(new Set());
  const [lockedCorrect, setLockedCorrect] = useState(new Set());
  const [wrongFlash, setWrongFlash] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [message, setMessage] = useState('');
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [hasFailed, setHasFailed] = useState(false);
  const [keyboardStart, setKeyboardStart] = useState(48);
  const [hintNotes, setHintNotes] = useState(null);
  const streakRef = useRef(0);
  const hasFailedRef = useRef(false);
  const lastInputRef = useRef({ midi: null, at: 0 });
  const advanceRoundRef = useRef(() => {});
  const settledWhileHidden = useRef(false);
  const lockedRef = useRef(lockedCorrect);
  const pressedRef = useRef(pressed);
  lockedRef.current = lockedCorrect;
  pressedRef.current = pressed;
  const { playNote, playChord } = usePiano(soundOn && !hidden, pianoSound);
  const { schedule, clearAll } = useTimeoutCleanup();
  const { t } = useI18n();

  useEffect(() => { streakRef.current = streak; }, [streak]);
  useEffect(() => { hasFailedRef.current = hasFailed; }, [hasFailed]);

  useEffect(() => {
    if (hidden) return;
    onScoreChange({ streak, correct: score.correct, total: score.total });
  }, [hidden, streak, score, onScoreChange]);

  const resetRound = useCallback(() => {
    setPressed(new Set());
    setLockedCorrect(new Set());
    setFeedback(null);
    setHintNotes(null);
    setHasFailed(false);
    setMessage('');
  }, []);

  const nextQuestion = useCallback((filter, nextTier = tier, nextInversions = inversions) => {
    setQuestion((q) => generateAbrsmQuestion({
      modeFilter: filter,
      tier: nextTier,
      inversions: nextInversions,
      lastId: q.id,
    }));
    resetRound();
    if (nextInversions) setKeyboardStart(48);
  }, [resetRound, tier, inversions]);

  const changeFilter = (filter) => {
    clearAll();
    setModeFilter(filter);
    nextQuestion(filter);
  };

  const changeTier = (nextTier) => {
    if (nextTier === tier) return;
    clearAll();
    onTierChange?.(nextTier);
    nextQuestion(modeFilter, nextTier, inversions);
  };

  const changeInversions = () => {
    const next = !inversions;
    clearAll();
    onInversionsChange?.(next);
    nextQuestion(modeFilter, tier, next);
  };

  const markCorrect = useCallback((midis) => {
    setFeedback('correct');
    setMessage('');
    playChord(midis);
    const newStreak = computeStreakAfterSuccess(streakRef.current, hasFailedRef.current);
    setStats((prev) => recordCorrectAttempt(prev, { chordName: statsKey(question), newStreak }));
    setStreak(newStreak);
    setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
    const advance = () => nextQuestion(modeFilter);
    advanceRoundRef.current = advance;
    schedule(advance, 1800);
  }, [playChord, question, setStats, schedule, nextQuestion, modeFilter]);

  useEffect(() => {
    if (feedback !== 'correct') {
      settledWhileHidden.current = false;
      return;
    }
    if (!hidden || settledWhileHidden.current) return;
    settledWhileHidden.current = true;
    clearAll();
    advanceRoundRef.current();
  }, [hidden, feedback, clearAll]);

  const markWrongBass = useCallback(() => {
    setMessage(t('abrsm.wrongBass'));
    setStreak(computeStreakAfterWrong());
    setHasFailed(true);
    setStats((prev) => recordWrongAttempt(prev, statsKey(question)));
    setPressed(new Set());
    setLockedCorrect(new Set());
  }, [question, setStats, t]);

  const handleKey = useCallback((midi) => {
    if (feedback === 'correct') return;
    const now = performance.now();
    if (lastInputRef.current.midi === midi && now - lastInputRef.current.at < 40) return;
    lastInputRef.current = { midi, at: now };
    const pc = ((midi % 12) + 12) % 12;
    if (!question.pcs.has(pc)) {
      playNote(midi);
      setWrongFlash(midi);
      setMessage(t('live.tryAgain'));
      schedule(() => setWrongFlash((prev) => (prev === midi ? null : prev)), 350);
      setStreak(computeStreakAfterWrong());
      setHasFailed(true);
      setStats((prev) => recordWrongAttempt(prev, statsKey(question)));
      return;
    }

    const placed = pressedAfterNote(pressedRef.current, midi, {
      voice: answerSurface === 'noteNames' && inversions,
      bassPc: question.bassPc,
      octave: displayOctave(keyboardStart),
    });
    playNote(placed.sounding);
    const nextLocked = new Set(lockedRef.current);
    nextLocked.add(placed.pc);
    const nextPressed = new Set(placed.midis);
    const complete = nextLocked.size === question.pcs.size
      && [...question.pcs].every((tone) => nextLocked.has(tone));
    const played = [...nextPressed];

    if (complete && inversions && !romanPlayIsCorrect(played, {
      pcs: question.pcs,
      bassPc: question.bassPc,
      requireBass: true,
    })) {
      lockedRef.current = new Set();
      pressedRef.current = new Set();
      markWrongBass();
      return;
    }

    lockedRef.current = nextLocked;
    pressedRef.current = nextPressed;
    setLockedCorrect(nextLocked);
    setPressed(nextPressed);
    setMessage('');
    if (complete) markCorrect(played);
  }, [
    feedback,
    playNote,
    question,
    inversions,
    schedule,
    setStats,
    t,
    markWrongBass,
    markCorrect,
    answerSurface,
    keyboardStart,
  ]);

  const skip = () => {
    clearAll();
    setStreak(computeStreakAfterWrong());
    setScore((s) => ({ ...s, total: s.total + 1 }));
    setStats((prev) => recordSkip(prev));
    nextQuestion(modeFilter);
  };

  const showHint = () => {
    if (feedback === 'correct') return;
    if (inversions) {
      const lowest = pressed.size ? Math.min(...pressed) : null;
      const bassSounding = lowest !== null
        && ((lowest % 12) + 12) % 12 === question.bassPc
        && lockedCorrect.has(question.bassPc);
      if (!bassSounding) {
        setHintNotes(new Set([question.bassPc]));
        schedule(() => setHintNotes(null), 2000);
        return;
      }
    }
    const remaining = [...question.pcs].filter((pc) => !lockedCorrect.has(pc));
    if (!remaining.length) return;
    setHintNotes(new Set([remaining[Math.floor(Math.random() * remaining.length)]]));
    schedule(() => setHintNotes(null), 2000);
  };

  const shiftKeyboard = (dir) => {
    const next = keyboardStart + dir * 12;
    if (next >= FULL_START && next + 12 <= FULL_END) setKeyboardStart(next);
  };

  const keyLabel = t(question.mode === 'minor' ? 'abrsm.keyMinor' : 'abrsm.keyMajor', { key: question.tonic });
  const shownSymbol = question.figure || question.symbol;
  const figureBody = question.figureParts?.body || shownSymbol;
  const symbolSize = figureBody.length > 4
    ? 'clamp(42px, 12vw, 96px)'
    : 'clamp(64px, 18vw, 140px)';

  return (
    <div className={`mode-panel ${hidden ? 'mode-hidden' : ''}`} aria-hidden={hidden} inert={hidden ? true : undefined}>
      <div aria-live="polite" className="sr-only">{feedback === 'correct' ? t('live.correct') : message}</div>
      <div className="flex flex-wrap justify-center gap-1.5 mb-1">
        {ROMAN_TIERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tier === item}
            onClick={() => changeTier(item)}
            className="px-3 py-1 rounded-full text-xs font-semibold touch-none active:scale-[0.98]"
            style={filterButtonStyle(tier === item)}
          >
            {t(`abrsm.tier.${item}`)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5 mb-1">
        {ABRSM5_MODE_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={modeFilter === filter}
            onClick={() => changeFilter(filter)}
            className="px-3 py-1 rounded-full text-xs font-semibold touch-none active:scale-[0.98]"
            style={filterButtonStyle(modeFilter === filter)}
          >
            {t(`abrsm.filter.${filter}`)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={inversions}
          onClick={changeInversions}
          className="px-3 py-1 rounded-full text-xs font-semibold touch-none active:scale-[0.98]"
          style={filterButtonStyle(inversions)}
        >
          {t('abrsm.inversions')}
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center min-h-0 relative overflow-y-auto">
        <div key={question.id} className="chord-name text-center relative">
          <div className="text-xs tracking-[0.3em] text-slate-400 mb-3 font-semibold">{keyLabel}</div>
          <div
            className={`display-font font-black leading-none ${feedback === 'correct' ? 'chord-success' : 'chord-idle'}`}
            style={{ fontSize: symbolSize, color: '#E8DCFF' }}
          >
            <RomanFigure text={shownSymbol} />
          </div>
          {feedback === 'correct' && (
            <div className="absolute -top-3 -right-1 sparkle-anim"><Sparkles size={22} className="text-emerald-200" /></div>
          )}
        </div>
        <div className="mt-3 min-h-10 text-xs tracking-wider text-center px-3">
          {feedback === 'correct' ? (
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                <Check size={12} aria-hidden="true" /><span>{t('action.perfect')}</span>
              </div>
              <div className="text-slate-100 font-semibold normal-case tracking-normal">
                {question.chordName} · {question.toneNames.join(' ')}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <div className="text-slate-500">
                {t('common.notesCount', { n: lockedCorrect.size, total: question.pcs.size })}
              </div>
              {message && (
                <div className="text-rose-300 font-semibold normal-case tracking-normal">{message}</div>
              )}
            </div>
          )}
        </div>
      </div>

      <AnswerSurface
        key={answerSurface}
        surface={answerSurface}
        pressed={pressed}
        lockedCorrect={lockedCorrect}
        wrongFlash={wrongFlash}
        hintNotes={hintNotes}
        keyboardStart={keyboardStart}
        onKey={handleKey}
        onShiftKeyboard={shiftKeyboard}
        disabled={feedback === 'correct'}
        wide={inversions}
        accidentalSpelling={chordAccidentalSide(question)}
      />

      <div className="flex justify-center gap-2 pb-2 safe-bottom">
        <ActionButton
          type="button"
          onClick={showHint}
          disabled={feedback === 'correct' || lockedCorrect.size === question.pcs.size}
          className="btn-action btn-hint disabled:opacity-30 touch-none"
        >
          <Lightbulb size={13} className="text-amber-300" aria-hidden="true" />
          <span className="ui-action-label text-amber-200">{t('action.hint')}</span>
        </ActionButton>
        <ActionButton type="button" onClick={skip} className="btn-action btn-neutral touch-none">
          <SkipForward size={13} className="text-slate-400" aria-hidden="true" />
          <span className="ui-action-label text-slate-400">{t('action.skip')}</span>
        </ActionButton>
      </div>
    </div>
  );
}
