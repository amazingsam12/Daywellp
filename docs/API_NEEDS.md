# Daywell API & Client-vs-Server Architecture Guide

This document maps every screen in `lifeflow-frontend` to its Supabase reads/writes and clarifies **what runs directly from the browser under RLS** vs **what must run in server-side Next.js Route Handlers / Edge Functions using `SUPABASE_SERVICE_ROLE_KEY`**.

> **Rule**: Never put `SUPABASE_SERVICE_ROLE_KEY` or `ADMIN_EMAILS` in client code or `NEXT_PUBLIC_*` variables.

---

## 1. Screen-by-Screen Mapping

| Screen | Direct Client Supabase (Anon Key + User JWT under RLS) | Must Run Server-Side (`SUPABASE_SERVICE_ROLE_KEY` / Secrets) |
| --- | --- | --- |
| **Auth (`/login`, `/signup`, `/forgot-password`, Waitlist)** | `supabase.auth.signInWithPassword`, `signInWithOAuth({ provider: 'google' })`, `signUp`, `resetPasswordForEmail`, `signOut`; `INSERT` into `waitlist` (`calling` $100 coming soon). | **Start no-card trial** (`POST /api/trial/start`): compute salted `device_id_hash`, check `ADMIN_EMAILS`, call `start_free_trial(user_id, device_id_hash)`. **Delete account**: delete user via `supabase.auth.admin.deleteUser(uid)` so cascade wipes all data cleanly. |
| **Onboarding** | `UPDATE profiles SET onboarding_done = true`; `INSERT` initial `areas`, `goals`, `goal_milestones`, `tasks`; `UPSERT user_study_settings`. | None (optional server validation if applying curated server-side bundle). |
| **Overview** | `SELECT` active `tasks` (today), `goals` + `goal_milestones`, `habits` + `habit_logs` (last 7 days), `time_blocks` (today), `energy_logs`, `study_exams` (upcoming), `notifications`, and `get_my_entitlement()` RPC. | None. |
| **My day (Tasks & Time Blocks)** | `SELECT / INSERT / UPDATE / DELETE` on `tasks`, `time_blocks`, `areas`; toggle `tasks.done`; reorder `sort_order`. | Optional AI daily schedule suggestion (only if `profiles.ai_coach_enabled = true`, checked & metered server-side). |
| **Study Workspace** | `SELECT / INSERT / UPDATE / DELETE` on `user_study_settings`, `study_courses`, `study_subjects`, `study_timetable_events`, `study_plans`, `study_goals`, `study_exams`, `study_sessions`, `study_materials`; Storage upload to `imports/<uid>/...` + `INSERT` `import_jobs` (`status = 'queued'`). | **PDF summarization & import processing** (`POST /api/study/summarize`, `POST /api/imports/process`): check entitlement & `profiles.ai_coach_enabled`, check/increment `ai_usage` daily quota, read PDF from `imports` bucket, call LLM (`GEMINI_API_KEY` / `ANTHROPIC_API_KEY`), write `study_materials.summary_json` & update `import_jobs.status`. |
| **Goals & Roadmaps** | `SELECT / INSERT / UPDATE / DELETE` on personal `goals` & `goal_milestones` (owner only). | Enforce plan `max_active_goals` / `max_shared_goals` server-side or via entitlement check before creating above Free limit. |
| **Habits** | `SELECT / INSERT / UPDATE / DELETE` on `habits` (or set `archived = true`); `UPSERT / DELETE` `habit_logs` (`done` / `rest` / `missed`) by `(habit_id, log_date)`. | None. |
| **Journal & Weekly Reviews** | `SELECT / INSERT / UPDATE / DELETE` on `journal_entries`, `energy_logs`, `weekly_reviews`. | Optional AI reflection prompt (server-side, gated by `ai_coach_enabled` + `ai_usage`). |
| **Focus Space** | Timer runs locally in browser; on completion `INSERT` into `study_sessions` (if linked) and/or `time_blocks` (`actual_start`, `actual_end`); `UPDATE notification_preferences` (`focus_chime`). | None. |
| **Shared Goals** | **Owner**: `INSERT / UPDATE / DELETE` on `goals` (`max_members`), `share_links` (`token`, `active`, `expires_at`), `goal_members.target_share`. **Joiner**: `preview_shared_goal_invite(token)` RPC -> prompt consent (`"Your name and photo are visible to this group"`) -> `join_shared_goal(token, true)` RPC -> `leave_shared_goal(goal_id)` RPC. **Group**: `get_goal_board(goal_id)` RPC (scoreboard for 2–3 members, leaderboard for 4+), `UPDATE goal_members` (own `progress_value` only), `INSERT/SELECT goal_check_ins`, Realtime subscription on `goal_members`. | Optional email/push notification dispatch when a group member posts a check-in or hits a milestone. |
| **Templates Marketplace** | `SELECT` public `templates` (`is_public = true`); `INSERT / UPDATE / DELETE` own `templates`; `get_template_by_share_token(token)` RPC for private share links; client copies template `payload` into user's own `goals` / `tasks` / `habits` / `study_*`. | Optional atomic `uses_count` increment via server endpoint or `SECURITY DEFINER` RPC (prevents abuse). |
| **Insights** | Client aggregates from `tasks`, `habits`, `habit_logs`, `goals`, `study_sessions`, `time_blocks`, `energy_logs`, `weekly_reviews` (or `SELECT` queries by date range). | None. |
| **Settings** | `UPDATE profiles` (`name`, `role_label`, `bio`, `timezone`, `ai_coach_enabled`, `quiet_hours`, `avatar_url`); upload avatar to `avatars/<uid>/...`; `UPDATE notification_preferences`; `UPSERT / DELETE push_subscriptions`; `SELECT ai_usage`; `get_my_entitlement()`. | **Email change** (via Auth), **Billing checkout & portal**, **Trial start** (`start_free_trial`), **Admin check** (`ADMIN_EMAILS`), **Account deletion** (`auth.admin.deleteUser`). |

