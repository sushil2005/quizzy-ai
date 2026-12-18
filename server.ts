import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);
const ALLOWED_COUNTS = new Set([5, 10, 15]);

interface RawQuestion {
  question?: unknown;
  options?: unknown;
  correctIndex?: unknown;
  explanation?: unknown;
}

interface RawQuizPayload {
  normalizedTopic?: unknown;
  questions?: unknown;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const errObj = error as Record<string, unknown>;
  if (typeof errObj.status === 'number') return errObj.status;
  if (typeof errObj.statusCode === 'number') return errObj.statusCode;
  if (typeof errObj.code === 'number') return errObj.code;
  return undefined;
}

function validateQuizPayload(raw: RawQuizPayload, fallbackTopic: string, expectedCount: number) {
  if (!Array.isArray(raw.questions)) {
    throw new Error('Model response did not include a questions array.');
  }

  const validQuestions = [];
  for (let i = 0; i < raw.questions.length; i++) {
    const item = raw.questions[i] as RawQuestion;
    const questionText = typeof item.question === 'string' ? item.question.trim() : '';
    const explanationText = typeof item.explanation === 'string' ? item.explanation.trim() : '';

    if (!questionText || !Array.isArray(item.options) || item.options.length !== 4) {
      continue;
    }

    const cleanedOptions = item.options.map((opt) =>
      typeof opt === 'string' ? opt.trim().replace(/^[A-D][).:\-]\s+/i, '') : ''
    );
    if (cleanedOptions.some((opt) => !opt)) {
      continue;
    }

    const correctIdx = Number(item.correctIndex);
    if (!Number.isInteger(correctIdx) || correctIdx < 0 || correctIdx > 3) {
      continue;
    }

    validQuestions.push({
      id: `q-${i + 1}`,
      question: questionText,
      options: cleanedOptions as [string, string, string, string],
      correctIndex: correctIdx as 0 | 1 | 2 | 3,
      explanation:
        explanationText ||
        `Option ${['A', 'B', 'C', 'D'][correctIdx]} is the accurate answer for this question.`,
    });
  }

  if (validQuestions.length < expectedCount) {
    throw new Error(
      `Expected ${expectedCount} valid questions, but received ${validQuestions.length}.`
    );
  }

  const normalizedTopic =
    typeof raw.normalizedTopic === 'string' && raw.normalizedTopic.trim()
      ? raw.normalizedTopic.trim()
      : fallbackTopic;

  return {
    topic: normalizedTopic,
    questions: validQuestions.slice(0, expectedCount),
  };
}

async function generateQuizWithRetry(
  topic: string,
  difficulty: string,
  count: number,
  maxRetries = 2
) {
  const ai = getGeminiClient();

  const difficultyGuidance =
    difficulty === 'Easy'
      ? 'Focus on foundational concepts, clear definitions, and accessible facts suitable for beginners.'
      : difficulty === 'Medium'
        ? 'Focus on applied understanding, conceptual relationships, and moderately challenging scenarios.'
        : 'Focus on nuanced details, edge cases, multi-step reasoning, and advanced mastery.';

  const systemInstruction = [
    'You are an expert educational assessment author.',
    'Generate accurate, unambiguous, well-written multiple-choice quiz questions.',
    'Every question must have exactly 4 distinct options without letter prefixes (do not prefix options with "A.", "B.", etc.).',
    'Exactly one option must be unambiguously correct.',
    'Distribute correctIndex evenly across 0, 1, 2, and 3 across the quiz.',
    'Provide a concise, helpful 1-2 sentence explanation for each correct answer.',
  ].join(' ');

  const prompt = [
    `Create a ${count}-question multiple-choice quiz on the topic: "${topic}".`,
    `Difficulty level: ${difficulty}. ${difficultyGuidance}`,
    `Return exactly ${count} questions.`,
  ].join('\n');

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              normalizedTopic: {
                type: 'string',
                description: 'A clean, properly capitalized title for the quiz topic.',
              },
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: {
                      type: 'string',
                      description: 'The multiple-choice question text.',
                    },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                      description: 'Exactly four distinct answer options without A/B/C/D prefixes.',
                    },
                    correctIndex: {
                      type: 'integer',
                      description: 'Zero-based index (0, 1, 2, or 3) of the correct option.',
                    },
                    explanation: {
                      type: 'string',
                      description: 'Short 1-2 sentence explanation of why the correct answer is right.',
                    },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['normalizedTopic', 'questions'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini API.');
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson) as RawQuizPayload;
      return validateQuizPayload(parsed, topic, count);
    } catch (error) {
      lastError = error;
      const status = extractStatusCode(error);
      const isAuthOrClientError = status === 400 || status === 401 || status === 403 || status === 404;
      if (isAuthOrClientError || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/quiz/generate', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        topic?: unknown;
        difficulty?: unknown;
        count?: unknown;
      };

      const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
      const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
      const count = Number(body.count);

      if (!topic) {
        res.status(400).json({ error: 'Please enter a quiz topic.' });
        return;
      }

      if (topic.length > 160) {
        res.status(400).json({ error: 'Topic must be 160 characters or fewer.' });
        return;
      }

      if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
        res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
        return;
      }

      if (!ALLOWED_COUNTS.has(count)) {
        res.status(400).json({ error: 'Number of questions must be 5, 10, or 15.' });
        return;
      }

      const generated = await generateQuizWithRetry(topic, difficulty, count);

      res.json({
        topic: generated.topic,
        difficulty,
        questions: generated.questions,
      });
    } catch (error) {
      const status = extractStatusCode(error);
      const message = error instanceof Error ? error.message : 'Failed to generate quiz.';

      if (status === 401 || status === 403 || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'Your Gemini API key could not be verified. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Quiz generation rate limit reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(status && status >= 400 && status < 600 ? status : 500).json({
        error: message || 'Something went wrong while generating your quiz. Please try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Quizzy AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
