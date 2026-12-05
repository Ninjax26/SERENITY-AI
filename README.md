# Serenity AI

**A quieter space to check in, write, and reflect.**

Serenity AI is a React and TypeScript wellness project with an AI companion, mood tracking, private journaling, mindfulness exercises, and a peer community. It is for everyday reflection, not clinical or emergency care.

[Try the live app](https://serenityai-ten.vercel.app/) · [Run locally](#run-locally) · [Contribute](CONTRIBUTING.md)

## Run locally

Use Node.js 22 and npm. From the repository root:

```bash
cd SERENITY-AI/serene-ai-garden
npm ci
cp .env.example .env
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` using your project's public Supabase settings. See the [Supabase setup notes](SERENITY-AI/serene-ai-garden/supabase/NEW_PROJECT_RESTORE.md) for database and authentication setup.

To try AI features locally, set the server-only `GEMINI_API_KEY` and run `node --experimental-strip-types scripts/ai-dev-server.mjs` from the app directory in a second terminal. Vite forwards `/api/ai` to that harness. On Vercel, the function handles the route directly. Never put a private key in a `VITE_` variable.

## Code map

The [app directory](SERENITY-AI/serene-ai-garden/) is also Vercel's configured project root.

| Path within the app | Purpose |
| --- | --- |
| `src/App.tsx`, `src/pages/` | Routing and page composition |
| `src/components/` | Practice screens, shared UI, and lazy-loaded games in `games/` |
| `src/hooks/`, `src/lib/` | Auth state, theme, and shared logic |
| `api/ai.ts` | Server-side Gemini calls, authentication, and request limits |
| `supabase/` | Database policy SQL and setup notes |
| `tests/`, `scripts/` | Automated tests, local harness, and browser checks |
| `public/` | Branding and mindfulness audio |

## Verify

From the app directory, run `npm run typecheck`, `npm test`, and `npm run build`. To smoke-test the built UI, run `npm run preview` and then `npm run test:browser` in another terminal. Use `CHROME_PATH` if Chrome is installed somewhere nonstandard. Browser fixtures do not verify real OAuth, database writes, or Gemini.

For a quick demo, start with the grounding exercise on Home, then try Mood Tracker or a breathing exercise. Games load separately when opened.

## Privacy and safety

Serenity is not a clinical service, and AI responses can be wrong. The app does not provide monitored emergency support or claim end-to-end encryption. Review the [database policies](SERENITY-AI/serene-ai-garden/supabase/secure_app_tables.sql) and [staging checklist](SERENITY-AI/serene-ai-garden/supabase/STAGING_CHECK.md) before using real personal data.

[MIT License](LICENSE)
