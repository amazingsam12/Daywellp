-- 0002_rls.sql
-- Row-Level Security policies, non-recursive SECURITY DEFINER helpers,
-- safe public profile projection, and Storage object policies.

BEGIN;

-- Lock down private schema completely
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA private FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 1. SECURITY-DEFINER HELPERS (non-recursive RLS & role checks)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_service_role()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT (
    current_user = 'service_role'
    OR COALESCE(
      NULLIF(current_setting('request.jwt.claim.role', true), ''),
      (NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
    ) = 'service_role'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_goal_owner(p_goal_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.goals g
    WHERE g.id = p_goal_id
      AND g.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_goal_member(p_goal_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.goal_members gm
    WHERE gm.goal_id = p_goal_id
      AND gm.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.shares_goal_with(p_other_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.goal_members me
    JOIN public.goal_members peer ON peer.goal_id = me.goal_id
    WHERE me.user_id = auth.uid()
      AND peer.user_id = p_other_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_accountability_partner_with(p_other_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.accountability_links al
    WHERE al.status = 'active'
      AND (
        (al.requester_id = auth.uid() AND al.partner_id = p_other_user_id)
        OR (al.partner_id = auth.uid() AND al.requester_id = p_other_user_id)
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_service_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_goal_owner(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_goal_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.shares_goal_with(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_accountability_partner_with(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_service_role() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_goal_owner(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_goal_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.shares_goal_with(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_accountability_partner_with(uuid) TO authenticated, service_role;

-- ============================================================================
-- 2. ENABLE RLS ON EVERY TABLE
-- ============================================================================

ALTER TABLE public.plan_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_study_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_timetable_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accountability_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 3. PLAN CONFIG (read-only for clients)
-- ============================================================================

CREATE POLICY plan_configs_select_all
  ON public.plan_configs
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- 4. PROFILES & SAFE PUBLIC PROFILE VIEW
-- ============================================================================

-- Strict: a person can read and update ONLY their own full profile row.
-- Sensitive columns (email, trial_started_at, device_id_hash) are further locked by trigger.
CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Safe view for goal-mates and active accountability partners:
-- exposes ONLY id, name, avatar_url (never email, device_id_hash, trial dates, or quiet_hours).
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT
  p.id,
  p.name,
  p.avatar_url
FROM public.profiles p
WHERE p.id = auth.uid()
   OR public.shares_goal_with(p.id)
   OR public.is_accountability_partner_with(p.id);

REVOKE ALL ON public.public_profiles FROM PUBLIC, anon;
GRANT SELECT ON public.public_profiles TO authenticated, service_role;

-- ============================================================================
-- 5. SINGLE-USER OWNED TABLES
-- ============================================================================

CREATE POLICY notification_preferences_own
  ON public.notification_preferences
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY areas_own
  ON public.areas
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_study_settings_own
  ON public.user_study_settings
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_courses_own
  ON public.study_courses
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_subjects_own
  ON public.study_subjects
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- import_jobs: users can inspect, queue, or delete their own jobs; server updates status/results
CREATE POLICY import_jobs_select_own
  ON public.import_jobs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY import_jobs_insert_own
  ON public.import_jobs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'queued');

CREATE POLICY import_jobs_delete_own
  ON public.import_jobs
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY study_materials_own
  ON public.study_materials
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_timetable_events_own
  ON public.study_timetable_events
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_plans_own
  ON public.study_plans
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_goals_own
  ON public.study_goals
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_exams_own
  ON public.study_exams
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY study_sessions_own
  ON public.study_sessions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY tasks_own
  ON public.tasks
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY habits_own
  ON public.habits
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY habit_logs_own
  ON public.habit_logs
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY time_blocks_own
  ON public.time_blocks
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY energy_logs_own
  ON public.energy_logs
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY journal_entries_own
  ON public.journal_entries
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY weekly_reviews_own
  ON public.weekly_reviews
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY push_subscriptions_own
  ON public.push_subscriptions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY notifications_own
  ON public.notifications
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ai_usage: users can read their own daily count; server increments/resets via service_role
CREATE POLICY ai_usage_select_own
  ON public.ai_usage
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================================
-- 6. GOALS, MILESTONES, MEMBERS, CHECK-INS & SHARE LINKS
-- ============================================================================

-- goals: owner has full CRUD; joined members may SELECT only (never edit or delete)
CREATE POLICY goals_select_owner_or_member
  ON public.goals
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_goal_member(id));

CREATE POLICY goals_insert_owner
  ON public.goals
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY goals_update_owner_only
  ON public.goals
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY goals_delete_owner_only
  ON public.goals
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- goal_milestones: owner CRUD; joined members read
CREATE POLICY goal_milestones_select_owner_or_member
  ON public.goal_milestones
  FOR SELECT
  TO authenticated
  USING (public.is_goal_owner(goal_id) OR public.is_goal_member(goal_id));

CREATE POLICY goal_milestones_insert_owner
  ON public.goal_milestones
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_goal_owner(goal_id) AND user_id = auth.uid());

CREATE POLICY goal_milestones_update_owner
  ON public.goal_milestones
  FOR UPDATE
  TO authenticated
  USING (public.is_goal_owner(goal_id))
  WITH CHECK (public.is_goal_owner(goal_id));

CREATE POLICY goal_milestones_delete_owner
  ON public.goal_milestones
  FOR DELETE
  TO authenticated
  USING (public.is_goal_owner(goal_id));

-- goal_members:
-- - Read: goal owner or members of that goal
-- - Insert: blocked directly from client (use trigger on goals + join_shared_goal RPC)
-- - Update: own row (for progress_value) or goal owner (for target_share); trigger enforces column rules
-- - Delete: non-creator member leaving, or goal owner removing a non-creator member
CREATE POLICY goal_members_select_group
  ON public.goal_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_goal_member(goal_id)
    OR public.is_goal_owner(goal_id)
  );

CREATE POLICY goal_members_update_member_or_owner
  ON public.goal_members
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR public.is_goal_owner(goal_id))
  WITH CHECK (user_id = auth.uid() OR public.is_goal_owner(goal_id));

CREATE POLICY goal_members_delete_leave_or_kick
  ON public.goal_members
  FOR DELETE
  TO authenticated
  USING (
    role <> 'creator'
    AND (user_id = auth.uid() OR public.is_goal_owner(goal_id))
  );

-- goal_check_ins: members and owner can read & post; author or owner can delete
CREATE POLICY goal_check_ins_select_group
  ON public.goal_check_ins
  FOR SELECT
  TO authenticated
  USING (public.is_goal_member(goal_id) OR public.is_goal_owner(goal_id));

CREATE POLICY goal_check_ins_insert_group
  ON public.goal_check_ins
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND (public.is_goal_member(goal_id) OR public.is_goal_owner(goal_id))
  );

CREATE POLICY goal_check_ins_update_author
  ON public.goal_check_ins
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY goal_check_ins_delete_author_or_owner
  ON public.goal_check_ins
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() OR public.is_goal_owner(goal_id));

-- share_links: strictly goal owner only (joiners resolve tokens via SECURITY DEFINER RPCs)
CREATE POLICY share_links_select_owner
  ON public.share_links
  FOR SELECT
  TO authenticated
  USING (public.is_goal_owner(goal_id));

CREATE POLICY share_links_insert_owner
  ON public.share_links
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_goal_owner(goal_id) AND created_by = auth.uid());

CREATE POLICY share_links_update_owner
  ON public.share_links
  FOR UPDATE
  TO authenticated
  USING (public.is_goal_owner(goal_id))
  WITH CHECK (public.is_goal_owner(goal_id));

CREATE POLICY share_links_delete_owner
  ON public.share_links
  FOR DELETE
  TO authenticated
  USING (public.is_goal_owner(goal_id));

-- ============================================================================
-- 7. TEMPLATES, ACCOUNTABILITY LINKS, WAITLIST & LOCKED BILLING TABLES
-- ============================================================================

-- templates: public catalog readable; owners can CRUD their own;
-- private share_token lookup goes through get_template_by_share_token() RPC.
CREATE POLICY templates_select_public_or_owner
  ON public.templates
  FOR SELECT
  TO authenticated
  USING (is_public = true OR owner_id = auth.uid());

CREATE POLICY templates_select_public_anon
  ON public.templates
  FOR SELECT
  TO anon
  USING (is_public = true);

CREATE POLICY templates_insert_owner
  ON public.templates
  FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY templates_update_owner
  ON public.templates
  FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY templates_delete_owner
  ON public.templates
  FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- accountability_links: either participant can view, update status, or remove
CREATE POLICY accountability_links_select_participants
  ON public.accountability_links
  FOR SELECT
  TO authenticated
  USING (requester_id = auth.uid() OR partner_id = auth.uid());

CREATE POLICY accountability_links_insert_requester
  ON public.accountability_links
  FOR INSERT
  TO authenticated
  WITH CHECK (
    requester_id = auth.uid()
    AND partner_id <> auth.uid()
    AND status = 'pending'
  );

CREATE POLICY accountability_links_update_participants
  ON public.accountability_links
  FOR UPDATE
  TO authenticated
  USING (requester_id = auth.uid() OR partner_id = auth.uid())
  WITH CHECK (requester_id = auth.uid() OR partner_id = auth.uid());

CREATE POLICY accountability_links_delete_participants
  ON public.accountability_links
  FOR DELETE
  TO authenticated
  USING (requester_id = auth.uid() OR partner_id = auth.uid());

-- waitlist: insert-only from anon or authenticated; NEVER readable by clients
CREATE POLICY waitlist_insert_only
  ON public.waitlist
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- subscriptions & trial_claims: intentionally ZERO client policies (service_role only)

-- ============================================================================
-- 8. STORAGE OBJECT POLICIES (avatars + imports)
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'storage' AND table_name = 'objects'
  ) THEN
    DROP POLICY IF EXISTS avatars_public_read ON storage.objects;
    DROP POLICY IF EXISTS avatars_owner_insert ON storage.objects;
    DROP POLICY IF EXISTS avatars_owner_update ON storage.objects;
    DROP POLICY IF EXISTS avatars_owner_delete ON storage.objects;
    DROP POLICY IF EXISTS imports_owner_select ON storage.objects;
    DROP POLICY IF EXISTS imports_owner_insert ON storage.objects;
    DROP POLICY IF EXISTS imports_owner_update ON storage.objects;
    DROP POLICY IF EXISTS imports_owner_delete ON storage.objects;

    CREATE POLICY avatars_public_read
      ON storage.objects
      FOR SELECT
      TO anon, authenticated
      USING (bucket_id = 'avatars');

    CREATE POLICY avatars_owner_insert
      ON storage.objects
      FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY avatars_owner_update
      ON storage.objects
      FOR UPDATE
      TO authenticated
      USING (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
      WITH CHECK (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY avatars_owner_delete
      ON storage.objects
      FOR DELETE
      TO authenticated
      USING (
        bucket_id = 'avatars'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY imports_owner_select
      ON storage.objects
      FOR SELECT
      TO authenticated
      USING (
        bucket_id = 'imports'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY imports_owner_insert
      ON storage.objects
      FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id = 'imports'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY imports_owner_update
      ON storage.objects
      FOR UPDATE
      TO authenticated
      USING (
        bucket_id = 'imports'
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
      WITH CHECK (
        bucket_id = 'imports'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    CREATE POLICY imports_owner_delete
      ON storage.objects
      FOR DELETE
      TO authenticated
      USING (
        bucket_id = 'imports'
        AND (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;
END
$$;

COMMIT;