---

## 2. Operations That MUST Run Server-Side

1. **Free Trial Provisioning (`POST /api/trial/start`)**
   - Why: `profiles.trial_started_at`, `profiles.device_id_hash`, and `trial_claims` are write-protected against clients.
   - Flow: Verify authenticated user JWT -> compute deterministic `device_id_hash` from device fingerprint/cookie -> call `supabaseAdmin.rpc('start_free_trial', { p_user_id, p_device_id_hash })`. Rejects duplicate email or duplicate device cleanly with no card required.

2. **Admin & Entitlement Verification (`ADMIN_EMAILS` + Billing)**
   - Why: `ADMIN_EMAILS` lives only in server environment variables (`process.env.ADMIN_EMAILS`). Never expose the list to the browser or store an editable `is_admin` column.
   - Flow: Server route parses `process.env.ADMIN_EMAILS`, checks authenticated user's verified `user.email`, grants full Premium features if matched, and optionally syncs `private.admin_emails` so SQL functions (`goal_has_premium_owner`, `effective_plan`) stay consistent.

3. **Payment Webhooks & Subscriptions (`POST /api/billing/checkout`, `POST /api/billing/webhook`)**
   - Why: `subscriptions` has zero client RLS policies. Only Flutterwave (or future Stripe) webhooks verified server-side may `UPSERT` into `subscriptions` (`active`, `cancelled`, `past_due`, `current_period_end`).
   - Note: `calling` ($100) has `is_waitlist_only = true` and `payments_enabled = false` in `plan_configs`; do **not** open checkout for `calling`—route users to `waitlist` insert only.

4. **Optional AI Coach & PDF Summarizer (`POST /api/ai/coach`, `POST /api/study/summarize`)**
   - Why: Keeps `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` secret and enforces per-user daily limits cleanly.
   - Flow:
     1. Authenticate user.
     2. Check `profiles.ai_coach_enabled === true` (if false, return HTTP 403 / prompt user to opt in from Settings).
     3. Resolve `effective_plan(user.id)` (plus `ADMIN_EMAILS`) and look up `plan_configs.max_ai_requests_per_day`.
     4. Check `ai_usage` for `(user.id, CURRENT_DATE)` (`request_count < limit`).
     5. Execute AI request and atomically increment `ai_usage.request_count` & `tokens_used` via `service_role`.

5. **Web Push Notifications & Scheduled Reminders**
   - Why: Uses `VAPID_PRIVATE_KEY` and reads `push_subscriptions` + `profiles.quiet_hours` via `service_role`. Respects quiet hours before sending push payloads; email digests use `RESEND_API_KEY`.

6. **Permanent Account Deletion (`DELETE /api/account`)**
   - Why: Removing the `auth.users` record requires `supabaseAdmin.auth.admin.deleteUser(user.id)` (which cascades through `profiles` and every child table, plus deletes user files in `avatars` and `imports` buckets).
