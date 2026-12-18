import { ArrowRight, Check, X } from 'lucide-react';
import type { AnswerRecord, QuizData } from '../types/quiz';

interface QuizViewProps {
  quiz: QuizData;
  currentIndex: number;
  selectedOption: number | null;
  answers: AnswerRecord[];
  onSelectOption: (optionIndex: number) => void;
  onNextQuestion: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizView({
  quiz,
  currentIndex,
  selectedOption,
  answers,
  onSelectOption,
  onNextQuestion,
}: QuizViewProps) {
  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const hasAnswered = selectedOption !== null;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const isSelectionCorrect =
    hasAnswered && selectedOption === currentQuestion.correctIndex;

  const answeredCount = answers.length;
  const progressRatio = answeredCount / totalQuestions;
  const currentScore = answers.filter((a) => a.isCorrect).length;

  return (
    <section className="quiz-stage" aria-label="Active quiz">
      <div className="quiz-progress-block">
        <div className="quiz-meta-row">
          <div className="quiz-meta-text">
            <span className="quiz-meta-topic">{quiz.topic}</span>
            <span aria-hidden="true">·</span>
            <span>{quiz.difficulty}</span>
          </div>
          <span className="quiz-counter">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={answeredCount}
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-label="Quiz completion progress"
        >
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </div>

      <div className="surface-card">
        <h2 className="question-heading">{currentQuestion.question}</h2>

        <div className="options-list" role="group" aria-label="Answer options">
          {currentQuestion.options.map((optionText, idx) => {
            const isCorrectOption = idx === currentQuestion.correctIndex;
            const isUserChoice = idx === selectedOption;

            let stateClass = '';
            if (hasAnswered) {
              if (isCorrectOption) {
                stateClass = ' is-correct';
              } else if (isUserChoice) {
                stateClass = ' is-wrong';
              } else {
                stateClass = ' is-muted';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                className={`option-btn${stateClass}`}
                disabled={hasAnswered}
                aria-pressed={isUserChoice}
                onClick={() => onSelectOption(idx)}
              >
                <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                <span className="option-text">{optionText}</span>

                {hasAnswered && isCorrectOption && (
                  <span className="option-status">
                    <Check size={16} aria-hidden="true" />
                    <span>Correct</span>
                  </span>
                )}

                {hasAnswered && isUserChoice && !isCorrectOption && (
                  <span className="option-status">
                    <X size={16} aria-hidden="true" />
                    <span>Incorrect</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="feedback-box" role="status" aria-live="polite">
            <div
              className={`feedback-header ${isSelectionCorrect ? 'is-correct' : 'is-wrong'}`}
            >
              {isSelectionCorrect ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  <span>Correct</span>
                </>
              ) : (
                <>
                  <X size={16} aria-hidden="true" />
                  <span>
                    Incorrect — The right answer is{' '}
                    {OPTION_LETTERS[currentQuestion.correctIndex]}
                  </span>
                </>
              )}
            </div>
            <p className="feedback-text">{currentQuestion.explanation}</p>
          </div>
        )}

        <div className="quiz-footer">
          <span className="quiz-score-live">
            Score: {currentScore} / {totalQuestions}
          </span>
          <button
            type="button"
            className="primary-btn"
            disabled={!hasAnswered}
            onClick={onNextQuestion}
          >
            <span>{isLastQuestion ? 'View Results' : 'Next Question'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
