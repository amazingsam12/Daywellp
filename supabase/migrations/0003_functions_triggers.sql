-- 0003_functions_triggers.sql
-- Triggers, column guards, shared goal join/leave RPCs, entitlement resolution,
-- and safe security-definer projections.

BEGIN;

-- ============================================================================
-- 1. UPDATED_AT TIMESTAMP TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  v_table text;
  v_tables text[] := ARRAY[
    'plan_configs',
    'profiles',
    'notification_preferences',
    'areas',
    'user_study_settings',
    'study_courses',
    'study_subjects',
    'import_jobs',
    'study_materials',
    'study_timetable_events',
    'study_plans',
    'study_goals',
    'study_exams',
    'study_sessions',
    'goals',
    'goal_milestones',
    'goal_members',
    'goal_check_ins',
    'share_links',
    'tasks',
    'habits',
    'habit_logs',
    'time_blocks',
    'energy_logs',
    'journal_entries',
    'weekly_reviews',
    'templates',
    'subscriptions',
    'trial_claims',
    'push_subscriptions',
    'accountability_links',
    'waitlist',
    'ai_usage',
    'notifications'
  ];
BEGIN
  FOREACH v_table IN ARRAY v_tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', v_table, v_table);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      v_table,
      v_table
    );
  END LOOP;
END
$$;

-- ============================================================================
-- 2. AUTH SIGNUP PROVISIONING (profiles + defaults + protected "Real life")
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
DECLARE
  v_email text;
  v_name text;
  v_parts text[];
  v_initials text;
  v_avatar text;
BEGIN
  v_email := COALESCE(NULLIF(trim(NEW.email), ''), NEW.id::text || '@users.daywell.local');
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(initcap(regexp_replace(split_part(v_email, '@', 1), '[._-]+', ' ', 'g')), ''),
    'Daywell User'
  );

  v_parts := regexp_split_to_array(trim(v_name), '\s+');
  IF array_length(v_parts, 1) >= 2 THEN
    v_initials := upper(substr(v_parts[1], 1, 1) || substr(v_parts[array_length(v_parts, 1)], 1, 1));
  ELSE
    v_initials := upper(substr(v_name, 1, 2));
  END IF;

  v_avatar := NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), '');

  INSERT INTO public.profiles (id, email, name, initials, avatar_url)
  VALUES (NEW.id, v_email, v_name, COALESCE(NULLIF(v_initials, ''), 'DW'), v_avatar)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.notification_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_study_settings (user_id, installed)
  VALUES (NEW.id, false)
  ON CONFLICT (user_id) DO NOTHING;

  -- Every account starts with the protected "Real life" area
  INSERT INTO public.areas (user_id, name, color_token, niche, is_protected)
  VALUES (NEW.id, 'Real life', 'slate', 'Real life', true)
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. PROFILE & AREA PROTECTION TRIGGERS
-- ============================================================================

-- Blocks client updates to email, trial_started_at, and device_id_hash
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_service_role() THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Profile id cannot be modified.' USING ERRCODE = '42501';
    END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'email cannot be modified from the client.' USING ERRCODE = '42501';
    END IF;
    IF NEW.trial_started_at IS DISTINCT FROM OLD.trial_started_at THEN
      RAISE EXCEPTION 'trial_started_at cannot be modified from the client.' USING ERRCODE = '42501';
    END IF;
    IF NEW.device_id_hash IS DISTINCT FROM OLD.device_id_hash THEN
      RAISE EXCEPTION 'device_id_hash cannot be modified from the client.' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_sensitive ON public.profiles;
CREATE TRIGGER trg_profiles_protect_sensitive
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- Protects the default "Real life" area from deletion, renaming, or archiving by clients
CREATE OR REPLACE FUNCTION public.protect_real_life_area()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_protected AND NOT public.is_service_role() THEN
      RAISE EXCEPTION 'The protected Real life area cannot be deleted.' USING ERRCODE = '42501';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.is_protected AND NOT public.is_service_role() THEN
    IF NEW.is_protected IS DISTINCT FROM true
       OR NEW.niche IS DISTINCT FROM 'Real life'
       OR NEW.name IS DISTINCT FROM 'Real life'
       OR NEW.archived_at IS NOT NULL THEN
      RAISE EXCEPTION 'The protected Real life area cannot be renamed, unprotected, or archived.' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_areas_protect_real_life ON public.areas;
