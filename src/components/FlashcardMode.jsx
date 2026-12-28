import { useCallback, useEffect, useRef, useState } from 'react';
import { LEVEL_LABEL_BY_VALUE } from '../constants.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { SpeakerButton } from './ReadingLines.jsx';

export function FlashcardMode({ t, studySet, onClose, onRecordResult, onRecordSession }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const [scores, setScores] = useState({});
  const answeredRef = useRef([]);
  const cardRef = useRef(null);
  const modalRef = useFocusTrap(true, { initialFocusRef: cardRef });

  const current = studySet[index];
  const total = studySet.length;

  const recordSession = useCallback(() => {
    const answered = answeredRef.current;
    if (answered.length === 0) return;
    answeredRef.current = [];
    onRecordSession(
      answered.map(({ character, jlpt }) => ({ id: character, answer: true, jlpt })),
      Object.fromEntries(answered.map(({ character, correct }) => [character, correct])),
    );
  }, [onRecordSession]);

  // Closing early still counts the cards answered so far
  useEffect(() => recordSession, [recordSession]);

  // The answer buttons disappear after each card, so bring focus back to the card
  useEffect(() => {
    if (!done) cardRef.current?.focus();
  }, [index, done]);

  const goNext = useCallback(() => {
    if (index + 1 >= total) {
      recordSession();
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  }, [index, total, recordSession]);

  const handleAnswer = useCallback(
    (correct) => {
      if (!flipped) return;
      setScores((prev) => ({ ...prev, [current.character]: correct }));
      onRecordResult(current.character, correct);
      answeredRef.current.push({ character: current.character, jlpt: current.jlpt, correct });
      goNext();
    },
    [flipped, current, onRecordResult, goNext],
  );

  const handleRestart = useCallback(() => {
    setIndex(0);
    setFlipped(false);
    setDone(false);
    setScores({});
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.defaultPrevented) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === ' ' || e.key === 'Enter') {
        // A focused button handles its own press
        if (e.target?.closest?.('button')) return;
        e.preventDefault();
        if (done) { handleRestart(); return; }
        if (!flipped) { setFlipped(true); return; }
      }
      if (done) return;
      if (flipped && (e.key === 'ArrowRight' || e.key === '2')) {
        e.preventDefault();
        handleAnswer(true);
      }
      if (flipped && (e.key === 'ArrowLeft' || e.key === '1')) {
        e.preventDefault();
        handleAnswer(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, done, handleAnswer, handleRestart, onClose]);

  if (!current) return null;

  return (
    <div className="modalBackdrop" role="presentation" onClick={onClose}>
      <div
        ref={modalRef}
        className="flashcardOverlay"
        role="dialog"
        aria-modal="true"
        aria-label={t('flashcardMode')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flashcardHeader">
          <span className="flashcardCounter">
            {t('flashcardCount', { current: index + 1, total })}
          </span>
          <button type="button" className="paperButton" onClick={onClose}>
            {t('flashcardClose')}
          </button>
        </div>

        {done ? (
          <div className="flashcardDoneScreen">
            <p className="flashcardDoneTitle">{t('flashcardDone')}</p>
            <div className="flashcardDoneStats">
              <span className="flashcardStat stat-got">
                {t('flashcardGotIt')}: {Object.values(scores).filter(Boolean).length}
              </span>
              <span className="flashcardStat stat-practice">
                {t('flashcardPractice')}: {Object.values(scores).filter((v) => !v).length}
              </span>
            </div>
            <button type="button" className="primaryButton" onClick={handleRestart} autoFocus>
              {t('flashcardRestart')}
            </button>
          </div>
        ) : (
          <div
            ref={cardRef}
            className={`flashcard level-${current.jlpt} ${flipped ? 'flipped' : ''}`}
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setFlipped((f) => !f)}
            aria-label={flipped ? t('flashcardBack') : t('flashcardFront')}
          >
            {/* Remount per card so the next answer never shows while the card turns back */}
            <div className="flashcardInner" key={current.character}>
              <div className="flashcardFace flashcardFront" inert={flipped}>
                <p className="flashcardHint">{t('flashcardFront')}</p>
                <span className="flashcardGlyph" lang="ja">{current.character}</span>
                <p className="flashcardFlipHint">{t('flashcardFlip')}</p>
              </div>

              <div className="flashcardFace flashcardBack" inert={!flipped}>
                <p className="flashcardHint">{t('flashcardBack')}</p>
                <span className="flashcardGlyph" lang="ja">{current.character}</span>
                <div className="flashcardMeaning">
                  {current.meanings.slice(0, 4).join(', ') || t('fallbackMeaning')}
                </div>
                <div className="flashcardReadings">
                  {current.onReadings.length > 0 && (
                    <span>
                      <strong>{t('onReadings')}</strong>
                      <span lang="ja">{current.onReadings.slice(0, 4).join('、')}</span>
                      <SpeakerButton
                        text={current.onReadings.slice(0, 4).join('、')}
                        label={t('playAudio')}
                      />
                    </span>
                  )}
                  {current.kunReadings.length > 0 && (
                    <span>
                      <strong>{t('kunReadings')}</strong>
                      <span lang="ja">{current.kunReadings.slice(0, 4).join('、')}</span>
                      <SpeakerButton
                        text={current.kunReadings.slice(0, 4).join('、')}
                        label={t('playAudio')}
                      />
                    </span>
                  )}
                </div>
                {current.heisig && (
                  <p className="heisigHint">
                    <span className="heisigTag">{t('heisigLabel')}</span>
                    <em>{current.heisig}</em>
                  </p>
                )}
                <div className="flashcardMeta">
                  {LEVEL_LABEL_BY_VALUE[current.jlpt]} · {current.strokeCount || '-'} {t('strokes')}
                </div>
              </div>
            </div>
          </div>
        )}

        {flipped && !done && (
          <div className="flashcardButtons">
            <button
              type="button"
              className="flashcardBtn btn-practice"
              onClick={() => handleAnswer(false)}
            >
              <span>{t('flashcardPractice')}</span>
              <small>{t('flashcardKeyAgain')}</small>
            </button>
            <button
              type="button"
              className="flashcardBtn btn-got"
              onClick={() => handleAnswer(true)}
            >
              <span>{t('flashcardGotIt')}</span>
              <small>{t('flashcardKeyGood')}</small>
            </button>
          </div>
        )}

        {!flipped && !done && (
          <p className="flashcardKeyHint">
            {t('flashcardKeyFlip', { action: t('flashcardFlip') })}
          </p>
        )}
        {flipped && !done && (
          <p className="flashcardKeyHint">
            {t('flashcardKeyAnswer', { practice: t('flashcardPractice'), got: t('flashcardGotIt') })}
          </p>
        )}
      </div>
    </div>
  );
}
