# JobPilot

An AI-powered job hunting assistant. Set up your profile once, let the agent find and score jobs from Adzuna against your actual skills, research companies before you apply, and track everything on a dashboard.

---

## What It Does

1. **Profile setup** — fill your profile or upload a resume and let GPT-4o extract all fields automatically
2. **Job discovery** — search by title and location; the agent pulls results from Adzuna and scores every job 0–100 against your profile using GPT-4o
3. **Company research** — click Research Company on any job; a Browserbase session opens, Stagehand navigates the company's public pages, and GPT-4o synthesizes a structured dossier (tech stack, culture, your edge, interview prep)
4. **Dashboard** — live stats, recent activity feed, and analytics charts (jobs over time, match distribution, research activity)

---

## Tech Stack

| Layer | Tool | Version |
|---|---|---|
| Framework | Next.js App Router | 16.2.9 |
| Language | TypeScript strict | ^5 |
| Backend (DB + Auth + Storage) | InsForge | ^1.4.0 |
| Cloud browser | Browserbase SDK | ^2.14.0 |
| AI browser control | Stagehand | ^3.5.0 |
| AI model | OpenAI GPT-4o | ^6.42.0 |
| Job discovery | Adzuna API | — |
| Analytics | PostHog | posthog-js ^1.386, posthog-node ^5.36 |
| PDF generation | @react-pdf/renderer | ^4.5.1 |
| PDF parsing | pdf-parse | ^2.4.5 |
| Charts | recharts | ^3.8.1 |
| Schema validation | Zod | ^4.4.3 |
| Styling | Tailwind CSS v4 | ^4 |
| React | React 19 | 19.2.4 |

---

## Project Structure

```
/
├── app/
│   ├── layout.tsx                   # Root layout — PostHog provider
│   ├── page.tsx                     # Homepage
│   ├── (auth)/
│   │   ├── login/page.tsx           # Google + GitHub OAuth
│   │   └── callback/page.tsx        # OAuth callback handler
│   ├── dashboard/page.tsx           # Stats, activity, analytics
│   ├── profile/page.tsx             # Profile form + resume management
│   ├── find-jobs/
│   │   ├── page.tsx                 # Search controls + paginated job list
│   │   └── [id]/page.tsx            # Job details + company research
│   └── api/
│       ├── auth/
│       │   ├── initiate/route.ts    # OAuth initiation (Route Handler)
│       │   └── callback/route.ts    # OAuth code exchange (Route Handler)
│       ├── agent/
│       │   ├── find/route.ts        # Trigger Adzuna job discovery
│       │   └── research/route.ts    # Trigger company research agent
│       └── resume/
│           ├── generate/route.ts    # Generate PDF resume from profile
│           └── extract/route.ts     # Extract profile fields from uploaded PDF
├── agent/
│   ├── adzuna.ts                    # Adzuna API + GPT-4o job scoring
│   ├── research.ts                  # Browserbase + Stagehand + GPT-4o dossier
│   ├── matcher.ts                   # GPT-4o match scoring logic
│   └── extractor.ts                 # GPT-4o job description structuring
├── actions/
│   ├── auth.ts                      # logoutAction Server Action
│   └── profile.ts                   # Profile save/update Server Actions
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── NavLinks.tsx             # Client component for active link state
│   ├── dashboard/
│   │   ├── StatsBar.tsx
│   │   ├── RecentActivity.tsx
│   │   └── AnalyticsCharts.tsx
│   ├── profile/
│   │   ├── ProfileForm.tsx
│   │   ├── ResumeUpload.tsx
│   │   └── CompletionIndicator.tsx
│   ├── find-jobs/
│   │   ├── SearchControls.tsx
│   │   ├── JobsTable.tsx
│   │   └── JobFilters.tsx
│   └── job-details/
│       ├── JobInfo.tsx
│       ├── MatchScore.tsx
│       ├── JobDescription.tsx
│       └── CompanyResearch.tsx
├── lib/
│   ├── insforge-server.ts           # createInsforgeServer() factory
│   ├── browserbase.ts               # Browserbase client
│   ├── posthog-client.ts            # PostHog browser client
│   ├── posthog-server.ts            # PostHog server client
│   └── utils.ts                     # Shared utilities (formatTimeAgo, etc.)
├── types/index.ts                   # Shared TypeScript types
├── migrations/                      # InsForge SQL migrations
└── proxy.ts                         # Next.js 16 proxy (replaces middleware)
```

---

## Database Schema (InsForge / Postgres)

