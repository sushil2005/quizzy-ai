export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionCount = 5 | 10 | 15;

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizData {
  topic: string;
  difficulty: Difficulty;
  questions: QuizQuestion[];
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export type AppView = 'landing' | 'quiz' | 'results';
