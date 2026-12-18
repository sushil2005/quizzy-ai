import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Layers, Sliders } from 'lucide-react';
import type { Difficulty, QuestionCount } from '../types/quiz';

interface LandingViewProps {
  topic: string;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  isLoading: boolean;
  error: string | null;
  topicInputRef: React.RefObject<HTMLInputElement | null>;
  onTopicChange: (value: string) => void;
  onDifficultyChange: (value: Difficulty) => void;
  onQuestionCountChange: (value: QuestionCount) => void;
  onGenerateQuiz: (e: React.FormEvent) => void;
}

const SUGGESTED_TOPICS = [
  'Solar System',
  'JavaScript Fundamentals',
  'World History',
  'Human Biology',
  'Artificial Intelligence',
];

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS: QuestionCount[] = [5, 10, 15];

export function LandingView({
  topic,
  difficulty,
  questionCount,
  isLoading,
  error,
  topicInputRef,
  onTopicChange,
  onDifficultyChange,
  onQuestionCountChange,
  onGenerateQuiz,
}: LandingViewProps) {
  return (
    <section className="landing-grid" aria-label="Quiz generator">
      <div className="landing-intro">
        <h1 className="landing-title">Quizzy AI</h1>
        <p className="landing-subtitle">Learn smarter. Test yourself.</p>
        <p className="landing-lead">
          Turn any subject into a tailored multiple-choice quiz in seconds. Choose your
          difficulty, answer at your own pace, and build mastery with instant feedback.
        </p>

        <div className="landing-pillars">
          <div className="landing-pillar">
            <span className="landing-pillar-icon" aria-hidden="true">
              <Layers size={18} />
            </span>
            <div>
              <h2 className="landing-pillar-title">Any Topic On Demand</h2>
              <p className="landing-pillar-desc">
                From programming and physics to history and languages, questions adapt to your prompt.
              </p>
            </div>
          </div>

          <div className="landing-pillar">
            <span className="landing-pillar-icon" aria-hidden="true">
              <Sliders size={18} />
            </span>
            <div>
              <h2 className="landing-pillar-title">Calibrated Difficulty</h2>
              <p className="landing-pillar-desc">
                Switch between Easy, Medium, and Hard with 5, 10, or 15 questions per session.
              </p>
            </div>
          </div>

          <div className="landing-pillar">
            <span className="landing-pillar-icon" aria-hidden="true">
              <CheckCircle2 size={18} />
            </span>
            <div>
              <h2 className="landing-pillar-title">Immediate Feedback</h2>
              <p className="landing-pillar-desc">
                See right away whether your choice is correct along with a concise explanation.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="surface-card">
        <form className="setup-form" onSubmit={onGenerateQuiz} noValidate>
          <div className="form-field">
            <label htmlFor="quiz-topic" className="form-label">
              <span>Quiz Topic</span>
              <span className="form-hint">Enter any subject</span>
            </label>
            <input
              ref={topicInputRef}
              id="quiz-topic"
              type="text"
              className="topic-input"
              placeholder="e.g., Photosynthesis, World War II, React Hooks..."
              value={topic}
              maxLength={160}
              disabled={isLoading}
              onChange={(e) => onTopicChange(e.target.value)}
            />
            <div className="topic-suggestions" aria-label="Suggested topics">
              {SUGGESTED_TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="suggestion-btn"
                  disabled={isLoading}
                  onClick={() => onTopicChange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <span id="difficulty-label" className="form-label">
              Difficulty
            </span>
            <div
              className="segmented-group"
              role="radiogroup"
              aria-labelledby="difficulty-label"
            >
              {DIFFICULTIES.map((level) => {
                const isSelected = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isLoading}
                    className={`segmented-option${isSelected ? ' is-active' : ''}`}
                    onClick={() => onDifficultyChange(level)}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-field">
            <span id="count-label" className="form-label">
              Number of Questions
            </span>
            <div
              className="segmented-group"
              role="radiogroup"
              aria-labelledby="count-label"
            >
              {QUESTION_COUNTS.map((count) => {
                const isSelected = questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isLoading}
                    className={`segmented-option${isSelected ? ' is-active' : ''}`}
                    onClick={() => onQuestionCountChange(count)}
                  >
                    {count} Questions
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="primary-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Generating Quiz...</span>
              </>
            ) : (
              <>
                <span>Generate Quiz</span>
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
