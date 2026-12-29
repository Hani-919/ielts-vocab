# IELTS Vocab & Writing Practice Platform

A full-stack learning platform designed to help IELTS candidates acquire lexical resource (C1/C2 vocabulary, idioms, collocations) and immediately apply it through active recall exercises and an iterative, multi-draft writing workflow.

Originally prototyped in vanilla JavaScript/HTML/CSS, the application was re-architected into an end-to-end TypeScript stack using React, Node.js/Express, and Prisma ORM.

---

## 🚀 Live Demo
> **Live App:** *(Deployment in progress)*  
> **API Health:** `GET /api/health`

---

## 🎯 The Core Learning Loop

Most language tools decouple vocabulary acquisition from production. This app bridges that gap through a continuous four-stage cycle:

1. **Text Analysis & Lexical Extraction:**
   - Learners input text or essays to extract high-yield IELTS lexical items (academic words, idioms, topic-specific collocations).
   - Structured visual display of extracted terms with definitions and usage contexts.

2. **Active Recall & Practice:**
   - **Flashcards:** Spaced-style review for meaning and usage.
   - **Fill-in-the-Blank:** Context-based retrieval practice to build memory retention.

3. **Timed Exam Application (Draft 1):**
   - Simulated test environment with a countdown timer to practice real exam constraints.
   - Band score estimation across IELTS criteria (Lexical Resource, Grammatical Range & Accuracy, Coherence & Cohesion, Task Achievement).

4. **Iterative Revision & Comparison (Draft 2):**
   - Candidates produce a second draft applying target vocabulary and addressing initial feedback.
   - **Comparative Analytics Engine:** Compares Draft 1 against Draft 2, computing word count changes, band score deltas, concrete improvements observed, and remaining areas for growth.

---

## 🛠️ Architecture & Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database & ORM:** Prisma ORM with SQLite (development) / PostgreSQL (production)
- **Evaluation Engine:** Decoupled evaluation service currently operating via an automated mock engine for cost-effective local development, structured for plug-and-play LLM/AI provider integration.

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/essays` | Saves an initial Draft 1 submission |
| `PATCH` | `/api/essays/:id/draft2` | Persists Draft 2 revisions for an existing essay |
| `POST` | `/api/essays/:id/review2` | Evaluates Draft 2 and returns comparative analytics |

---

## 🏁 Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/your-username/ielts-vocab.git
cd ielts-vocab
npm install
```markdown
### 2. Database Migration
```bash
npx prisma migrate dev
### 3. Run Development Servers
npm run dev
### 4. Type Checking
bash
npx tsc --noEmit
````

