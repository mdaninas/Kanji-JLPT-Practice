export function QuizLoading({ t }) {
  return (
    <div className="loadingQuizPanel" role="status" aria-live="polite">
      <span className="loadingSpinner" />
      <div>
        <strong>{t('generatingQuiz')}</strong>
        <p>{t('quizCloseHint')}</p>
      </div>
    </div>
  );
}
