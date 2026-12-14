# MockMate — AI Mock Interview Practice

A React + Vite mock-interview practice app with interview setup, role-specific sample questions, browser speech-to-text, answer review, and a session summary.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Current features

- Responsive landing page and interview setup.
- Frontend, React, MERN, full-stack, and software-engineering role presets.
- Technical, HR, and behavioral interview modes.
- Sample question sets with next/previous navigation.
- Browser speech recognition with English (India), English (US), and Hindi options.
- Editable transcript, manual typing fallback, and saved answers within the current session.
- Session summary with answered-question count and transcript review.

## Voice recognition notes

Voice transcription uses the browser's Web Speech API through `react-speech-recognition`. Support varies by browser and device; use a supported browser, allow microphone access, and test with HTTPS or localhost. The app remains usable with typed answers if speech recognition is unavailable.

## Important scope

This repository currently provides a frontend interview-practice prototype. It does **not** yet connect to an AI model, generate questions dynamically, evaluate answer correctness, or produce AI-generated scores. Those features require a secure backend and an AI API integration. Never expose private API keys in the React client.

## Tech stack

- React
- Vite
- JavaScript
- CSS
- Lucide React
- Web Speech API via react-speech-recognition
