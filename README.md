# Vektor AI — Psychometric Career Architecture

**Vektor AI** is a 100% free, full-stack Next.js application built for students. It combines a 60-question psychometric assessment with structured LLM reasoning to generate a personalized 5-year career dossier, interactive radar visualization, 30/90-day skill checklist, email report lookup (`/history`), and downloadable A4 PDF report.

Live Project Link : https://vektor-psychometric-test.vercel.app/
---

## Key Features

- **60-Dimension Psychometric Assessment (`/assessment`)**
  - Covers 6 structured sections: Personality Traits, Career Interests, Aptitude Indicators, Motivation & Career Drivers, Behavioural Tendencies (with reverse-scored procrastination detection), and Open-Ended reflections.
  - Auto-saves progress in `localStorage` and includes a 1-click **Fill Demo Profile & Answers** option for fast testing.
- **Automated Scoring & LLM Career Engine (`/api/generate-roadmap`)**
  - Computes normalized 0–100 section scores and constructs a labelled psychometric profile.
  - Queries NVIDIA NIM (`nvidia/nemotron-3.5-lightning-30b-a3b`) with strict JSON schema enforcement to produce an archetype, evidence-backed executive summary, top Indian-market career matches (with INR salary ranges), 30/90-day action plan, 5-year roadmap, blind spots, and India-vs-abroad guidance.
  - Caches generated dossiers in Supabase to avoid duplicate LLM calls.
- **Interactive Dossier & PDF Export (`/result`)**
  - Tabbed executive dossier (`Overview & Radar`, `Career Matches`, `Action & Risks`, `5-Year Timeline`) with a **Recharts** radar chart, interactive 30/90-day checklist, and Year 1–5 spotlight.
  - Supports shareable result URLs (`/result?id=<uuid>`) and one-click vector A4 PDF export via `jsPDF`.
- **Dossier Archive (`/history`)**
  - Look up any saved career dossier by email address via `/api/history`.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18
- **Styling & UI:** Tailwind CSS, Framer Motion, Radix UI (`components/ui/`), Lucide Icons, Sonner
- **Forms & Validation:** React Hook Form, Zod
- **Data Visualization & Export:** Recharts, `jsPDF`
- **Database:** Supabase (PostgreSQL with Row-Level Security enabled) via `@supabase/supabase-js`
- **AI Inference:** NVIDIA NIM Chat Completions API (`nvidia/nemotron-3.5-lightning-30b-a3b`)

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run [`supabase_schema.sql`](./supabase_schema.sql) to create `public.users`, `public.assessments`, indexes, and enable Row-Level Security.

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NVIDIA_API_KEY`

### 4. Run Development / Production

```bash
npm run dev
# or
npm run build && npm start
```

---

## Project Structure

```text
├── app/
│   ├── assessment/             # 60-question psychometric flow + demo autofill
│   ├── history/                # Email dossier archive lookup
│   ├── result/                 # Tabbed dossier dashboard & PDF export
│   ├── icon.svg                # Vektor AI vector favicon
│   ├── not-found.js            # Custom 404 page
│   ├── error.js                # Custom error boundary
│   └── api/
│       ├── submit-assessment/  # Atomic user upsert & 60-answer persistence
│       ├── generate-roadmap/   # Cached NVIDIA NIM dossier synthesis
│       ├── history/            # Email lookup endpoint
│       └── [[...path]]/        # Assessment & result fetch API
├── components/                 # UI components (Header, Footer, flows, charts)
├── hooks/                      # Custom React hooks
├── lib/                        # Psychometric questions & Supabase client
├── supabase_schema.sql         # PostgreSQL schema + RLS for Supabase
└── .env.example                # Environment variable template
```

---

## Security Notes

- **Server-Side DB Access & RLS:** Row-Level Security is enabled on `public.users` and `public.assessments` with no public policies. All reads and writes happen inside server-side Next.js API routes using `SUPABASE_SERVICE_ROLE_KEY`.
