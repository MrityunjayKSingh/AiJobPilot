# Memory — Phase 1 Foundation Complete + InsForge Setup

Last updated: 2026-06-12

## What was built

**Phase 1 Foundation — ALL COMPLETE:**

1. **Homepage** — Full UI with Navbar, Hero, Features, Testimonial, BottomCTA, Footer. Auto-redirects authenticated users to dashboard.
2. **Auth** — Google + GitHub OAuth via InsForge. Login page, callback handler, middleware protecting /dashboard, /profile, /find-jobs routes.
3. **PostHog** — Browser client (`lib/posthog-client.ts`) and server client (`lib/posthog-server.ts`). PostHog provider wraps entire app in root layout. User identification happens on login callback.
4. **Database Schema** — Four tables created via migration:
   - `profiles` — User profile data with 24 columns (skills, experience, preferences, etc.)
   - `agent_runs` — Job search runs with status tracking
   - `jobs` — Job listings with match scores, company research jsonb column
   - `agent_logs` — Structured logging for agent operations
   - All tables have RLS policies filtering by user_id
5. **Storage** — `resumes` bucket created (private) for storing user resume PDFs

**InsForge Setup:**
- CLI authenticated and project linked (Project ID: 97c49009-c1ed-4255-b1dd-eaf26e590f7e)
- Project base URL: https://zr4crh5x.ap-southeast.insforge.app
- InsForge skills installed: insforge, insforge-cli, insforge-debug, find-skills

## Decisions made

- InsForge handles entire backend: auth, database, storage, realtime
- Database uses Postgres with PostgREST for API (InsForge managed)
- All user data filtered by auth.uid() in RLS policies — security-first architecture
- Storage bucket is private — file access controlled via InsForge SDK with RLS
- Root layout is Client Component to wrap PHProvider — metadata still works in Next.js 16
- Middleware matches all routes except api/, _next/, favicon (standard Next.js pattern)

## Current state

- Foundation complete ✓
- No build errors
- Environment variables needed: NEXT_PUBLIC_INSFORGE_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_POSTHOG_KEY, NEXT_PUBLIC_POSTHOG_HOST, POSTHOG_API_KEY, POSTHOG_HOST
- All database tables deployed and RLS enforced
- PostHog initialized but no events yet (waiting for feature implementations)
- Homepage → login flow → dashboard working end-to-end (dashboard is stub)

## Next session starts with

Phase 2 Task 05 — Profile Page Full UI. Build complete profile form with:
- Completion percentage ring at top
- Resume upload section (drag & drop, PDF only)
- Personal Info (Full Name, Email, Phone, Location, LinkedIn, Portfolio, Work Auth)
- Professional Info (Job Title, Experience Level, Years, Skills tags, Industries tags)
- Work Experience (up to 3 roles with Company, Title, Dates, Currently Working, Responsibilities)
- Education (Degree, Field, Institution, Graduation Year)
- Job Preferences (Titles Seeking, Remote Preference, Salary, Preferred Locations, Cover Letter Tone)
- Save Profile button at bottom

Use mock data for initial build — no save logic yet.

## Open questions

- Should profile have a "draft" vs "published" state? (Current plan: auto-save, no drafts)
- Resume extraction from PDF — should it auto-save or show extracted data for review first? (Plan: show for review, user clicks Save)
- How should we handle incomplete profiles on dashboard? (Plan: banner at top with completion percentage and missing field tags)

