# IELTS Vocab & Writing Practice Platform

A full-stack learning platform for IELTS candidates. It helps learners pick up higher-level vocabulary (academic words, idioms, and collocations) and use it right away through recall exercises and a multi-draft writing flow.

The first version was a vanilla JavaScript, HTML, and CSS prototype. It has since been rebuilt as a TypeScript app with React, Vite, Express, and Prisma.

## Live demo

Deployment is still in progress. There is no public URL yet.

Local health check, once the API is running: `GET http://localhost:5000/api/health`

## What the app is for

Most language tools separate vocabulary study from writing. This project connects them in four stages:

1. **Text analysis and lexical extraction.** Learners paste text or an essay and pull out high-yield IELTS items (academic words, idioms, topic collocations), shown with definitions and example use.
2. **Active recall.** Flashcards for meaning and usage, plus fill-in-the-blank practice in context.
3. **Timed writing (Draft 1).** A countdown so practice feels closer to exam timing, with feedback aimed at the IELTS criteria: Lexical Resource, Grammatical Range and Accuracy, Coherence and Cohesion, and Task Achievement.
4. **Revision (Draft 2).** A second draft that applies target vocabulary and earlier feedback. Comparing the two drafts (word count, score change, what improved, what is still weak) is part of the product plan. Those comparison endpoints are not in the API yet.

## Tech stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS 4
- **Backend:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Evaluation:** scoring currently uses a local mock so development does not depend on a paid model API. The service is split out so a real LLM provider can be plugged in later.

## API

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks that the server is up and can reach the database |
| `POST` | `/api/essays` | Saves a Draft 1 essay (`prompt` and `content` are required) |

`PATCH /api/essays/:id/draft2` and `POST /api/essays/:id/review2` are planned. They are not implemented in `src/server.ts` yet.

The frontend dev server proxies `/api` to `http://localhost:5000` (see `vite.config.ts`).

## Local setup

You need Node.js 20 or newer, npm, and PostgreSQL 15 or newer.

### 1. Clone and install
```bash
git clone https://github.com/Hani-919/ielts-vocab.git
cd ielts-vocab
npm install
```
### 2. Environment and Database

Copy the example environment file and configure your local PostgreSQL credentials:
```bash
cp .env.example .env
```
Run the database migrations to set up the schema:
```bash
npx prisma migrate dev
```

### 3. Run Development Servers
#### Terminal 1 (Backend API):
```bash
npm run server
```
#### Terminal 2 (Frontend Client):
```
npm run dev
```
### 4. Verification & Type Checking
```
npx tsc --noEmit
npm run lint
```
