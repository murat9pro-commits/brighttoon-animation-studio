# BrightToon Animation Studio

TypeScript-based animation workspace exported from Google AI Studio for creating **YouTube Shorts (9:16)** and **horizontal YouTube videos (16:9)**, complete with built-in sample projects.

## Features
- **Aspect-ratio workflows:** Switch between vertical short-form (9:16) and standard horizontal (16:9) layouts.
- **Sample presets:** Start from included examples and adapt scenes or prompts.
- **Local dev setup:** Vite/TypeScript app paired with `server.ts` for local iteration.

## Run Locally
**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Set `GEMINI_API_KEY` in `.env.local` to your Gemini API key.
3. Run the app:
   `npm run dev`

## Repository Notes
- Original AI Studio reference: `https://ai.studio/apps/97fb28b9-8c5c-461a-8023-6273b9e5bb7b`
- Keep `.env.local` out of commits; use `.env.example` as a reference.
