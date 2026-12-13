# MathMate Frontend

**MathMate –  Where Maths clicks not just calculate**

An interactive mathematics learning platform that allows students to learn at their own pace, ask questions, upload class notes, and receive personalized, step-by-step mathematics lessons.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app runs at `http://localhost:5173/`. Note upload (PDF/TXT extraction) is served by one of two backends in this repo, both sharing `shared/extractText.js`:

**Option A — Express (`server/`, local dev):** the Vite dev server proxies `/api` and `/health` to `http://localhost:3001/`, so start the server first, then this app.

```bash
# terminal 1 — notes backend
cd server
npm install
npm run dev

# terminal 2 — this frontend
npm run dev
```

**Option B — Netlify Functions (`netlify/functions/`, production):** `netlify.toml` redirects `/api/notes` and `/health` to the functions. Run everything together with `npx netlify dev` instead of `npm run dev` (no need for the `:3001` server).

`GROQ_API_KEY` (for the chat/practice AI backend) must never be in React or a `VITE_*` variable — keep it in `server/.env` or the Netlify env settings. Override the backend URL with `VITE_API_TARGET` if needed.

## Features

- **Student Name** - Collects the student's name before learning begins
- **AI Chatbot** - Answers mathematics questions via Groq API
- **Step-by-step Teaching** - Breaks solutions into understandable steps
- **Notes Upload** - Paste notes in the UI; PDF/TXT files are extracted by Person 3’s backend (`POST /api/notes`)
- **Personalized Learning** - Uses uploaded notes to guide explanations
- **Practice Questions** - Generates exercises and provides feedback

## Tech Stack

- React 18 + Vite 5
- Tailwind CSS 3.4

## Design: Marked Homework

An exercise-book look, kept quiet so the maths stays the focus:

- **Paper**: pale mint graph paper (#F4F7EC) with white "sheets" for grouped content
- **Typography**: Bricolage Grotesque (headings) + Atkinson Hyperlegible Next (body, designed for readability)
- **Colours**: leaf green for actions, lemon highlighter for selection, red pen for corrections and the margin rule
- **Signature**: tutor replies are laid out like a worked solution, with a red margin rule and step numbers hanging in the margin
- **Motion**: one moment only (the highlighter swipe on the welcome headline); everything else answers a click

## Project Structure

```
frontend/
├── src/
│   ├── App.jsx           # Main app with state management
│   ├── main.jsx          # React entry point
│   ├── styles.css        # Tailwind + custom styles
│   ├── lib/
│   │   ├── api.js        # Backend API calls
│   │   ├── notes.js      # Paste size, preview, merge (files go to /api/notes)
│   │   ├── storage.js    # localStorage wrapper
│   │   └── text.js       # Safe markdown renderer
│   ├── components/
│   │   ├── Avatar.jsx    # Tutor mascot SVG
│   │   ├── Button.jsx    # Primary/secondary buttons
│   │   ├── Field.jsx     # Input and textarea
│   │   ├── Rail.jsx      # Desktop sidebar
│   │   ├── BottomBar.jsx # Mobile navigation
│   │   └── ...
│   └── views/
│       ├── Welcome.jsx   # Name entry screen
│       ├── Dashboard.jsx # Learning options
│       ├── Chat.jsx      # Tutor conversation
│       ├── Practice.jsx  # Practice questions
│       └── Notes.jsx     # Notes upload
├── shared/
│   │   └── extractText.js  # PDF/TXT extraction used by both backends
├── server/               # Express backend (Option A): POST /api/notes, GET /health
├── netlify/
│   └── functions/        # Netlify backend (Option B): notes.js, health.js
├── netlify.toml          # /api/notes + /health redirects to functions
├── package.json
├── vite.config.js        # Dev server + API proxy
├── tailwind.config.js    # Design tokens
└── postcss.config.js
```

## API Contract

The frontend expects these backend endpoints:

### POST /api/chat
```json
{
  "sessionId": "uuid",
  "message": "string",
  "studentName": "string",
  "mode": "tutor" | "practice",
  "notesContext": "string (optional)"
}
```
Response: `{ "reply": "string", "meta": { "usedNotes": boolean } }`

### POST /api/practice/generate
```json
{
  "sessionId": "uuid",
  "topic": "string (optional)",
  "count": 3,
  "notesContext": "string (optional)"
}
```
Response: `{ "questions": [{ "id": "string", "question": "string", "answer": "string", "explanation": "string" }] }`

### POST /api/notes
Person 3. Multipart form: `file` (PDF or TXT), `sessionId`.

Response: `{ "text": "string", "fileName": "string", "warning": "string (optional)" }`

The frontend then sends that `text` as `notesContext` on chat and practice.

### POST /api/practice/check
```json
{
  "sessionId": "uuid",
  "questionId": "string (optional)",
  "question": "string",
  "correctAnswer": "string",
  "studentAnswer": "string"
}
```
Response: `{ "correct": boolean, "feedback": "string" }`

## Integration Notes

1. The Vite dev server proxies `/api` requests to `http://localhost:3001` (Express in `server/`); in production Netlify redirects them to `netlify/functions/`
2. PDF/TXT extraction is `POST /api/notes` in both backends, sharing `shared/extractText.js`. Paste is handled in the UI. Max file 5MB; scanned PDFs with no selectable text return 422 `{error}`
3. Session memory is managed server-side per `sessionId`
4. Max notes size: 12,000 characters (truncated client-side for paste, and server-side for uploads)

## Person 1 Deliverables ✓

- [x] Welcome page with student name input
- [x] Learning dashboard with greeting
- [x] Chatbot interface with messages, input, send button
- [x] Responsive design (mobile bottom bar, desktop sidebar)
- [x] Ready for AI integration (Person 2) and backend connection (Person 3)
