-- 0001_schema.sql
-- Daywell backend schema for Supabase (Postgres, Auth, Realtime, Storage)
-- Manual-first life planner; AI is optional.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Private schema for server-only configuration (never exposed via PostgREST)
CREATE SCHEMA IF NOT EXISTS private;

-- ============================================================================
-- 1. PLAN CONFIG & SERVER-ONLY ADMIN ALLOWLIST
-- ============================================================================

-- Single source of truth for plan pricing, trial length, and limits
CREATE TABLE public.plan_configs (
  plan_code text PRIMARY KEY CHECK (plan_code IN ('free', 'premium', 'calling')),
  display_name text NOT NULL,
  price_monthly_cents integer NOT NULL DEFAULT 0 CHECK (price_monthly_cents >= 0),
  price_yearly_cents integer NOT NULL DEFAULT 0 CHECK (price_yearly_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  is_waitlist_only boolean NOT NULL DEFAULT false,
  coming_soon boolean NOT NULL DEFAULT false,
  trial_days integer NOT NULL DEFAULT 0 CHECK (trial_days >= 0),
  max_active_goals integer NOT NULL CHECK (max_active_goals > 0),
  max_shared_goals integer NOT NULL CHECK (max_shared_goals >= 0),
  max_shared_goal_members integer NOT NULL CHECK (max_shared_goal_members >= 1),
  max_areas integer NOT NULL CHECK (max_areas > 0),
  max_ai_requests_per_day integer NOT NULL CHECK (max_ai_requests_per_day >= 0),
  max_upload_mb integer NOT NULL CHECK (max_upload_mb > 0),
  realtime_enabled boolean NOT NULL DEFAULT true,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.plan_configs (
  plan_code,
  display_name,
  price_monthly_cents,
  price_yearly_cents,
  is_waitlist_only,
  coming_soon,
  trial_days,
  max_active_goals,
  max_shared_goals,
  max_shared_goal_members,
  max_areas,
  max_ai_requests_per_day,
  max_upload_mb,
  realtime_enabled,
  features
) VALUES
  (
    'free',
    'Free',
    0,
    0,
    false,
    false,
    0,
    5,
    1,
    3,
    5,
    3,
    10,
    true,
    '{"study_workspace": true, "shared_goal_mode": "scoreboard", "no_card_trial": false}'::jsonb
  ),
  (
    'premium',
    'Premium',
    2000,
    18000,
    false,
    false,
    7,
    100,
    25,
    25,
    25,
    50,
    100,
    true,
    '{"study_workspace": true, "shared_goal_mode": "leaderboard", "no_card_trial": true}'::jsonb
  ),
  (
    'calling',
    'Calling',
    10000,
    0,
    true,
    true,
    0,
    100,
    25,
    25,
    25,
    100,
    100,
    true,
    '{"waitlist_only": true, "payments_enabled": false}'::jsonb
  )
ON CONFLICT (plan_code) DO NOTHING;

-- Server-synced cache of ADMIN_EMAILS env var (never editable by clients)
CREATE TABLE private.admin_emails (
  email text PRIMARY KEY CHECK (email = lower(trim(email))),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. USER PROFILES, PREFERENCES & LIFE AREAS
-- ============================================================================

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (length(trim(email)) > 3),
  name text NOT NULL DEFAULT 'Daywell User' CHECK (length(trim(name)) >= 1),
  initials text NOT NULL DEFAULT 'DW',
  avatar_url text,
  role_label text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT 'UTC',
  ai_coach_enabled boolean NOT NULL DEFAULT true,
  quiet_hours jsonb NOT NULL DEFAULT '{"enabled": false, "start": "22:00", "end": "07:00"}'::jsonb,
  onboarding_done boolean NOT NULL DEFAULT false,
  trial_started_at timestamptz,
  device_id_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX profiles_email_lower_uidx ON public.profiles (lower(email));
CREATE UNIQUE INDEX profiles_device_id_hash_uidx ON public.profiles (device_id_hash) WHERE device_id_hash IS NOT NULL;

CREATE TABLE public.notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  daily_briefing boolean NOT NULL DEFAULT true,
  task_reminders boolean NOT NULL DEFAULT true,
  habit_nudges boolean NOT NULL DEFAULT true,
  exam_alerts boolean NOT NULL DEFAULT true,
  focus_chime boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(trim(name)) >= 1),
  color_token text NOT NULL DEFAULT 'green' CHECK (color_token IN ('green', 'blue', 'amber', 'rose', 'slate', 'violet')),
  niche text NOT NULL CHECK (niche IN ('Education', 'Trading', 'Fitness', 'Business', 'Personal', 'Real life')),
  is_protected boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- "Real life" protected area must stay named 'Real life' and cannot be archived
  CHECK (NOT is_protected OR (niche = 'Real life' AND archived_at IS NULL))
);

CREATE INDEX areas_user_id_idx ON public.areas (user_id);
CREATE UNIQUE INDEX areas_user_active_name_uidx ON public.areas (user_id, lower(name)) WHERE archived_at IS NULL;
CREATE UNIQUE INDEX areas_user_protected_uidx ON public.areas (user_id) WHERE is_protected = true;

-- ============================================================================
-- 3. STUDY WORKSPACE TABLES (linked by Tasks & Time Blocks)
-- ============================================================================

CREATE TABLE public.user_study_settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  installed boolean NOT NULL DEFAULT false,
  weekly_hour_target integer NOT NULL DEFAULT 18 CHECK (weekly_hour_target BETWEEN 1 AND 120),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.study_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL CHECK (length(trim(code)) >= 1),
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  instructor text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'green' CHECK (color IN ('green', 'blue', 'amber', 'rose')),
  target_hours_per_week integer NOT NULL DEFAULT 5 CHECK (target_hours_per_week BETWEEN 1 AND 80),
  credits integer NOT NULL DEFAULT 3 CHECK (credits BETWEEN 0 AND 30),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_courses_user_id_idx ON public.study_courses (user_id);

CREATE TABLE public.study_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  mastered boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_subjects_user_id_idx ON public.study_subjects (user_id);
CREATE INDEX study_subjects_course_id_idx ON public.study_subjects (course_id);

CREATE TABLE public.import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.study_courses(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES public.study_subjects(id) ON DELETE SET NULL,
  bucket_id text NOT NULL DEFAULT 'imports',
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text,
  file_size_bytes bigint CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  error_message text,
  result_payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX import_jobs_user_id_idx ON public.import_jobs (user_id, created_at DESC);
CREATE INDEX import_jobs_course_id_idx ON public.import_jobs (course_id);
CREATE INDEX import_jobs_subject_id_idx ON public.import_jobs (subject_id);

CREATE TABLE public.study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.study_subjects(id) ON DELETE SET NULL,
  import_job_id uuid REFERENCES public.import_jobs(id) ON DELETE SET NULL,
  file_name text NOT NULL CHECK (length(trim(file_name)) >= 1),
  file_size_bytes bigint CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  file_size_label text NOT NULL DEFAULT '',
  storage_path text,
  pages integer NOT NULL DEFAULT 1 CHECK (pages >= 1),
  summary_status text NOT NULL DEFAULT 'idle' CHECK (summary_status IN ('idle', 'summarized')),
  summary_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_materials_user_id_idx ON public.study_materials (user_id);
CREATE INDEX study_materials_course_id_idx ON public.study_materials (course_id);
CREATE INDEX study_materials_subject_id_idx ON public.study_materials (subject_id);
CREATE INDEX study_materials_import_job_id_idx ON public.study_materials (import_job_id);

CREATE TABLE public.study_timetable_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.study_subjects(id) ON DELETE SET NULL,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')),
  start_time time NOT NULL,
  end_time time NOT NULL,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  location text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'Deep Study' CHECK (kind IN ('Lecture', 'Deep Study', 'Lab', 'Revision')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

CREATE INDEX study_timetable_events_user_id_idx ON public.study_timetable_events (user_id, day_of_week, start_time);
CREATE INDEX study_timetable_events_course_id_idx ON public.study_timetable_events (course_id);
CREATE INDEX study_timetable_events_subject_id_idx ON public.study_timetable_events (subject_id);

CREATE TABLE public.study_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  horizon text NOT NULL CHECK (horizon IN ('Daily', 'Weekly')),
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  duration_minutes integer NOT NULL DEFAULT 45 CHECK (duration_minutes > 0 AND duration_minutes <= 720),
  done boolean NOT NULL DEFAULT false,
  scheduled_for text NOT NULL DEFAULT '',
  plan_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_plans_user_date_idx ON public.study_plans (user_id, plan_date);
CREATE INDEX study_plans_course_id_idx ON public.study_plans (course_id);

CREATE TABLE public.study_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  target_hours numeric(6,2) NOT NULL CHECK (target_hours > 0),
  logged_hours numeric(6,2) NOT NULL DEFAULT 0 CHECK (logged_hours >= 0),
  deadline text NOT NULL DEFAULT '',
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_goals_user_id_idx ON public.study_goals (user_id);
CREATE INDEX study_goals_course_id_idx ON public.study_goals (course_id);

CREATE TABLE public.study_exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.study_courses(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  exam_date date NOT NULL,
  format text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  topics text NOT NULL DEFAULT '',
  readiness integer NOT NULL DEFAULT 0 CHECK (readiness BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_exams_user_date_idx ON public.study_exams (user_id, exam_date);
CREATE INDEX study_exams_course_id_idx ON public.study_exams (course_id);

CREATE TABLE public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.study_courses(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES public.study_subjects(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0 AND duration_minutes <= 720),
  notes text NOT NULL DEFAULT '',
  completed_at timestamptz NOT NULL DEFAULT now(),
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_sessions_user_date_idx ON public.study_sessions (user_id, session_date DESC);
CREATE INDEX study_sessions_course_id_idx ON public.study_sessions (course_id);
CREATE INDEX study_sessions_subject_id_idx ON public.study_sessions (subject_id);

-- ============================================================================
-- 4. GOALS, SHARED GOALS, MILESTONES, MEMBERS, CHECK-INS & SHARE LINKS
-- ============================================================================

CREATE TABLE public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  niche text NOT NULL DEFAULT 'Personal' CHECK (niche IN ('Education', 'Trading', 'Fitness', 'Business', 'Personal')),
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  description text NOT NULL DEFAULT '',
  target text NOT NULL DEFAULT '',
  deadline text NOT NULL DEFAULT '',
  deadline_date date,
  max_members integer NOT NULL DEFAULT 1 CHECK (max_members BETWEEN 1 AND 100),
  tag text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX goals_user_id_idx ON public.goals (user_id);
CREATE INDEX goals_area_id_idx ON public.goals (area_id);
CREATE INDEX goals_user_status_idx ON public.goals (user_id, status);

CREATE TABLE public.goal_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  target_date text NOT NULL DEFAULT '',
  done boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX goal_milestones_goal_id_idx ON public.goal_milestones (goal_id, sort_order);
CREATE INDEX goal_milestones_user_id_idx ON public.goal_milestones (user_id);

CREATE TABLE public.goal_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('creator', 'member')),
  target_share numeric(10,2) NOT NULL DEFAULT 100 CHECK (target_share > 0),
  progress_value numeric(10,2) NOT NULL DEFAULT 0 CHECK (progress_value >= 0),
  consented_at timestamptz NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (goal_id, user_id)
);

CREATE INDEX goal_members_goal_id_idx ON public.goal_members (goal_id);
CREATE INDEX goal_members_user_id_idx ON public.goal_members (user_id);

CREATE TABLE public.goal_check_ins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (length(trim(body)) >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX goal_check_ins_goal_id_idx ON public.goal_check_ins (goal_id, created_at DESC);
CREATE INDEX goal_check_ins_user_id_idx ON public.goal_check_ins (user_id);

CREATE TABLE public.share_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX share_links_goal_id_idx ON public.share_links (goal_id);
CREATE INDEX share_links_created_by_idx ON public.share_links (created_by);
CREATE INDEX share_links_active_token_idx ON public.share_links (token) WHERE active = true;

-- ============================================================================
-- 5. TASKS, HABITS, TIME BLOCKS, ENERGY, JOURNAL & WEEKLY REVIEWS
-- ============================================================================

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  goal_id uuid REFERENCES public.goals(id) ON DELETE SET NULL,
  course_id uuid REFERENCES public.study_courses(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES public.study_subjects(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  estimated_minutes integer CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  scheduled_time_label text NOT NULL DEFAULT '',
  due_date date,
  due_label text NOT NULL DEFAULT 'Today',
  done boolean NOT NULL DEFAULT false,
  priority text NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  kind text NOT NULL DEFAULT 'task' CHECK (kind IN ('task', 'study', 'assignment', 'reminder', 'trade-study', 'workout')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX tasks_user_due_idx ON public.tasks (user_id, due_date, sort_order);
CREATE INDEX tasks_area_id_idx ON public.tasks (area_id);
CREATE INDEX tasks_goal_id_idx ON public.tasks (goal_id);
CREATE INDEX tasks_course_id_idx ON public.tasks (course_id);
CREATE INDEX tasks_subject_id_idx ON public.tasks (subject_id);

CREATE TABLE public.habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  niche text NOT NULL DEFAULT 'Personal' CHECK (niche IN ('Education', 'Trading', 'Fitness', 'Business', 'Personal')),
  name text NOT NULL CHECK (length(trim(name)) >= 1),
  frequency_rule text NOT NULL DEFAULT 'Daily',
  archived boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX habits_user_id_idx ON public.habits (user_id, archived);
CREATE INDEX habits_area_id_idx ON public.habits (area_id);

CREATE TABLE public.habit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('done', 'rest', 'missed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (habit_id, log_date)
);

CREATE INDEX habit_logs_habit_id_idx ON public.habit_logs (habit_id, log_date DESC);
CREATE INDEX habit_logs_user_date_idx ON public.habit_logs (user_id, log_date DESC);

CREATE TABLE public.time_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  goal_id uuid REFERENCES public.goals(id) ON DELETE SET NULL,
  course_id uuid REFERENCES public.study_courses(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  block_date date NOT NULL DEFAULT CURRENT_DATE,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  repeat_rule text,
  is_essential boolean NOT NULL DEFAULT false,
  actual_start timestamptz,
  actual_end timestamptz,
  is_protected boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_at > start_at),
  CHECK (actual_end IS NULL OR actual_start IS NULL OR actual_end >= actual_start)
);

CREATE INDEX time_blocks_user_date_idx ON public.time_blocks (user_id, block_date, start_at);
CREATE INDEX time_blocks_area_id_idx ON public.time_blocks (area_id);
CREATE INDEX time_blocks_goal_id_idx ON public.time_blocks (goal_id);
CREATE INDEX time_blocks_course_id_idx ON public.time_blocks (course_id);

CREATE TABLE public.energy_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  level integer NOT NULL CHECK (level BETWEEN 1 AND 5),
  mood text,
  note text,
  logged_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX energy_logs_user_date_idx ON public.energy_logs (user_id, log_date DESC, logged_at DESC);

CREATE TABLE public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  niche text NOT NULL DEFAULT 'Personal' CHECK (niche IN ('Education', 'Trading', 'Fitness', 'Business', 'Personal')),
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  content text NOT NULL CHECK (length(trim(content)) >= 1),
  tag text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX journal_entries_user_date_idx ON public.journal_entries (user_id, entry_date DESC, created_at DESC);
CREATE INDEX journal_entries_area_id_idx ON public.journal_entries (area_id);

CREATE TABLE public.weekly_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  wins text NOT NULL DEFAULT '',
  lessons text NOT NULL DEFAULT '',
  next_focus text NOT NULL DEFAULT '',
  energy_rating integer CHECK (energy_rating IS NULL OR energy_rating BETWEEN 1 AND 5),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_start)
);

CREATE INDEX weekly_reviews_user_week_idx ON public.weekly_reviews (user_id, week_start DESC);

-- ============================================================================
-- 6. TEMPLATES, BILLING, TRIALS, PUSH, ACCOUNTABILITY, WAITLIST, AI & NOTIFS
-- ============================================================================

CREATE TABLE public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  area_id uuid REFERENCES public.areas(id) ON DELETE SET NULL,
  niche text NOT NULL CHECK (niche IN ('Education', 'Trading', 'Fitness', 'Business', 'Personal')),
  slug text NOT NULL UNIQUE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  description text NOT NULL DEFAULT '',
  author_display text NOT NULL DEFAULT 'Daywell Community',
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  share_token text UNIQUE,
  is_public boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  uses_count integer NOT NULL DEFAULT 0 CHECK (uses_count >= 0),
  rating numeric(3,2) NOT NULL DEFAULT 5.00 CHECK (rating >= 0 AND rating <= 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX templates_owner_id_idx ON public.templates (owner_id);
CREATE INDEX templates_area_id_idx ON public.templates (area_id);
CREATE INDEX templates_public_niche_idx ON public.templates (is_public, niche) WHERE is_public = true;

-- Service-role managed only (clients cannot read or mutate directly)
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_code text NOT NULL DEFAULT 'free' REFERENCES public.plan_configs(plan_code),
  billing_interval text CHECK (billing_interval IN ('monthly', 'yearly')),
  status text NOT NULL DEFAULT 'inactive' CHECK (status IN ('inactive', 'trialing', 'active', 'cancelled', 'past_due', 'expired')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX subscriptions_user_id_idx ON public.subscriptions (user_id);
CREATE INDEX subscriptions_plan_code_idx ON public.subscriptions (plan_code);

-- Enforces one free trial per email AND per device (service-role only)
CREATE TABLE public.trial_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email_normalized text NOT NULL UNIQUE CHECK (email_normalized = lower(trim(email_normalized))),
  device_id_hash text NOT NULL UNIQUE CHECK (length(trim(device_id_hash)) >= 8),
  claimed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX trial_claims_user_id_idx ON public.trial_claims (user_id);

CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth_secret text NOT NULL,
  user_agent text,
  active boolean NOT NULL DEFAULT true,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX push_subscriptions_user_id_idx ON public.push_subscriptions (user_id, active);

CREATE TABLE public.accountability_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked')),
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (requester_id <> partner_id),
  UNIQUE (requester_id, partner_id)
);

CREATE INDEX accountability_links_requester_id_idx ON public.accountability_links (requester_id);
CREATE INDEX accountability_links_partner_id_idx ON public.accountability_links (partner_id);

-- Insert-only waitlist (primarily for Calling $100 "coming soon")
CREATE TABLE public.waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  plan_interest text NOT NULL DEFAULT 'calling' CHECK (plan_interest IN ('calling', 'premium')),
  source text NOT NULL DEFAULT 'web',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX waitlist_email_lower_uidx ON public.waitlist (lower(trim(email)));

CREATE TABLE public.ai_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  usage_date date NOT NULL DEFAULT CURRENT_DATE,
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  tokens_used integer NOT NULL DEFAULT 0 CHECK (tokens_used >= 0),
  last_feature text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, usage_date)
);

CREATE INDEX ai_usage_user_date_idx ON public.ai_usage (user_id, usage_date DESC);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) >= 1),
  detail text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  target_page text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX notifications_user_created_idx ON public.notifications (user_id, read, created_at DESC);

-- ============================================================================
-- 7. REALTIME PUBLICATION & STORAGE BUCKETS
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'goal_members'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.goal_members;
    END IF;
  END IF;
END
$$;

-- Storage buckets (only when Supabase Storage schema exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'buckets') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'avatars',
      'avatars',
      true,
      5242880,
      ARRAY['image/jpeg', 'image/png', 'image/webp']
    )
    ON CONFLICT (id) DO UPDATE SET
      public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'imports',
      'imports',
      false,
      52428800,
      ARRAY['application/pdf', 'text/plain', 'text/csv', 'application/json']
    )
    ON CONFLICT (id) DO UPDATE SET
      public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;
  END IF;
END
$$;

COMMIT;
