# Quizzy AI

**Learn smarter. Test yourself.**

Quizzy AI is a modern, responsive AI quiz generator built with React, Vite, Express, Pure CSS, and the Google Gemini API. Enter any topic, choose your preferred difficulty and question count, and test your knowledge with instant visual feedback and detailed results.

## Features

- **Custom Topic Generation**: Generate multiple-choice quizzes on any subject using Gemini AI.
- **Configurable Difficulty & Length**: Choose between **Easy**, **Medium**, or **Hard** difficulty and **5**, **10**, or **15** questions.
- **Interactive Quiz Experience**:
  - Single-choice A/B/C/D options per question
  - Immediate visual feedback (correct vs. incorrect) with explanations
  - Live progress bar and question counter
  - Smooth transitions and responsive design across mobile, tablet, and desktop
- **Detailed Results Summary**: View total score, accuracy percentage, correct answers, wrong answers, a full question-by-question review, and one-click quiz restart.
- **Secure Server-Side API**: Gemini API requests are executed exclusively on the Express backend so API keys are never exposed to the browser.

## Tech Stack

- **Frontend**: React, Vite, Pure CSS, Lucide Icons
- **Backend**: Node.js, Express
- **AI**: Google GenAI SDK (`@google/genai`)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your Gemini API key:

```bash
cp .env.example .env
```

Required variables in `.env`:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

### 3. Run in development

```bash
npm run dev
```

The app will run at `http://localhost:3000`.

### 4. Build and run for production

```bash
npm run build
npm start
```