### `profiles`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | References `auth.users` — no separate `user_id` column |
| full_name | text | |
| email | text | Pre-filled from OAuth |
| phone | text | |
| location | text | City, country |
| current_title | text | |
| experience_level | text | `junior` / `mid` / `senior` / `lead` |
| years_experience | integer | |
| skills | text[] | |
| industries | text[] | |
| work_experience | jsonb | Up to 3 roles |
| education | jsonb | Degree, field, institution, year |
| job_titles_seeking | text[] | |
| remote_preference | text | `remote` / `onsite` / `hybrid` / `any` |
| preferred_locations | text[] | |
| salary_expectation | text | |
| cover_letter_tone | text | `formal` / `casual` / `enthusiastic` |
| linkedin_url | text | |
| portfolio_url | text | |
| work_authorization | text | `citizen` / `permanent_resident` / `visa_required` |
| resume_pdf_url | text | InsForge Storage URL |
| is_complete | boolean | |
| created_at / updated_at | timestamptz | |

### `jobs`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| run_id | uuid | References `agent_runs` |
| user_id | uuid | References `profiles` |
| source | text | `search` / `url` |
| source_url | text | Original Adzuna listing URL |
| external_apply_url | text | Direct apply URL |
| title | text | |
| company | text | |
| location | text | |
| salary | text | |
| job_type | text | `fulltime` / `parttime` / `contract` |
| about_role | text | |
| responsibilities | text[] | |
| requirements | text[] | |
| nice_to_have | text[] | |
| benefits | text[] | |
| about_company | text | |
| match_score | integer | 0–100 |
| match_reason | text | GPT-4o explanation |
| matched_skills | text[] | |
| missing_skills | text[] | |
| company_research | jsonb | Full dossier from research agent |
| found_at | timestamptz | |

### `agent_runs`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid | References `profiles` |
| status | text | `running` / `completed` / `failed` |
| job_title_searched | text | |
| location_searched | text | |
| jobs_found | integer | |
| started_at | timestamptz | |
| completed_at | timestamptz | |

### `agent_logs`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| run_id | uuid | References `agent_runs` |
| user_id | uuid | References `profiles` |
| message | text | |
| level | text | `info` / `success` / `warning` / `error` |
| job_id | uuid | Optional — related job |
| created_at | timestamptz | |

All four tables have Row Level Security enabled. Every policy filters by `auth.uid()` — users can only read and write their own data.

---

## API Routes

### Auth

| Method | Route | Description |
|---|---|---|
| GET | `/api/auth/initiate?provider=google` | Starts Google OAuth flow |
| GET | `/api/auth/initiate?provider=github` | Starts GitHub OAuth flow |
| GET | `/api/auth/callback?code=...` | Exchanges OAuth code, sets session cookies, redirects to `/dashboard` |

Auth uses Route Handlers (not Server Actions) so `httpOnly` session cookies can be set on redirect responses.

### Agent

| Method | Route | Body | Description |
|---|---|---|---|
| POST | `/api/agent/find` | `{ jobTitle, location }` | Calls Adzuna, scores all jobs with GPT-4o, writes to DB |
| POST | `/api/agent/research` | `{ jobId }` | Opens Browserbase session, browses company pages, saves dossier to `jobs.company_research` |

### Resume

| Method | Route | Body | Description |
|---|---|---|---|
| POST | `/api/resume/extract` | `FormData` with PDF file | GPT-4o reads uploaded PDF and returns structured profile fields |
| POST | `/api/resume/generate` | — | GPT-4o writes resume content, renders PDF with @react-pdf/renderer, uploads to InsForge Storage |

---

## Third-Party Services

### InsForge
Provides Postgres database, Google/GitHub OAuth, file storage, and Row Level Security.

**Project:** `AIJobFinder` — `https://zr4crh5x.ap-southeast.insforge.app`

```env
NEXT_PUBLIC_INSFORGE_URL=https://zr4crh5x.ap-southeast.insforge.app
NEXT_PUBLIC_INSFORGE_ANON_KEY=your_anon_key
```

Important: database queries use `insforge.database.from("table")` — not `insforge.from()`.

---

### OpenAI
GPT-4o is used for job scoring, company dossier synthesis, resume extraction, and resume generation.

```env
OPENAI_API_KEY=sk-...
```

---

### Browserbase + Stagehand
Browserbase runs cloud browser sessions. Stagehand wraps Playwright with `extract(instruction, schema)` — describe what to pull from a page in natural language with a Zod schema, and it returns typed structured data.

```env
BROWSERBASE_API_KEY=bb-...
BROWSERBASE_PROJECT_ID=your_project_id
```

