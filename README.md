# AI Songwriting Studio

A small Next.js app with two AI features: a lyric generator and a music prompt generator, backed by a credits system.

**Live app:** https://songwriting-studio-nine.vercel.app/login
**Test login:** temp@example.com / abc12*

## Features
- Lyric generator (topic, genre, mood, language), costs 5 credits
- Music prompt generator (idea, genre, mood, instruments, vocal style, tempo), costs 2 credits
- New users start with 10 credits. Credits are reserved atomically in the database and refunded if the AI call fails
- Email/password signup and login (Supabase Auth)
- History of past generations, stored in Postgres
- Responsive UI

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Postgres + Auth), Vercel, Google Gemini API (free tier)
## AI provider

- **Provider:** Google Gemini API via Google AI Studio, using the model `gemini-3.1-flash-lite`.
**Free-tier limits:** Google shows per-model limits (requests per minute, tokens per minute, requests per day) in the AI Studio rate-limit page rather than in its public docs. I checked the page for `gemini-3.1-flash-lite` on 18 December 2026. Limits are applied per project and can change, so the app handles 429 rate-limit errors by showing a retry message and refunding the credits.
- **Why I chose it:** the API key is free and needs no credit card, the limits are generous enough for a prototype, and it writes well in several languages (the app supports English, Urdu, Hindi, Spanish, French and Arabic).
- **Limitations:** the free tier is rate-limited, so heavy use can return temporary errors. Google may also use free-tier prompts to improve its products, so the app sends no personal data. The free tier is not available for users in the EEA, Switzerland or the UK.
- **Security:** the API key is only read on the server, in `lib/ai.ts`, and never reaches browser code.
- **Switching providers:** all AI calls go through one function, `generateText()`, in `lib/ai.ts`. Changing providers means editing that file and the environment variables. The routes, database and UI stay the same.

## How credits work
`supabase/migration.sql` defines three database functions:
- `reserve_credits`: one atomic `UPDATE ... WHERE credits >= cost`, so two simultaneous requests cannot both spend the same credits
- `complete_generation`: stores the AI output and marks the row done
- `refund_credits`: restores credits if the AI request fails

## Setup
1. Clone the repo and run `npm install`
2. Create a free Supabase project. In **Authentication → Providers → Email**, turn **Confirm email** off
3. Run `supabase/migration.sql` in the Supabase SQL Editor
4. Get a free Gemini API key at aistudio.google.com/apikey and choose a free model
5. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase → Project Settings → API Keys)
   - `GEMINI_API_KEY`, `GEMINI_MODEL`
6. Run `npm run dev` and open http://localhost:3000

## Deployment
Deployed on Vercel with the same four environment variables.

## Known limitations
- No rate limiting per user yet
- Free-tier AI limits can cause temporary errors under heavy use
- Email verification and password reset are not implemented