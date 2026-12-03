# TextRank — AI Content Detector & AI Humanizer

A full-stack Next.js App Router application built for Vercel with MongoDB Atlas persistence, real-time AI detection and tone-aware humanizing engines, authenticated workspaces, and Framer Motion animations.

## Live Capabilities

- **AI Content Detector (`/ai-detector`, `/api/tools/detect`)**: Evaluates perplexity, word entropy, burstiness (sentence-length variation), AI phrase density, Flesch-Kincaid grade, and sentence-level scoring (with optional free-tier Groq / Gemini / Hugging Face LLM hybrid scoring).
- **AI Humanizer (`/ai-humanizer`, `/api/tools/humanize`)**: Tone-aware (`Natural`, `Professional`, `Simple`, `Academic`) rewriting with before/after AI score tracking.
- **Workspaces, Reports & Auth**: HTTP-only JWT session cookies, bcrypt password hashing, saved report history, full report exports (`.txt`, `.json`, print/PDF), settings, billing plans, and contact/newsletter persistence.

## Environment Variables (Vercel / Local)

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority&appName=textrank
MONGODB_DB=textrank
JWT_SECRET=your-32-character-random-secret-key

# Optional free-tier AI boost
GROQ_API_KEY=
GEMINI_API_KEY=
HF_TOKEN=
OPENAI_API_KEY=
```

## Local Development & Production Build

```bash
npm install
npm run typecheck
npm run lint
npm run build
npm start
```
