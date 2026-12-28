import { Icon } from '../Icon.jsx';

/** Shows how the quiz is doing while its dialog is closed. */
export function QuizNotice({ t, quiz, onOpen }) {
  const { isQuizLoading, hasNews, quizError, questions, dismissNews } = quiz;
  const isReady = !isQuizLoading && hasNews && questions.length > 0;
  const isFailed = !isQuizLoading && hasNews && Boolean(quizError);

  let message = '';
  if (isQuizLoading) message = t('generatingQuiz');
  else if (isReady) message = t('quizReadyNotice', { count: questions.length });
  else if (isFailed) message = t('quizFailedNotice');

  return (
    <div className={message ? 'quizNotice' : undefined}>
      {isQuizLoading && <span className="loadingSpinner" aria-hidden="true" />}
      {/* Always in the page, so screen readers announce each change */}
      <strong role="status">{message}</strong>
      {message && (
        <button type="button" className={isReady ? 'primaryButton' : 'paperButton'} onClick={onOpen}>
          {isReady ? t('quizStart') : t('quizView')}
        </button>
      )}
      {(isReady || isFailed) && (
        <button type="button" className="iconButton" onClick={dismissNews} aria-label={t('close')}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
