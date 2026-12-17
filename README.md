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
- Browser text-to-speech reads each interview question aloud and supports replay.
- Editable transcript, manual typing fallback, and saved answers within the current session.
- Session report with an overall practice score and breakdown for technical/role relevance, grammar and clarity estimate, reasoning structure, examples, confidence wording, leadership evidence, completeness, and (when spoken answers are captured) estimated words per minute.
- Session summary with answered-question count, skipped-question count, and transcript review.
- Automatically saves every completed session, including all answers and score dimensions, in browser storage. A candidate profile shows average, best score, and skill averages; a dedicated results page lists every interview with its full score breakdown and answers.
- Separate profile and account-form page components with browser-local registration and login flows.

## Voice recognition notes

Voice transcription uses the browser's Web Speech API through `react-speech-recognition`. Support varies by browser and device; use a supported browser, allow microphone access, and test with HTTPS or localhost. The app remains usable with typed answers if speech recognition is unavailable.

## Important scope

This repository provides a frontend interview-practice prototype. Profiles, password verifiers, and completed session records are stored in the current browser's local storage; they are not synced across devices, sent to a server, or available to companies. The browser-local registration/login flow is a prototype, not production authentication. Add a backend with secure authentication and persistent storage before using this for cross-device accounts or sharing candidate information with companies. Questions come from a prepared question set and are read aloud by browser text-to-speech; it does not connect to a generative AI interviewer. Scores are transparent, local heuristics—not AI-generated feedback, a validated grammar assessment, an IQ test, or a hiring decision. Technical relevance is estimated from keywords; grammar and clarity, confidence, leadership, reasoning, and examples use text signals. Speaking pace uses speech-recognized word count divided by microphone recording time (including pauses). These signals do not determine actual ability or personality; transcribed text cannot assess accent or fluency. The app does not verify answer correctness or generate questions dynamically. Connecting to an AI model for adaptive interviewing and richer feedback requires a secure backend; never expose private API keys in the React client.

## Tech stack

- React
- Vite
- JavaScript
- CSS
- Lucide React
- Web Speech API via react-speech-recognition
