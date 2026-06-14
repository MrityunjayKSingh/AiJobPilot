-- Create profiles table
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  phone text,
  location text,
  current_title text,
  experience_level text check (experience_level in ('junior', 'mid', 'senior', 'lead')),
  years_experience integer,
  skills text[],
  industries text[],
  work_experience jsonb,
  education jsonb,
  job_titles_seeking text[],
  remote_preference text check (remote_preference in ('remote', 'onsite', 'hybrid', 'any')),
  preferred_locations text[],
  salary_expectation text,
  cover_letter_tone text check (cover_letter_tone in ('formal', 'casual', 'enthusiastic')),
  linkedin_url text,
  portfolio_url text,
  work_authorization text check (work_authorization in ('citizen', 'permanent_resident', 'visa_required')),
  resume_pdf_url text,
  is_complete boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Create agent_runs table
create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'running' check (status in ('running', 'completed', 'failed')),
  job_title_searched text,
  location_searched text,
  jobs_found integer default 0,
  started_at timestamptz default now(),
  completed_at timestamptz
);

-- Create jobs table
create table jobs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references agent_runs(id) on delete set null,
  user_id uuid not null references profiles(id) on delete cascade,
  source text not null check (source in ('search', 'url')),
  source_url text,
  external_apply_url text,
  title text not null,
  company text not null,
  location text,
  salary text,
  job_type text check (job_type in ('fulltime', 'parttime', 'contract')),
  about_role text,
  responsibilities text[],
  requirements text[],
  nice_to_have text[],
  benefits text[],
  about_company text,
  match_score integer check (match_score >= 0 and match_score <= 100),
  match_reason text,
  matched_skills text[],
  missing_skills text[],
  company_research jsonb,
  found_at timestamptz default now()
);

-- Create agent_logs table
create table agent_logs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references agent_runs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  message text not null,
  level text not null check (level in ('info', 'success', 'warning', 'error')),
  job_id uuid references jobs(id) on delete set null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table profiles enable row level security;
alter table agent_runs enable row level security;
alter table jobs enable row level security;
alter table agent_logs enable row level security;

-- Create RLS policies for profiles
create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Create RLS policies for agent_runs
create policy "Users can view their own agent runs"
  on agent_runs for select
  using (auth.uid() = user_id);

create policy "Users can insert agent runs"
  on agent_runs for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own agent runs"
  on agent_runs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Create RLS policies for jobs
create policy "Users can view their own jobs"
  on jobs for select
  using (auth.uid() = user_id);

create policy "Users can insert jobs"
  on jobs for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own jobs"
  on jobs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Create RLS policies for agent_logs
create policy "Users can view their own agent logs"
  on agent_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert agent logs"
  on agent_logs for insert
  with check (auth.uid() = user_id);

-- Create indexes for performance
create index idx_agent_runs_user_id on agent_runs(user_id);
create index idx_jobs_user_id on jobs(user_id);
create index idx_jobs_run_id on jobs(run_id);
create index idx_agent_logs_user_id on agent_logs(user_id);
create index idx_agent_logs_run_id on agent_logs(run_id);
