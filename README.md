# MathMate AI (Person 2)

Groq mathematics tutor for MathMate. This is the AI module only.

Person 3 mounts it on their Express server. Person 1’s React app calls `/api/chat` and `/api/practice/*`.

## What this repo is

- Groq client (`GROQ_API_KEY` in environment, never in the frontend)
- Tutor system prompt (step-by-step teaching)
- Session memory
- Practice question generation and marking
- `createAiRouter()` for Person 3 to attach at `/api`

## What this repo is not

- No Express `listen` / CORS / `/health` (Person 3)
- No PDF/TXT upload or `pdf-parse` (Person 3)
- No React UI (Person 1)
- No `.env` file (copy `.env.example` locally; do not push keys)

## Install

```bash
npm install
npm run check
```

## Person 3 integration

```js
const { createAiRouter } = require("./src/ai");
app.use("/api", createAiRouter());
```

Set `GROQ_API_KEY` (and optionally `GROQ_MODEL`, `GROQ_MAX_TOKENS`) in Person 3’s `.env`.

### API

**POST /api/chat**  
`{ sessionId, message, studentName?, mode?, notesContext? }`  
→ `{ reply, meta: { usedNotes } }`

`notesContext` is plain text Person 3 extracted. This module does not parse files.

**POST /api/practice/generate**  
`{ sessionId, topic?, count?, notesContext? }`  
→ `{ questions: [{ id, question, answer, explanation }] }`

**POST /api/practice/check**  
`{ sessionId, questionId?, question, correctAnswer, studentAnswer }`  
→ `{ correct, feedback }`
