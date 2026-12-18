import React, { useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { LandingView } from './components/LandingView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import type {
  AnswerRecord,
  AppView,
  Difficulty,
  QuestionCount,
  QuizData,
} from './types/quiz';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [questionCount, setQuestionCount] = useState<QuestionCount>(5);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);

  const topicInputRef = useRef<HTMLInputElement | null>(null);

  async function handleGenerateQuiz(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTopic = topic.trim();

    if (!trimmedTopic) {
      setError('Please enter a topic before generating your quiz.');
      topicInputRef.current?.focus();
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: trimmedTopic,
          difficulty,
          count: questionCount,
        }),
      });

      const payload = (await response.json()) as QuizData & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || 'Failed to generate quiz. Please try again.');
      }

      if (!payload.questions || payload.questions.length === 0) {
        throw new Error('No questions were generated. Please try a different topic.');
      }

      setQuiz(payload);
      setCurrentIndex(0);
      setSelectedOption(null);
      setAnswers([]);
      setView('quiz');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the quiz generator. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectOption(optionIndex: number) {
    if (!quiz || selectedOption !== null) return;

    const currentQuestion = quiz.questions[currentIndex];
    const isCorrect = optionIndex === currentQuestion.correctIndex;

    setSelectedOption(optionIndex);
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selectedIndex: optionIndex,
        isCorrect,
      },
    ]);
  }

  function handleNextQuestion() {
    if (!quiz || selectedOption === null) return;

    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setView('results');
    }
  }

  function handleRestartQuiz() {
    setView('landing');
    setQuiz(null);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setError(null);
  }

  function handleRetakeSameQuiz() {
    if (!quiz) return;
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setView('quiz');
  }

  return (
    <div className="quizzy-shell">
      <header className="quizzy-header">
        <div className="quizzy-header-inner">
          <button
            type="button"
            className="quizzy-brand"
            onClick={handleRestartQuiz}
          >
            <span className="quizzy-brand-mark" aria-hidden="true">
              <Sparkles size={17} />
            </span>
            <span>Quizzy AI</span>
          </button>

          {view !== 'landing' ? (
            <button
              type="button"
              className="quizzy-header-action"
              onClick={handleRestartQuiz}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>New Quiz</span>
            </button>
          ) : (
            <button
              type="button"
              className="quizzy-header-action"
              onClick={() => topicInputRef.current?.focus()}
            >
              <span>Create Quiz</span>
            </button>
          )}
        </div>
      </header>

      <main className="quizzy-main">
        {view === 'landing' && (
          <LandingView
            topic={topic}
            difficulty={difficulty}
            questionCount={questionCount}
            isLoading={isLoading}
            error={error}
            topicInputRef={topicInputRef}
            onTopicChange={(value) => {
              setTopic(value);
              if (error) setError(null);
            }}
            onDifficultyChange={setDifficulty}
            onQuestionCountChange={setQuestionCount}
            onGenerateQuiz={handleGenerateQuiz}
          />
        )}

        {view === 'quiz' && quiz && (
          <QuizView
            quiz={quiz}
            currentIndex={currentIndex}
            selectedOption={selectedOption}
            answers={answers}
            onSelectOption={handleSelectOption}
            onNextQuestion={handleNextQuestion}
          />
        )}

        {view === 'results' && quiz && (
          <ResultsView
            quiz={quiz}
            answers={answers}
            onRestartQuiz={handleRestartQuiz}
            onRetakeSameQuiz={handleRetakeSameQuiz}
          />
        )}
      </main>

      <footer className="quizzy-footer">
        <span>Quizzy AI · Learn smarter. Test yourself.</span>
      </footer>
    </div>
  );
}
