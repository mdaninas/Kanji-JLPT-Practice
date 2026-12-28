import { useEffect, useRef, useState } from 'react';
import { DEFAULT_QUIZ_MODELS, LEVEL_LABEL_BY_VALUE, QUIZ_MODELS } from '../constants.js';
import { countPayloadVocab, isValidQuizCandidate } from '../utils.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { Icon } from './Icon.jsx';
import { QuizQuestion } from './quiz/QuizQuestion.jsx';
import { QuizLoading } from './quiz/QuizLoading.jsx';
import { QuizProgressBar } from './quiz/QuizProgressBar.jsx';
import { QuizResult } from './quiz/QuizResult.jsx';
import { QuizSetupToolbox } from './quiz/QuizSetupToolbox.jsx';
import { QuizVocabDeck } from './quiz/QuizVocabDeck.jsx';

const KEY_MAP = { a: 'A', b: 'B', c: 'C', d: 'D', '1': 'A', '2': 'B', '3': 'C', '4': 'D' };

export function QuizModal({
  t,
  language,
  quiz,
  selectedStudySet,
  isVocabLoading,
  quizModel,
  onQuizModelChange,
  onClose,
}) {
  const {
    randomVocabDeck,
    readingQuiz,
    isQuizLoading,
    quizError,
    quizAnswers,
    activeQuestionIndex,
    setActiveQuestionIndex,
    preferredVocabLevelsLocal,
    isFromCache,
    isReviewMode,
    questions,
    activeQuestion,
    allAnswered,
    togglePreferredVocabLevel,
    generateRandomVocabDeck,
    generateReadingQuiz,
    startReviewMode,
    handleAnswer,
    handleNext,
  } = quiz;

  const contentRef = useRef(null);
  const modalRef = useFocusTrap(true, { initialFocusRef: contentRef });
  const quizPanelRef = useRef(null);

  // The questions sit below the word list, so bring them into view once they exist
  useEffect(() => {
    if (!readingQuiz || isReviewMode) return;
    const resumed = activeQuestionIndex > 0 && document.getElementById(`q-${activeQuestion?.id}`);
    (resumed || quizPanelRef.current)?.scrollIntoView({ block: 'start' });
  }, [readingQuiz, isReviewMode]);

  const [availableModels, setAvailableModels] = useState(DEFAULT_QUIZ_MODELS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data?.supportedModels) || data.supportedModels.length === 0) return;
        setAvailableModels(
          data.supportedModels.map((value) => {
            const known = QUIZ_MODELS.find((model) => model.value === value);
            return known || { value, labelKey: 'modelSonnetLabel' };
          }),
        );
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // A saved choice may no longer be offered by the server
  useEffect(() => {
    if (!availableModels.some((model) => model.value === quizModel)) {
      onQuizModelChange?.(availableModels[0].value);
    }
  }, [availableModels, quizModel, onQuizModelChange]);

  const llmPayloadVocabCount = countPayloadVocab(
    randomVocabDeck.map((kanji) => ({
      vocab: kanji.vocab.filter((vocab) => isValidQuizCandidate(kanji, vocab)),
    })),
  );

  useEffect(() => {
    function onKey(event) {
      if (event.defaultPrevented) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (event.key === 'Escape') { onClose(); return; }
      if (!activeQuestion || quizAnswers[activeQuestion.id]) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (event.key === 'Enter') handleNext();
        }
        return;
      }
      const label = KEY_MAP[event.key.toLowerCase()];
      if (label) {
        event.preventDefault();
        handleAnswer(activeQuestion.id, label);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeQuestion, quizAnswers, handleAnswer, handleNext, onClose]);

  const preferredVocabLevelLabel =
    preferredVocabLevelsLocal.length > 0
      ? preferredVocabLevelsLocal.map((level) => LEVEL_LABEL_BY_VALUE[level]).join(', ')
      : t('allLevels');

  return (
    <div className="modalBackdrop" role="presentation" onClick={onClose}>
      <section
        ref={modalRef}
        className="vocabModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vocab-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modalHeader">
          <h2 id="vocab-modal-title">{t('vocabPickerTitle')}</h2>
          <button type="button" className="iconButton" onClick={onClose} aria-label={t('close')}>
            <Icon name="close" />
          </button>
        </div>

        <p ref={contentRef} tabIndex={-1} className="modalIntro">{t('vocabPickerSubtitle')}</p>

        <QuizSetupToolbox
          t={t}
          preferredVocabLevelsLocal={preferredVocabLevelsLocal}
          preferredVocabLevelLabel={preferredVocabLevelLabel}
          randomVocabDeck={randomVocabDeck}
          selectedStudySet={selectedStudySet}
          isVocabLoading={isVocabLoading}
          isQuizLoading={isQuizLoading}
          quizModel={quizModel}
          availableModels={availableModels}
          onQuizModelChange={onQuizModelChange}
          onToggleLevel={togglePreferredVocabLevel}
          onGenerate={generateRandomVocabDeck}
        />

        {randomVocabDeck.length > 0 && (
          <>
            <div className="quizActions">
              <button
                type="button"
                className="primaryButton modalGenerateButton"
                onClick={generateReadingQuiz}
                disabled={isQuizLoading || llmPayloadVocabCount === 0}
              >
                {isQuizLoading
                  ? t('generatingQuiz')
                  : t('generateQuizCount', { count: Math.min(10, llmPayloadVocabCount) })}
              </button>
            </div>

            {quizError && <div className="loadError">{quizError}</div>}
            {isQuizLoading && <QuizLoading t={t} />}

            <QuizVocabDeck t={t} randomVocabDeck={randomVocabDeck} isVocabLoading={isVocabLoading} />

            {readingQuiz && (
              <section ref={quizPanelRef} className="quizPanel" aria-labelledby="quiz-title">
                <QuizProgressBar
                  t={t}
                  title={readingQuiz.quiz_title}
                  isFromCache={isFromCache}
                  isReviewMode={isReviewMode}
                />
                <div className="quizList">
                  {questions.map((question, qi) => (
                    <QuizQuestion
                      key={question.id}
                      t={t}
                      question={question}
                      language={language}
                      selectedAnswer={quizAnswers[question.id]}
                      onAnswer={(label) => {
                        handleAnswer(question.id, label);
                        setActiveQuestionIndex(qi);
                      }}
                      onNext={handleNext}
                      isActive={qi === activeQuestionIndex}
                      isLastQuestion={qi === questions.length - 1}
                    />
                  ))}
                </div>
                {allAnswered && !isReviewMode && (
                  <QuizResult
                    t={t}
                    questions={questions}
                    quizAnswers={quizAnswers}
                    onStartReview={startReviewMode}
                  />
                )}
              </section>
            )}
          </>
        )}

        <div className="modalFooter">
          <button type="button" className="paperButton" onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </section>
    </div>
  );
}
