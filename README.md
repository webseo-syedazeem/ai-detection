# TextRank — Intelligent Writing & SEO Workspace

A full-stack Next.js App Router application deployed on Vercel with MongoDB Atlas persistence, real-time AI detection & humanization engines, live DNS/SSL/RDAP/HTML SEO domain probes, authenticated workspaces, and Framer Motion animations.

## Live Capabilities

- **AI Content Detector (`/ai-detector`, `/api/tools/detect`)**: Evaluates perplexity, word entropy, burstiness (sentence-length variation), AI phrase density, and sentence-level scoring (with optional Gemini / OpenAI hybrid enrichment).
- **AI Humanizer (`/ai-humanizer`, `/api/tools/humanize`)**: Multi-pass tone-aware rewriting (`Natural`, `Professional`, `Simple`, `Academic`) with before/after AI score tracking.
- **Domain Authority Checker (`/da-checker`, `/api/tools/da-check`)**: SSRF-protected live DNS (`A`, `MX`, `NS`, `SPF`, `DMARC`), HTTPS/TLS/HSTS verification, RDAP domain age & registrar lookup, CDN detection, `robots.txt`/`sitemap.xml`, and HTML SEO audit (plus optional OpenPageRank integration).
- **Website Traffic Checker (`/traffic-checker`, `/api/tools/traffic-check`)**: Live sitemap scale, keyword extraction from page structure, visibility modeling, channel distribution, and 12-month trend analytics.
- **Workspaces, Reports & Auth**: HTTP-only JWT session cookies, bcrypt password hashing, saved report history, full report exports (`.txt`, `.json`, print/PDF), settings, billing plans, and contact/newsletter persistence.

## Environment Variables (Vercel / Local)

Copy `.env.example` to `.env.local` or configure in Vercel Project Settings:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority&appName=textrank
MONGODB_DB=textrank
JWT_SECRET=your-32-character-random-secret-key

# Optional enrichments
GEMINI_API_KEY=
OPENAI_API_KEY=
OPENPAGERANK_API_KEY=
```

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run typecheck
npm run lint
npm run build
npm start
```