CREATE TRIGGER trg_areas_protect_real_life
  BEFORE UPDATE OR DELETE ON public.areas
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_real_life_area();

-- ============================================================================
-- 4. GOALS & GOAL_MEMBERS INTEGRITY TRIGGERS
-- ============================================================================

-- Automatically add goal creator into goal_members with role = 'creator' on goal creation
CREATE OR REPLACE FUNCTION public.add_goal_creator_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  INSERT INTO public.goal_members (
    goal_id,
    user_id,
    role,
    target_share,
    progress_value,
    consented_at,
    joined_at
  )
  VALUES (
    NEW.id,
    NEW.user_id,
    'creator',
    100,
    0,
    now(),
    now()
  )
  ON CONFLICT (goal_id, user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_goals_add_creator_member ON public.goals;
CREATE TRIGGER trg_goals_add_creator_member
  AFTER INSERT ON public.goals
  FOR EACH ROW
  EXECUTE FUNCTION public.add_goal_creator_member();

-- Prevent changing goal owner or shrinking max_members below current member count
CREATE OR REPLACE FUNCTION public.guard_goals_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_member_count integer;
BEGIN
  IF NOT public.is_service_role() AND NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Goal owner cannot be reassigned from the client.' USING ERRCODE = '42501';
  END IF;

  IF NEW.max_members < OLD.max_members THEN
    SELECT count(*)::integer INTO v_member_count
    FROM public.goal_members
    WHERE goal_id = NEW.id;

    IF NEW.max_members < v_member_count THEN
      RAISE EXCEPTION 'max_members (%) cannot be less than current members (%).', NEW.max_members, v_member_count
        USING ERRCODE = '22023';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_goals_guard_update ON public.goals;
CREATE TRIGGER trg_goals_guard_update
  BEFORE UPDATE ON public.goals
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_goals_update();

-- Enforces goal_members update boundaries:
-- * role, goal_id, user_id, joined_at, consented_at are immutable for clients
-- * target_share can only be modified by the goal creator
-- * progress_value can only be modified by the row's own member
CREATE OR REPLACE FUNCTION public.guard_goal_members_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public, auth
AS $$
BEGIN
  IF public.is_service_role() THEN
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.goal_id IS DISTINCT FROM OLD.goal_id
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.role IS DISTINCT FROM OLD.role
     OR NEW.joined_at IS DISTINCT FROM OLD.joined_at
     OR NEW.consented_at IS DISTINCT FROM OLD.consented_at THEN
    RAISE EXCEPTION 'Protected goal_members columns (role, goal_id, user_id, joined_at, consented_at) cannot be changed.'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.target_share IS DISTINCT FROM OLD.target_share THEN
    IF NOT public.is_goal_owner(OLD.goal_id) THEN
      RAISE EXCEPTION 'Only the goal creator may change target_share.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  IF NEW.progress_value IS DISTINCT FROM OLD.progress_value THEN
    IF OLD.user_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'A member may change only their own progress_value.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_goal_members_guard_update ON public.goal_members;
CREATE TRIGGER trg_goal_members_guard_update
  BEFORE UPDATE ON public.goal_members
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_goal_members_update();

-- ============================================================================
-- 5. ENTITLEMENT & TRIAL FUNCTIONS (effective_plan, goal_has_premium_owner)
-- ============================================================================

CREATE OR REPLACE FUNCTION private.effective_plan_internal(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private, auth
AS $$
DECLARE
  v_email text;
  v_admin_csv text;
  v_admin_list text[];
  v_sub public.subscriptions%ROWTYPE;
  v_trial_started_at timestamptz;
  v_trial_days integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN 'free';
  END IF;

  -- 1. Check server-only ADMIN_EMAILS allowlist
  SELECT lower(trim(p.email)) INTO v_email
  FROM public.profiles p
  WHERE p.id = p_user_id;

  IF v_email IS NULL THEN
    SELECT lower(trim(u.email)) INTO v_email
    FROM auth.users u
    WHERE u.id = p_user_id;
  END IF;

  IF v_email IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM private.admin_emails ae WHERE ae.email = v_email) THEN
      RETURN 'premium';
    END IF;

    v_admin_csv := NULLIF(trim(current_setting('app.admin_emails', true)), '');
    IF v_admin_csv IS NOT NULL THEN
      v_admin_list := ARRAY(
        SELECT lower(trim(x))
        FROM unnest(string_to_array(v_admin_csv, ',')) AS x
        WHERE trim(x) <> ''
      );
      IF v_email = ANY(v_admin_list) THEN
        RETURN 'premium';
      END IF;
    END IF;
  END IF;

  -- 2. Check active or cancelled-but-unexpired paid subscription
  SELECT * INTO v_sub
  FROM public.subscriptions s
  WHERE s.user_id = p_user_id;

  IF FOUND AND v_sub.plan_code IN ('premium', 'calling') THEN
    IF v_sub.status = 'active' THEN
      RETURN 'premium';
    END IF;

    IF v_sub.status IN ('cancelled', 'trialing')
       AND v_sub.current_period_end IS NOT NULL
       AND v_sub.current_period_end > now() THEN
      RETURN 'premium';
    END IF;
  END IF;

  -- 3. Check no-card free trial window on profiles
  SELECT p.trial_started_at INTO v_trial_started_at
  FROM public.profiles p
  WHERE p.id = p_user_id;

  IF v_trial_started_at IS NOT NULL THEN
    SELECT pc.trial_days INTO v_trial_days
    FROM public.plan_configs pc
    WHERE pc.plan_code = 'premium';

    IF v_trial_started_at + make_interval(days => COALESCE(v_trial_days, 7)) > now() THEN
      RETURN 'premium';
    END IF;
  END IF;

  -- 4. Expired or never subscribed falls back to free
  RETURN 'free';
END;
$$;

CREATE OR REPLACE FUNCTION public.effective_plan(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private, auth
AS $$
BEGIN
  IF NOT public.is_service_role() AND p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'You may only query your own effective plan.' USING ERRCODE = '42501';
  END IF;

  RETURN private.effective_plan_internal(p_user_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.goal_has_premium_owner(p_goal_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  v_owner_id uuid;
BEGIN
  SELECT g.user_id INTO v_owner_id
  FROM public.goals g
  WHERE g.id = p_goal_id;

  IF v_owner_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN private.effective_plan_internal(v_owner_id) = 'premium';
END;
$$;

-- Server-only helper to start the 1-per-email & 1-per-device no-card trial
CREATE OR REPLACE FUNCTION public.start_free_trial(
  p_user_id uuid,
  p_device_id_hash text
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_email text;
  v_trial_days integer;
  v_started_at timestamptz := now();
  v_expires_at timestamptz;
BEGIN
  IF NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Only the server (service_role) may start a free trial.' USING ERRCODE = '42501';
  END IF;

  IF p_device_id_hash IS NULL OR length(trim(p_device_id_hash)) < 8 THEN
    RAISE EXCEPTION 'A valid device_id_hash is required to start a trial.' USING ERRCODE = '22023';
  END IF;

  SELECT lower(trim(p.email)) INTO v_email
  FROM public.profiles p
  WHERE p.id = p_user_id;

  IF v_email IS NULL THEN
    RAISE EXCEPTION 'Profile not found for user %.', p_user_id USING ERRCODE = 'P0002';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.trial_claims tc
    WHERE tc.email_normalized = v_email
       OR tc.device_id_hash = trim(p_device_id_hash)
  ) THEN
    RAISE EXCEPTION 'A free trial has already been claimed for this email or device.' USING ERRCODE = '23505';
  END IF;

  SELECT COALESCE(pc.trial_days, 7) INTO v_trial_days
  FROM public.plan_configs pc
  WHERE pc.plan_code = 'premium';

  v_expires_at := v_started_at + make_interval(days => v_trial_days);

  INSERT INTO public.trial_claims (user_id, email_normalized, device_id_hash, claimed_at, expires_at)
  VALUES (p_user_id, v_email, trim(p_device_id_hash), v_started_at, v_expires_at);

  UPDATE public.profiles
  SET trial_started_at = v_started_at,
      device_id_hash = trim(p_device_id_hash)
  WHERE id = p_user_id;

  RETURN v_expires_at;
END;
$$;

-- Safe entitlement summary for authenticated clients (never exposes subscriptions/trial_claims directly)
CREATE OR REPLACE FUNCTION public.get_my_entitlement()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private, auth
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_plan text;
  v_config public.plan_configs%ROWTYPE;
  v_trial_started timestamptz;
  v_trial_days integer;
  v_trial_ends timestamptz;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  v_plan := private.effective_plan_internal(v_uid);

  SELECT * INTO v_config
  FROM public.plan_configs
  WHERE plan_code = v_plan;

  SELECT p.trial_started_at INTO v_trial_started
  FROM public.profiles p
  WHERE p.id = v_uid;

  SELECT COALESCE(pc.trial_days, 7) INTO v_trial_days
  FROM public.plan_configs pc
  WHERE pc.plan_code = 'premium';

  IF v_trial_started IS NOT NULL THEN
    v_trial_ends := v_trial_started + make_interval(days => v_trial_days);
  END IF;

  RETURN jsonb_build_object(
    'effective_plan', v_plan,
    'trial_started_at', v_trial_started,
    'trial_ends_at', v_trial_ends,
    'trial_active', (v_trial_ends IS NOT NULL AND v_trial_ends > now()),
    'limits', to_jsonb(v_config)
  );
END;
$$;

-- ============================================================================
-- 6. SHARED GOAL JOIN / LEAVE / PREVIEW / BOARD RPCS
-- ============================================================================

-- Joins a shared goal via token atomically:
-- * Locks the goals row FOR UPDATE
-- * Verifies explicit visibility consent acceptance
-- * Enforces active link + capacity (respecting Free fallback if creator's Premium/trial ended)
CREATE OR REPLACE FUNCTION public.join_shared_goal(
  p_token text,
  p_consent_accepted boolean DEFAULT false
)
RETURNS public.goal_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, private, auth
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_goal public.goals%ROWTYPE;
  v_existing public.goal_members%ROWTYPE;
  v_inserted public.goal_members%ROWTYPE;
  v_free_max integer;
  v_effective_max integer;
  v_member_count integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to join a shared goal.' USING ERRCODE = '42501';
  END IF;

  IF COALESCE(p_consent_accepted, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Consent required: "Your name and photo are visible to this group".'
      USING ERRCODE = '22023';
  END IF;

  -- Lock the goal row to prevent concurrent over-capacity joins
  SELECT g.* INTO v_goal
  FROM public.share_links sl
  JOIN public.goals g ON g.id = sl.goal_id
  WHERE sl.token = trim(p_token)
    AND sl.active = true
    AND (sl.expires_at IS NULL OR sl.expires_at > now())
  FOR UPDATE OF g;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This share link is invalid or inactive.' USING ERRCODE = 'P0002';
  END IF;

  IF v_goal.status <> 'active' THEN
    RAISE EXCEPTION 'This shared goal is no longer active.' USING ERRCODE = 'P0001';
  END IF;

  -- Idempotent return if user is already a member
  SELECT * INTO v_existing
  FROM public.goal_members gm
  WHERE gm.goal_id = v_goal.id
    AND gm.user_id = v_uid;

  IF FOUND THEN
    RETURN v_existing;
  END IF;

  SELECT pc.max_shared_goal_members INTO v_free_max
  FROM public.plan_configs pc
  WHERE pc.plan_code = 'free';

  IF public.goal_has_premium_owner(v_goal.id) THEN
    v_effective_max := v_goal.max_members;
  ELSE
    v_effective_max := LEAST(v_goal.max_members, COALESCE(v_free_max, 3));
  END IF;

  SELECT count(*)::integer INTO v_member_count
  FROM public.goal_members gm
  WHERE gm.goal_id = v_goal.id;

  IF v_member_count >= v_effective_max THEN
    RAISE EXCEPTION 'This goal is full.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.goal_members (
    goal_id,
    user_id,
    role,
    target_share,
    progress_value,
    consented_at,
    joined_at
  )
  VALUES (
    v_goal.id,
    v_uid,
    'member',
    100,
    0,
    now(),
    now()
  )
  RETURNING * INTO v_inserted;

  RETURN v_inserted;
END;
$$;

-- Allows a non-creator member to leave a shared goal, freeing a slot on the share link
CREATE OR REPLACE FUNCTION public.leave_shared_goal(p_goal_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  SELECT gm.role INTO v_role
  FROM public.goal_members gm
  WHERE gm.goal_id = p_goal_id
    AND gm.user_id = v_uid;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF v_role = 'creator' THEN
    RAISE EXCEPTION 'The goal creator cannot leave their own goal; archive or delete the goal instead.'
      USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.goal_members
  WHERE goal_id = p_goal_id
    AND user_id = v_uid
    AND role <> 'creator';

  RETURN FOUND;
END;
$$;

-- Safe invite preview without exposing share_links table or any member emails
CREATE OR REPLACE FUNCTION public.preview_shared_goal_invite(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  v_goal public.goals%ROWTYPE;
  v_free_max integer;
  v_effective_max integer;
  v_member_count integer;
  v_owner_name text;
BEGIN
  SELECT g.* INTO v_goal
  FROM public.share_links sl
  JOIN public.goals g ON g.id = sl.goal_id
  WHERE sl.token = trim(p_token)
    AND sl.active = true
    AND (sl.expires_at IS NULL OR sl.expires_at > now());

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT pc.max_shared_goal_members INTO v_free_max
  FROM public.plan_configs pc
  WHERE pc.plan_code = 'free';

  v_effective_max := CASE
    WHEN public.goal_has_premium_owner(v_goal.id) THEN v_goal.max_members
    ELSE LEAST(v_goal.max_members, COALESCE(v_free_max, 3))
  END;

  SELECT count(*)::integer INTO v_member_count
  FROM public.goal_members gm
  WHERE gm.goal_id = v_goal.id;

  SELECT p.name INTO v_owner_name
  FROM public.profiles p
  WHERE p.id = v_goal.user_id;

  RETURN jsonb_build_object(
    'goal_id', v_goal.id,
    'title', v_goal.title,
    'description', v_goal.description,
    'niche', v_goal.niche,
    'deadline', v_goal.deadline,
    'owner_name', v_owner_name,
    'member_count', v_member_count,
    'max_members', v_effective_max,
    'is_full', (v_member_count >= v_effective_max),
    'consent_notice', 'Your name and photo are visible to this group'
  );
END;
$$;

-- Returns scoreboard (2-3 members) or leaderboard (4+ members) with safe profile fields only
CREATE OR REPLACE FUNCTION public.get_goal_board(p_goal_id uuid)
RETURNS TABLE (
  user_id uuid,
  name text,
  avatar_url text,
  role text,
  target_share numeric,
  progress_value numeric,
  joined_at timestamptz,
  member_count integer,
  board_mode text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
DECLARE
  v_count integer;
  v_mode text;
BEGIN
  IF NOT (public.is_goal_owner(p_goal_id) OR public.is_goal_member(p_goal_id)) THEN
    RAISE EXCEPTION 'Access denied for this shared goal.' USING ERRCODE = '42501';
  END IF;

  SELECT count(*)::integer INTO v_count
  FROM public.goal_members gm
  WHERE gm.goal_id = p_goal_id;

  v_mode := CASE
    WHEN v_count >= 4 THEN 'leaderboard'
    WHEN v_count >= 2 THEN 'scoreboard'
    ELSE 'solo'
  END;

  RETURN QUERY
  SELECT
    gm.user_id,
    p.name,
    p.avatar_url,
    gm.role,
    gm.target_share,
    gm.progress_value,
    gm.joined_at,
    v_count AS member_count,
    v_mode AS board_mode
  FROM public.goal_members gm
  JOIN public.profiles p ON p.id = gm.user_id
  WHERE gm.goal_id = p_goal_id
  ORDER BY gm.progress_value DESC, gm.joined_at ASC;
END;
$$;

-- Safe lookup for private templates shared by share_token (never leaks owner email)
CREATE OR REPLACE FUNCTION public.get_template_by_share_token(p_token text)
RETURNS TABLE (
  id uuid,
  niche text,
  slug text,
  title text,
  description text,
  author_display text,
  highlights jsonb,
  payload jsonb,
  uses_count integer,
  rating numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT
    t.id,
    t.niche,
    t.slug,
    t.title,
    t.description,
    t.author_display,
    t.highlights,
    t.payload,
    t.uses_count,
    t.rating
  FROM public.templates t
  WHERE t.share_token = trim(p_token)
  LIMIT 1;
$$;

-- Lock down EXECUTE permissions on all RPCs explicitly
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_profile_sensitive_columns() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_real_life_area() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.add_goal_creator_member() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.guard_goals_update() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.guard_goal_members_update() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.effective_plan_internal(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.effective_plan(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.goal_has_premium_owner(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.start_free_trial(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_my_entitlement() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.join_shared_goal(text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.leave_shared_goal(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.preview_shared_goal_invite(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_goal_board(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_template_by_share_token(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.effective_plan_internal(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.effective_plan(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.goal_has_premium_owner(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.start_free_trial(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_my_entitlement() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.join_shared_goal(text, boolean) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.leave_shared_goal(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.preview_shared_goal_invite(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_goal_board(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_template_by_share_token(text) TO anon, authenticated, service_role;

COMMIT;
