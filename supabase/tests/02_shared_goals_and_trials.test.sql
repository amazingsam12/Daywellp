-- 02_shared_goals_and_trials.test.sql
-- pgTAP tests verifying shared goal auto-creator membership, share_links ownership,
-- capacity lock + leave-reopen behavior, consent check, board mode, trials & effective_plan.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;
SELECT plan(19);

DO $$
DECLARE
  u_owner  uuid := '10000000-0000-4000-8000-000000000001';
  u_join1  uuid := '10000000-0000-4000-8000-000000000002';
  u_join2  uuid := '10000000-0000-4000-8000-000000000003';
  u_join3  uuid := '10000000-0000-4000-8000-000000000004';
  u_admin  uuid := '10000000-0000-4000-8000-000000000005';
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
  VALUES
    (u_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner.sg@daywell.test', 'x', now(), '{"full_name":"Owner One"}'::jsonb),
    (u_join1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'join1.sg@daywell.test', 'x', now(), '{"full_name":"Joiner One"}'::jsonb),
    (u_join2, '00000000-0000-4000-8000-000000000000', 'authenticated', 'authenticated', 'join2.sg@daywell.test', 'x', now(), '{"full_name":"Joiner Two"}'::jsonb),
    (u_join3, '00000000-0000-4000-8000-000000000000', 'authenticated', 'authenticated', 'join3.sg@daywell.test', 'x', now(), '{"full_name":"Joiner Three"}'::jsonb),
    (u_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin.sg@daywell.test', 'x', now(), '{"full_name":"Admin User"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;

  -- Put owner on an active no-card trial via server helper
  PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
  PERFORM public.start_free_trial(u_owner, 'device-owner-sg-001');
  PERFORM set_config('request.jwt.claims', '{}', true);
END
$$;

-- 1. Owner creates a goal with max_members = 2 (owner counts as 1)
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

INSERT INTO public.goals (id, user_id, niche, title, target, deadline, max_members)
VALUES ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Fitness', 'Duo 5K Prep', 'Run 5K', 'Feb 2027', 2);

-- Test 1: Creator is automatically a member with role = 'creator' as soon as goal is created
SELECT is(
  (SELECT role FROM public.goal_members
   WHERE goal_id = '20000000-0000-4000-8000-000000000001'
     AND user_id = '10000000-0000-4000-8000-000000000001'),
  'creator',
  'The creator is automatically added to goal_members with role creator on goal creation'
);

-- Owner creates a share link
INSERT INTO public.share_links (goal_id, created_by, token, active)
VALUES ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'tok-duo-5k', true);

-- Test 2: Non-owner (join1) CANNOT create a share link
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
SELECT throws_ok(
  $$ INSERT INTO public.share_links (goal_id, created_by, token, active)
     VALUES ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'tok-forged', true) $$,
  '42501',
  NULL,
  'A non-owner cannot create a share_links row'
);

-- Test 3: Joiner MUST accept visibility consent before joining
SELECT throws_ok(
  $$ SELECT * FROM public.join_shared_goal('tok-duo-5k', false) $$,
  '22023',
  NULL,
  'Joiner is rejected without accepting group visibility consent'
);

-- Test 4: Join1 succeeds with consent (now 2/2 members: owner + join1)
SELECT lives_ok(
  $$ SELECT * FROM public.join_shared_goal('tok-duo-5k', true) $$,
  'First joiner succeeds when slot is open and consent accepted'
);

-- Test 5: Even after joining as a member, join1 CANNOT update the share link
UPDATE public.share_links
SET active = false
WHERE goal_id = '20000000-0000-4000-8000-000000000001';

RESET ROLE;
SELECT is(
  (SELECT active FROM public.share_links WHERE token = 'tok-duo-5k'),
  true,
  'A non-owner member cannot update a share_links row'
);

-- Test 6: Board mode for 2 members is 'scoreboard'
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
SELECT is(
  (SELECT DISTINCT board_mode FROM public.get_goal_board('20000000-0000-4000-8000-000000000001')),
  'scoreboard',
  '2-3 member shared goal renders in scoreboard mode'
);

-- Test 7: Full link (2/2) rejects Join2 with "This goal is full."
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
SELECT throws_ok(
  $$ SELECT * FROM public.join_shared_goal('tok-duo-5k', true) $$,
  'P0001',
  'This goal is full.',
  'Full share link rejects new joiner when member count hits max_members'
);

-- Test 8: Join1 leaves the goal, freeing the slot
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
SELECT is(
  public.leave_shared_goal('20000000-0000-4000-8000-000000000001'),
  true,
  'Member can leave shared goal'
);

-- Test 9: Share link works again for Join2 after Join1 leaves
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
SELECT lives_ok(
  $$ SELECT * FROM public.join_shared_goal('tok-duo-5k', true) $$,
  'Share link works again for Join2 after Join1 leaves'
);

-- Test 10: Larger goal (max_members = 5) shows 'leaderboard' for 4+ members and falls back to Free limits when trial ends
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
INSERT INTO public.goals (id, user_id, niche, title, target, deadline, max_members)
VALUES ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Education', 'Cohort Sprint', '30 days', 'Mar 2027', 5);
INSERT INTO public.share_links (goal_id, created_by, token, active)
VALUES ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'tok-cohort-5', true);

SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
SELECT public.join_shared_goal('tok-cohort-5', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
SELECT public.join_shared_goal('tok-cohort-5', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
SELECT public.join_shared_goal('tok-cohort-5', true);

-- Now 4 members exist (owner + join1 + join2 + join3) -> board_mode = 'leaderboard'
SELECT is(
  (SELECT DISTINCT board_mode FROM public.get_goal_board('20000000-0000-4000-8000-000000000002')),
  'leaderboard',
  '4+ member shared goal renders in leaderboard mode'
);

-- Expire owner trial via service_role; goal keeps all 4 members but rejects 5th joiner (Free limit = 3)
RESET ROLE;
UPDATE public.profiles
SET trial_started_at = now() - interval '30 days'
WHERE id = '10000000-0000-4000-8000-000000000001';

SELECT is(
  public.effective_plan('10000000-0000-4000-8000-000000000001'),
  'free',
  'Expired trial resolves effective_plan to free'
);

SELECT is(
  (SELECT count(*)::int FROM public.goal_members WHERE goal_id = '20000000-0000-4000-8000-000000000002'),
  4,
  'Existing goal members and history are preserved after owner trial expires'
);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000005","role":"authenticated"}', true);
SELECT throws_ok(
  $$ SELECT * FROM public.join_shared_goal('tok-cohort-5', true) $$,
  'P0001',
  'This goal is full.',
  'Goal falls back to Free member limit after owner trial expires'
);

-- Test 14 & 15: Device deduplication blocks second trial on same device hash; ADMIN_EMAILS gets premium
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SELECT throws_ok(
  $$ SELECT public.start_free_trial('10000000-0000-4000-8000-000000000002', 'device-owner-sg-001') $$,
  '23505',
  NULL,
  'Duplicate device_id_hash cannot claim a second free trial'
);

SELECT throws_ok(
  $$ SELECT public.start_free_trial('10000000-0000-4000-8000-000000000001', 'device-brand-new-999') $$,
  '23505',
  NULL,
  'Duplicate email cannot claim a second free trial'
);

-- Test 16 & 17: Cancelled subscription still active until current_period_end, then free when past
INSERT INTO public.subscriptions (user_id, plan_code, billing_interval, status, current_period_start, current_period_end, cancel_at_period_end, cancelled_at)
VALUES ('10000000-0000-4000-8000-000000000003', 'premium', 'monthly', 'cancelled', now() - interval '10 days', now() + interval '20 days', true, now());

SELECT is(
  public.effective_plan('10000000-0000-4000-8000-000000000003'),
  'premium',
  'Cancelled subscription remains premium until current_period_end'
);

UPDATE public.subscriptions
SET current_period_end = now() - interval '1 day'
WHERE user_id = '10000000-0000-4000-8000-000000000003';

SELECT is(
  public.effective_plan('10000000-0000-4000-8000-000000000003'),
  'free',
  'Cancelled subscription reverts to free once current_period_end has passed'
);

-- Test 18: Server-checked ADMIN_EMAILS gets everything free (premium) without a subscription or profile flag
INSERT INTO private.admin_emails (email) VALUES ('admin.sg@daywell.test');
SELECT is(
  public.effective_plan('10000000-0000-4000-8000-000000000005'),
  'premium',
  'Admin email in private.admin_emails receives premium effective_plan'
);

-- Test 19: Non-service role cannot call start_free_trial directly
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
SELECT throws_ok(
  $$ SELECT public.start_free_trial('10000000-0000-4000-8000-000000000004', 'device-self-cheat') $$,
  '42501',
  NULL,
  'Authenticated client cannot call start_free_trial'
);

RESET ROLE;
SELECT * FROM finish();
ROLLBACK;
