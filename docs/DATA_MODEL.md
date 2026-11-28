# Daywell Data Model & Supabase Setup

Daywell is a **manual-first life planner** where optional AI assistance (coach & PDF study summarizer) never blocks core planning workflows. All tables live in Postgres with Row-Level Security (`RLS`) enabled on every table.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  auth_users ||--|| profiles : "1:1 signup trigger"
  profiles ||--|| notification_preferences : "1:1"
  profiles ||--|| user_study_settings : "1:1"
  profiles ||--o{ areas : "owns"
  profiles ||--o{ goals : "creates"
  profiles ||--o{ goal_members : "participates"
  profiles ||--o{ tasks : "owns"
  profiles ||--o{ habits : "owns"
  profiles ||--o{ time_blocks : "schedules"
  profiles ||--o{ energy_logs : "logs"
  profiles ||--o{ journal_entries : "writes"
  profiles ||--o{ weekly_reviews : "writes"
  profiles ||--o{ templates : "publishes"
  profiles ||--o| subscriptions : "billing"
  profiles ||--o{ trial_claims : "claims"
  profiles ||--o{ push_subscriptions : "registers"
  profiles ||--o{ ai_usage : "meters"
  profiles ||--o{ import_jobs : "queues"

  areas ||--o{ goals : "categorizes"
  areas ||--o{ tasks : "categorizes"
  areas ||--o{ habits : "categorizes"
  areas ||--o{ time_blocks : "categorizes"
  areas ||--o{ journal_entries : "categorizes"

  goals ||--o{ goal_milestones : "roadmap"
  goals ||--o{ goal_members : "members + creator"
  goals ||--o{ goal_check_ins : "group feed"
  goals ||--o{ share_links : "invite tokens"
  goals ||--o{ tasks : "linked tasks"

  habits ||--o{ habit_logs : "daily logs"

  study_courses ||--o{ study_subjects : "topics"
  study_courses ||--o{ study_materials : "PDFs"
  study_courses ||--o{ study_timetable_events : "timetable"
  study_courses ||--o{ study_plans : "plans"
  study_courses ||--o{ study_goals : "hour targets"
  study_courses ||--o{ study_exams : "exams"
  study_courses ||--o{ study_sessions : "logged hours"
  study_courses ||--o{ tasks : "course tasks"

  plan_configs ||--o{ subscriptions : "enforces limits"
```

---

## 2. Tables & Access Matrix

### Core Configuration & Server-Only Tables

| Table | Purpose | Who Can Read | Who Can Write |
| --- | --- | --- | --- |
| `plan_configs` | Single source of truth for `free`, `premium` ($20/mo, $180/yr, no-card trial), and `calling` ($100, waitlist-only coming soon) limits & pricing. | Everyone (`anon`, `authenticated`) | `service_role` / migrations only |
| `private.admin_emails` | Optional Postgres-side allowlist synced from `ADMIN_EMAILS`. No client-editable admin flag exists on `profiles`. | `service_role` / `SECURITY DEFINER` entitlement check | `service_role` only |
| `subscriptions` | Tracks paid billing state (`active`, `trialing`, `cancelled`, `past_due`, `expired`, `current_period_end`). | `service_role` only (clients query `get_my_entitlement()` RPC) | `service_role` only (billing webhooks) |
| `trial_claims` | Enforces max 1 trial per normalized email and per `device_id_hash`. | `service_role` only | `service_role` only (`start_free_trial`) |
| `waitlist` | Captures Calling ($100) / early-access waitlist emails with format check and unique lowercase email index. | `service_role` only (never readable by clients) | `anon`, `authenticated` (`INSERT` only) |
| `ai_usage` | Daily per-user AI request & token counters (`(user_id, usage_date)`). | Own row (`auth.uid() = user_id`) | `service_role` only |

### User, Profile & Life Areas

| Table | Purpose | Who Can Read | Who Can Write |
| --- | --- | --- | --- |
| `profiles` | User account metadata, `ai_coach_enabled` (default `true`), `quiet_hours`, `onboarding_done`, `trial_started_at`, `device_id_hash`. | Own row ONLY (`auth.uid() = id`) | Own row (`UPDATE` only; trigger blocks `email`, `trial_started_at`, `device_id_hash` unless `service_role`) |
| `public.public_profiles` *(view)* | Safe projection exposing **only** `id`, `name`, `avatar_url`. | Self, shared-goal teammates, active accountability partners | Read-only view |
| `notification_preferences` | Per-user toggles (`daily_briefing`, `task_reminders`, `habit_nudges`, `exam_alerts`, `focus_chime`). | Own row (`auth.uid() = user_id`) | Own row (`auth.uid() = user_id`) |
| `areas` | User life areas (`color_token`, `niche`, `archived_at`) + auto-seeded protected `"Real life"` area. | Own rows (`auth.uid() = user_id`) | Own rows (trigger blocks deleting/renaming/archiving `"Real life"` by clients) |
| `accountability_links` | 1:1 accountability partner links (`pending`, `active`, `revoked`). | Requester or partner | Requester creates `pending`; either participant updates/deletes |
| `push_subscriptions` | Web Push endpoints and keys (`p256dh`, `auth_secret`). | Own rows | Own rows |
| `notifications` | In-app notification feed items (`read`, `target_page`). | Own rows | Own rows |

### Goals, Shared Goals & Collaboration

| Table | Purpose | Who Can Read | Who Can Write |
| --- | --- | --- | --- |
| `goals` | Personal & shared goals (`area_id`, `niche`, `target`, `deadline`, `max_members`, `status`). | Owner (`user_id = auth.uid()`) or joined members (`is_goal_member(id)`) | Owner ONLY (`INSERT`/`UPDATE`/`DELETE`). Joiners cannot edit title, target, deadline, or `max_members`. |
| `goal_milestones` | Roadmap steps inside a goal (`target_date`, `done`, `sort_order`). | Owner or joined members | Owner ONLY |
| `goal_members` | Membership ledger (`role`: `creator`/`member`, `target_share`, `progress_value`, `consented_at`, `joined_at`). | Goal owner & co-members | Auto-inserted for creator by trigger; joiners insert ONLY via `join_shared_goal(token, true)` RPC; trigger allows member to update ONLY own `progress_value` and owner to update `target_share`; non-creator may leave (`DELETE`). |
| `goal_check_ins` | Accountability feed updates posted inside a shared goal room. | Goal owner & members | Goal owner & members (`INSERT` own); author or owner (`DELETE`) |
| `share_links` | Invite tokens (`token`, `active`, `expires_at`) for shared goals. | Goal owner ONLY | Goal owner ONLY |

### Planner, Study Workspace & Marketplace

| Table | Purpose | Who Can Read | Who Can Write |
| --- | --- | --- | --- |
| `tasks` | Daily tasks (`estimated_minutes`, `due_date`, `priority`, `kind`, linked `area_id`, `goal_id`, `course_id`, `subject_id`). | Own rows | Own rows |
| `habits` | Recurring habits (`frequency_rule`, `archived`). | Own rows | Own rows |
| `habit_logs` | Daily check-ins (`done`, `rest`, `missed`) unique on `(habit_id, log_date)`. | Own rows | Own rows |
| `time_blocks` | Scheduled focus/time blocks (`start_at`, `end_at`, `repeat_rule`, `is_essential`, `actual_start`, `actual_end`, `is_protected`). | Own rows | Own rows |
| `energy_logs` | Daily energy level (`1..5`), mood, and notes. | Own rows | Own rows |
| `journal_entries` | Reflections tagged by `area_id` / `niche` and `entry_date`. | Own rows | Own rows |
| `weekly_reviews` | Weekly reflection (`wins`, `lessons`, `next_focus`, `energy_rating`) unique per `(user_id, week_start)`. | Own rows | Own rows |
| `templates` | Reusable workspace/roadmap blueprints (`payload` jsonb, `is_public`, `share_token`). | Public (`is_public = true`) or owner; private `share_token` via `get_template_by_share_token()` RPC | Owner ONLY |
| `user_study_settings` | Whether Study Workspace template is installed + `weekly_hour_target`. | Own row | Own row |
| `study_courses` | Student courses (`code`, `title`, `instructor`, `color`, `target_hours_per_week`, `credits`). | Own rows | Own rows |
| `study_subjects` | Syllabus topics per course (`progress` 0–100, `mastered`). | Own rows | Own rows |
| `study_materials` | PDF uploads metadata + optional AI `summary_json`. | Own rows | Own rows |
| `import_jobs` | Background PDF/data import jobs referencing `imports` bucket paths. | Own rows | Own rows (`INSERT` queued & `DELETE`); server updates `status`/`result_payload` |
| `study_timetable_events` | Weekly recurring study blocks (`day_of_week`, `start_time`, `end_time`, `kind`). | Own rows | Own rows |
| `study_plans` | Daily / Weekly study action items. | Own rows | Own rows |
| `study_goals` | Course hour targets (`target_hours`, `logged_hours`, `deadline`). | Own rows | Own rows |
| `study_exams` | Exam countdown entries (`exam_date`, `format`, `location`, `topics`, `readiness`). | Own rows | Own rows |
| `study_sessions` | Completed study & Focus timer sessions (`duration_minutes`, `notes`, `session_date`). | Own rows | Own rows |

---

## 3. Supabase Dashboard Configuration Checklist

### Authentication (`Authentication -> Providers`)
1. **Email**: Enable **Email** provider. Enable **Confirm email** for production (or leave optional during local/staging testing) and configure password reset redirect URL to `${APP_URL}/forgot-password`.
2. **Google OAuth**: Enable **Google** provider with Google Cloud OAuth Client ID & Secret. Add Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) to Authorized Redirect URIs in Google Cloud Console, and add `${APP_URL}/**` to Supabase **Redirect URLs**.
3. **Auth Signup Trigger**: `on_auth_user_created` (`0003_functions_triggers.sql`) runs automatically on `auth.users` insert to create `profiles`, `notification_preferences`, `user_study_settings`, and the protected `"Real life"` area.

### Realtime (`Database -> Publications`)
- `0001_schema.sql` adds `public.goal_members` to the `supabase_realtime` publication so shared-goal scoreboards (2–3 members) and leaderboards (4+ members) receive live progress updates.
- Note: Also enable **RLS** (already enabled on `goal_members`) — Supabase Realtime respects row-level security policies automatically for `postgres_changes` subscribers.
- Optional later: if live shared check-ins should stream immediately, add `public.goal_check_ins` to `supabase_realtime` as well.

### Storage (`Storage -> Buckets`)
1. **`avatars` bucket** *(public read, authenticated user-folder write)*
   - Max file size: **5 MB** (`jpeg`, `png`, `webp`).
   - Objects must live under `<auth.uid()>/<filename>` (enforced by `storage.objects` policies in `0002_rls.sql`).
2. **`imports` bucket** *(completely private, authenticated user-folder read/write)*
   - Max file size: **50 MB** (`pdf`, `txt`, `csv`, `json`).
   - Users can read/upload/delete only inside `<auth.uid()>/...`. Server workers download with `service_role` or user JWT to process `import_jobs`.

### Security & Business Rule Enforcement Summary
- **No card trial**: `start_free_trial(user_id, device_id_hash)` is `service_role`-only, writes `trial_claims` (unique `email_normalized` + unique `device_id_hash`), and sets `profiles.trial_started_at`.
- **Admin access**: Driven solely by `ADMIN_EMAILS` on the server (and optionally synced to `private.admin_emails`). Never stored as a client-writable column.
- **Shared goal capacity & Free fallback**: `join_shared_goal(token, consent_accepted)` locks `goals FOR UPDATE`, checks consent (`"Your name and photo are visible to this group"`), checks active `share_links`, applies creator's `max_members` while creator has Premium/trial (`goal_has_premium_owner`), or `LEAST(max_members, free.max_shared_goal_members)` once expired (preserving existing members & history).
- **pgTAP verification**: Run `supabase test db` (or `pg_prove`) against `supabase/tests/*.test.sql` once connected to a local or linked Supabase Postgres instance.
