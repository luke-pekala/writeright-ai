# ✍️ WriteRight AI

> AI documentation rewriter with 4 configurable style profiles. Streams rewrites in real time and renders a tracked-changes diff.

**DOCSTRUCT Phase 3 · App 2 of 5**

---

## Features

- **4 style profiles** — Concise, Formal, Developer, Beginner — each with a detailed Claude system prompt
- **Real-time streaming** — token-by-token output with an animated progress bar
- **Tracked-changes diff** — side-by-side view with word-level insertions (green underline) and deletions (red strikethrough)
- **Explain Changes** — a follow-up Claude call explaining the 3 most significant edits
- **Dark / light theme** — DOCSTRUCT design tokens throughout

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| AI | Claude claude-sonnet-4-20250514 via Anthropic API |
| Streaming | Server-Sent Events (fetch + ReadableStream) |
| Diff | Custom LCS-based word diff (no external lib) |
| Fonts | Geist + Geist Mono (Google Fonts) |
| Deployment | Netlify / Vercel (static) |

---

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/writeright-ai.git
cd writeright-ai
npm install

# 2. Add your API key
cp .env.example .env
# Edit .env and paste your key from console.anthropic.com

# 3. Run locally
npm run dev
# → http://localhost:3000
```

## Deploy to Netlify

1. Push to GitHub
2. Connect repo in [Netlify](https://app.netlify.com) → **Add new site → Import from Git**
3. Build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Add environment variable `VITE_ANTHROPIC_API_KEY` in **Site settings → Environment variables**
5. Click **Deploy**

## Deploy to Vercel

```bash
npm i -g vercel
vercel
# Follow prompts — set VITE_ANTHROPIC_API_KEY in the Vercel dashboard
```

## Project Structure

```
writeright-ai/
├── public/
├── src/
│   ├── components/
│   │   ├── StyleCard.jsx      # Profile selector tile
│   │   └── DiffView.jsx       # Side-by-side diff renderer
│   ├── utils/
│   │   ├── claude.js          # Streaming API helper
│   │   └── diff.js            # LCS word-diff algorithm
│   ├── styleProfiles.js       # All 4 style prompts
│   ├── App.jsx                # Main application
│   ├── main.jsx               # React entry point
│   └── index.css              # Global styles + animations
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_ANTHROPIC_API_KEY` | Your Anthropic API key (required) |

> ⚠️ This app calls the Anthropic API directly from the browser using `anthropic-dangerous-direct-browser-calls: true`. This is fine for personal tools and portfolios. For a public-facing product, proxy the API calls through a backend server to keep your key secret.

---

*Built with React · Claude API · Streaming SSE · Custom diff engine*
