import { Check, RotateCcw, RefreshCw, X } from 'lucide-react';
import type { AnswerRecord, QuizData } from '../types/quiz';

interface ResultsViewProps {
  quiz: QuizData;
  answers: AnswerRecord[];
  onRestartQuiz: () => void;
  onRetakeSameQuiz: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ResultsView({
  quiz,
  answers,
  onRestartQuiz,
  onRetakeSameQuiz,
}: ResultsViewProps) {
  const totalQuestions = quiz.questions.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const percentage = Math.round((correctCount / totalQuestions) * 100);

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  let summaryHeadline = 'Keep Practicing!';
  let summarySubtext = 'Review the answers below and try another round to sharpen your skills.';
  if (percentage >= 80) {
    summaryHeadline = 'Outstanding Result!';
    summarySubtext = 'You demonstrated strong mastery across this topic.';
  } else if (percentage >= 50) {
    summaryHeadline = 'Solid Effort!';
    summarySubtext = 'You have a good foundation with a few concepts left to lock in.';
  }

  return (
    <section className="results-stage" aria-label="Quiz results">
      <div className="surface-card">
        <div className="results-hero">
          <div className="results-headline-wrap">
            <div className="results-kicker">
              <span>{quiz.topic}</span>
              <span aria-hidden="true"> · </span>
              <span>{quiz.difficulty}</span>
              <span aria-hidden="true"> · </span>
              <span>{totalQuestions} Questions</span>
            </div>
            <h2 className="results-title">{summaryHeadline}</h2>
            <p className="results-subtitle">{summarySubtext}</p>
          </div>

          <div className="score-ring-wrap" aria-label={`Score percentage: ${percentage}%`}>
            <svg className="score-ring-svg" viewBox="0 0 112 112" aria-hidden="true">
              <defs>
                <linearGradient id="quizzyRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <circle className="score-ring-bg" cx="56" cy="56" r={radius} />
              <circle
                className="score-ring-fg"
                cx="56"
                cy="56"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="score-ring-label">{percentage}%</span>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-cell">
            <span className="stat-label">Total Score</span>
            <span className="stat-value">
              {correctCount} / {totalQuestions}
            </span>
          </div>

          <div className="stat-cell">
            <span className="stat-label">Percentage</span>
            <span className="stat-value">{percentage}%</span>
          </div>

          <div className="stat-cell">
            <span className="stat-label">Correct Answers</span>
            <span className="stat-value is-correct">
              <Check size={20} aria-hidden="true" />
              <span>{correctCount}</span>
            </span>
          </div>

          <div className="stat-cell">
            <span className="stat-label">Wrong Answers</span>
            <span className="stat-value is-wrong">
              <X size={20} aria-hidden="true" />
              <span>{wrongCount}</span>
            </span>
          </div>
        </div>

        <div className="results-actions">
          <button type="button" className="primary-btn" onClick={onRestartQuiz}>
            <RotateCcw size={18} aria-hidden="true" />
            <span>Restart Quiz</span>
          </button>
          <button type="button" className="secondary-btn" onClick={onRetakeSameQuiz}>
            <RefreshCw size={18} aria-hidden="true" />
            <span>Retake Questions</span>
          </button>
        </div>
      </div>

      <div className="surface-card">
        <div className="review-section">
          <h3 className="review-heading">Answer Review</h3>
          <div className="review-list">
            {quiz.questions.map((question, idx) => {
              const record = answers.find((a) => a.questionId === question.id);
              const isCorrect = record?.isCorrect ?? false;
              const selectedIdx = record?.selectedIndex ?? -1;

              return (
                <div key={question.id} className="review-item">
                  <div className="review-question-row">
                    <p className="review-question-text">
                      {idx + 1}. {question.question}
                    </p>
                    <span className={`review-status ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                      {isCorrect ? (
                        <>
                          <Check size={15} aria-hidden="true" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <X size={15} aria-hidden="true" />
                          <span>Wrong</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="review-answers">
                    {selectedIdx >= 0 && (
                      <span>
                        Your answer:{' '}
                        <strong>
                          {OPTION_LETTERS[selectedIdx]}. {question.options[selectedIdx]}
                        </strong>
                      </span>
                    )}
                    {!isCorrect && (
                      <span>
                        Correct answer:{' '}
                        <strong>
                          {OPTION_LETTERS[question.correctIndex]}.{' '}
                          {question.options[question.correctIndex]}
                        </strong>
                      </span>
                    )}
                  </div>

                  <p className="review-explanation">{question.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