Sign up at [browserbase.com](https://browserbase.com).

**Usage pattern:**
```typescript
const session = await bb.sessions.create({ projectId, timeout: 120 });
const stagehand = new Stagehand({
  env: "BROWSERBASE",
  browserbaseSessionID: session.id,
  model: { modelName: "gpt-4o", apiKey: process.env.OPENAI_API_KEY! },
  // ...
});
await stagehand.init();
const page = stagehand.context.activePage();
await page.goto("https://stripe.com");
const data = await stagehand.extract(
  "What does this company do and what is their tech stack?",
  z.object({ summary: z.string(), techStack: z.array(z.string()) })
);
await stagehand.close();
```

---

### Adzuna
Job search API, filtered to IT jobs.

```env
ADZUNA_APP_ID=your_app_id
ADZUNA_APP_KEY=your_app_key
```

Register at [developer.adzuna.com](https://developer.adzuna.com). Free tier available.

Endpoint: `GET https://api.adzuna.com/v1/api/jobs/{country}/search/1?category=it-jobs&what={title}&where={location}`

---

### PostHog
Event tracking. Dashboard charts are computed from DB data (not the PostHog query API).

```env
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Events tracked:

| Event | Properties |
|---|---|
| `job_search_started` | `userId`, `jobTitle`, `location` |
| `job_found` | `userId`, `source`, `matchScore` |
| `profile_completed` | `userId` |
| `company_researched` | `userId`, `jobId`, `company` |

Server-side: always call `await posthog.shutdown()` before the response — the node client is not auto-flushed.

---

## Environment Variables

```env
# InsForge
NEXT_PUBLIC_INSFORGE_URL=https://zr4crh5x.ap-southeast.insforge.app
NEXT_PUBLIC_INSFORGE_ANON_KEY=

# OpenAI
OPENAI_API_KEY=sk-

# Browserbase
BROWSERBASE_API_KEY=bb-
BROWSERBASE_PROJECT_ID=

# Adzuna
ADZUNA_APP_ID=
ADZUNA_APP_KEY=

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=phc_
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- Accounts on: InsForge, OpenAI, Browserbase, Adzuna, PostHog

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create `.env.local` in the project root and fill in all variables from the section above.

### 3. Apply the database migration

```bash
npx @insforge/cli db push
```

This runs `migrations/20260612073629_create-initial-schema.sql` — creates all tables, indexes, and RLS policies.

### 4. Add OAuth redirect URL

In your InsForge project settings → Auth → Allowed redirect URLs, add:

```
http://localhost:3000/api/auth/callback
```

For production, add your deployed URL too.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Data Flow

### Job discovery

```
User enters job title + location → POST /api/agent/find
  → Adzuna API returns 10 job listings
  → GPT-4o scores each against user profile (0–100)
  → Results written to jobs table
  → Find Jobs page refreshes with new rows
```

### Company research

```
User clicks "Research Company" → POST /api/agent/research
  → Fetch job's source_url to resolve real employer domain
  → Browserbase session created
  → Stagehand navigates company homepage + up to 3 sub-pages
  → GPT-4o synthesizes dossier from extracted content + job posting + user profile
  → Dossier saved to jobs.company_research (jsonb)
  → Job details page refreshes showing full dossier
```

### Resume operations

```
Upload PDF → POST /api/resume/extract
  → pdf-parse extracts raw text
  → GPT-4o returns structured profile fields as JSON
  → Form auto-fills; user reviews and saves manually

Click Generate Resume → POST /api/resume/generate
  → GPT-4o writes polished resume content
  → @react-pdf/renderer renders to PDF buffer
  → PDF uploaded to InsForge Storage at resumes/{user_id}/resume.pdf
  → resume_pdf_url saved to profiles table
```

---

## Key Architectural Decisions

**Why Route Handlers for auth, not Server Actions?**
OAuth requires setting `httpOnly` session cookies on a redirect response. Server Actions in Next.js 16 cannot set cookies on redirects — only Route Handlers can.

**Why `proxy.ts` instead of `middleware.ts`?**
Next.js 16 renames the middleware entrypoint to `proxy.ts` with a named `proxy` export. `updateSession()` from `@insforge/sdk/ssr` validates and refreshes the session token on every request through the proxy.

**Why call `clearAuthCookies()` explicitly on logout?**
`insforge.auth.signOut()` only clears the in-memory session. The `insforge_access_token` and `insforge_refresh_token` cookies in the browser are untouched. Without explicitly calling `clearAuthCookies(cookieStore)` from `@insforge/sdk/ssr`, the proxy finds the still-valid cookies on the `/login` request and redirects back to `/dashboard`.

**Why `insforge.database.from()` and not `insforge.from()`?**
The InsForge SDK namespaces the database client under `.database`. Calling `.from()` directly on the top-level client throws at runtime. All DB queries go through `insforge.database.from("table")`.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
