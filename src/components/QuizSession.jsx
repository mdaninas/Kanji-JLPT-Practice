import { useQuizState } from '../hooks/useQuizState.js';
import { QuizModal } from './QuizModal.jsx';
import { QuizNotice } from './quiz/QuizNotice.jsx';

/** Stays mounted while the dialog is closed, so a quiz keeps generating in the background. */
export function QuizSession({
  isOpen,
  onOpen,
  onClose,
  preferredVocabLevels,
  onPreferredVocabLevelsChange,
  onRecordQuizResults,
  onRecordSession,
  quizCache,
  ...modalProps
}) {
  const { t, language, selectedStudySet, quizModel } = modalProps;
  const quiz = useQuizState({
    isOpen,
    t,
    language,
    selectedStudySet,
    preferredVocabLevels,
    onPreferredVocabLevelsChange,
    quizModel,
    onRecordQuizResults,
    onRecordSession,
    quizCache,
  });

  return isOpen
    ? <QuizModal {...modalProps} quiz={quiz} onClose={onClose} />
    : <QuizNotice t={t} quiz={quiz} onOpen={onOpen} />;
}
