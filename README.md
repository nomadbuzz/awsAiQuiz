# AWS AI Practitioner Exam Prep

A Next.js (App Router) study app for the **AWS Certified AI Practitioner (AIF-C01)** exam. Questions load from a YAML bank (300-question layout) with practice mode, flashcards, bookmarks, domain overview, optional exam simulation, and a small statistics dashboard.

## Prerequisites

- Node.js 20+
- npm

## Setup

```bash
cd "/Users/buzz/Projects/AWS quiz"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Question data (YAML)

Place your full question bank at:

**`public/data/aws-ai-practitioner-300.yaml`**

Resolution order:

1. **`AWS_QUIZ_YAML_PATH`** — optional absolute path override  
2. **`public/data/aws-ai-practitioner-300.yaml`** (canonical)  
3. Legacy paths: project `aws_aif_c01_study_questions.yaml` (repo root or previous absolute path)

The app precomputes a lowercase **`searchIndex`** per question for faster filtering/search on large banks. Data is read once per server process and deduped per request with React `cache()`.

If no file loads, the app uses built-in mock questions.

## Scripts

| Command         | Description             |
| --------------- | ----------------------- |
| `npm run dev`   | Development server      |
| `npm run build` | Production build        |
| `npm run start` | Run production server   |
| `npm run lint`  | ESLint (Next.js config) |

## Features

- **Practice**: collapsible filters (badge = active structured filters), shuffle, random next, timer, scoring, reveal-only, bookmarks, keyboard shortcuts, “Log session to stats”
- **Flashcards**: flip animation, optional explanations, shuffle deck, persisted index
- **Bookmarks**: `localStorage`, export to JSON
- **Exam simulation**: 65-minute timer, shuffled subset, submit for score (logged to stats)
- **Stats**: recent sessions (exam + manually logged practice)
- **Theme**: dark default, light/system via navbar (`next-themes`)

## Tech stack

Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, `js-yaml`, `lucide-react`, `canvas-confetti`, `next-themes`.

## Project layout

- `public/data/` — YAML data served statically and read on the server from the same path
- `src/app/` — App Router pages + Suspense-wrapped async content loaders
- `src/components/` — UI, layout, practice, flashcards, exam, etc.
- `src/lib/` — YAML loader, filters, storage, filter helpers
- `src/types/` — Shared types (`QUESTION_BANK_TARGET_SIZE` = 300)

This project is an independent study aid and is not affiliated with AWS.
