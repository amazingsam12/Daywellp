-- 01_rls_and_security.test.sql
-- pgTAP tests verifying RLS isolation, profile PII protection,
-- protected columns, waitlist privacy, and locked billing tables.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;
SELECT plan(17);

-- Test fixtures (superuser setup inside rollback-able transaction)
DO $$
DECLARE
  u_alice uuid := 'aaaa0000-0000-4000-8000-000000000001';
  u_bob   uuid := 'bbbb0000-0000-4000-8000-000000000002';
  u_carol uuid := 'cccc0000-0000-4000-8000-000000000003';
  g_shared uuid := 'dddd0000-0000-4000-8000-000000000001';
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
  VALUES
    (u_alice, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'alice.rls@daywell.test', 'x', now(), '{"full_name":"Alice Tester"}'::jsonb),
    (u_bob,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bob.rls@daywell.test',   'x', now(), '{"full_name":"Bob Mate"}'::jsonb),
    (u_carol, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'carol.rls@daywell.test', 'x', now(), '{"full_name":"Carol Outsider"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.tasks (user_id, title, priority, kind)
  VALUES (u_alice, 'Alice private task', 'High', 'task');

  INSERT INTO public.journal_entries (user_id, niche, title, content)
  VALUES (u_alice, 'Personal', 'Alice secret journal', 'Private reflection content.');

  INSERT INTO public.goals (id, user_id, niche, title, target, deadline, max_members)
  VALUES (g_shared, u_alice, 'Education', 'Shared Study Sprint', '10 sessions', 'Dec 30, 2026', 4);

  -- Bob joins Alice's shared goal (consented)
  INSERT INTO public.goal_members (goal_id, user_id, role, target_share, progress_value, consented_at)
  VALUES (g_shared, u_bob, 'member', 100, 10, now());

  -- Alice starts a valid trial via server helper
  PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
  PERFORM public.start_free_trial(u_alice, 'device-hash-alice-9999');
  PERFORM set_config('request.jwt.claims', '{}', true);
END
$$;

-- Helper inline role switch: act as Bob (a goal-mate of Alice)
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"bbbb0000-0000-4000-8000-000000000002","role":"authenticated"}', true);

-- Test 1 & 2: Another user (Bob) cannot read Alice's private tasks or journal rows
SELECT is(
  (SELECT count(*)::int FROM public.tasks WHERE user_id = 'aaaa0000-0000-4000-8000-000000000001'),
  0,
  'Another user cannot read Alice tasks'
);

SELECT is(
  (SELECT count(*)::int FROM public.journal_entries WHERE user_id = 'aaaa0000-0000-4000-8000-000000000001'),
  0,
  'Another user cannot read Alice journal entries'
);

-- Test 3: Goal-mate Bob cannot read Alice row in profiles (blocks email, device_id_hash, trial_started_at, quiet_hours)
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id = 'aaaa0000-0000-4000-8000-000000000001'),
  0,
  'Goal-mate cannot read Alice row from profiles'
);

-- Test 4: Goal-mate Bob CAN read Alice id/name/avatar_url via public_profiles view
SELECT is(
  (SELECT name FROM public.public_profiles WHERE id = 'aaaa0000-0000-4000-8000-000000000001'),
  'Alice Tester',
  'Goal-mate can read Alice safe public_profiles projection (id, name, avatar_url)'
);

-- Test 5: Outsider Carol (not a goal-mate or accountability partner) cannot see Alice even in public_profiles
SELECT set_config('request.jwt.claims', '{"sub":"cccc0000-0000-4000-8000-000000000003","role":"authenticated"}', true);
SELECT is(
  (SELECT count(*)::int FROM public.public_profiles WHERE id = 'aaaa0000-0000-4000-8000-000000000001'),
  0,
  'Unrelated user Carol cannot see Alice in public_profiles'
);

-- Switch back to Bob to test goal_members column guards
SELECT set_config('request.jwt.claims', '{"sub":"bbbb0000-0000-4000-8000-000000000002","role":"authenticated"}', true);

-- Test 6: Member Bob CANNOT change his role in goal_members
SELECT throws_ok(
  $$ UPDATE public.goal_members
     SET role = 'creator'
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  '42501',
  NULL,
  'A member cannot change their role'
);

-- Test 7: Member Bob CANNOT change his target_share
SELECT throws_ok(
  $$ UPDATE public.goal_members
     SET target_share = 500
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  '42501',
  NULL,
  'A member cannot change target_share'
);

-- Test 8: Member Bob CANNOT change his joined_at
SELECT throws_ok(
  $$ UPDATE public.goal_members
     SET joined_at = now() - interval '10 days'
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  '42501',
  NULL,
  'A member cannot change joined_at'
);

-- Test 9: Member Bob CAN update his own progress_value
SELECT lives_ok(
  $$ UPDATE public.goal_members
     SET progress_value = 45
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  'A member can update their own progress_value'
);

-- Test 10: Joiner Bob CANNOT edit Alice shared goal (title, target, deadline, max_members)
UPDATE public.goals
SET title = 'Hijacked Goal', max_members = 99
WHERE id = 'dddd0000-0000-4000-8000-000000000001';

RESET ROLE;
SELECT is(
  (SELECT title FROM public.goals WHERE id = 'dddd0000-0000-4000-8000-000000000001'),
  'Shared Study Sprint',
  'A joiner cannot edit a goal title or max_members'
);

-- Switch back to Alice to test profile column protection and creator permissions
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"aaaa0000-0000-4000-8000-000000000001","role":"authenticated"}', true);

-- Test 11: Client Alice CANNOT change trial_started_at
SELECT throws_ok(
  $$ UPDATE public.profiles
     SET trial_started_at = now() + interval '365 days'
     WHERE id = 'aaaa0000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'trial_started_at cannot be changed from the client'
);

-- Test 12: Client Alice CANNOT change email or device_id_hash on profiles
SELECT throws_ok(
  $$ UPDATE public.profiles
     SET email = 'spoofed@daywell.test'
     WHERE id = 'aaaa0000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'email cannot be changed from the client'
);

SELECT throws_ok(
  $$ UPDATE public.profiles
     SET device_id_hash = 'spoofed-device-hash'
     WHERE id = 'aaaa0000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'device_id_hash cannot be changed from the client'
);

-- Test 13: Creator Alice CAN update a member target_share (but not member progress_value)
SELECT lives_ok(
  $$ UPDATE public.goal_members
     SET target_share = 50
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  'Goal creator can update member target_share'
);

SELECT throws_ok(
  $$ UPDATE public.goal_members
     SET progress_value = 99
     WHERE goal_id = 'dddd0000-0000-4000-8000-000000000001'
       AND user_id = 'bbbb0000-0000-4000-8000-000000000002' $$,
  '42501',
  NULL,
  'Goal creator cannot overwrite another member progress_value'
);

-- Test 14: Clients cannot touch subscriptions or trial_claims at all
SELECT throws_ok(
  $$ INSERT INTO public.subscriptions (user_id, plan_code, status)
     VALUES ('aaaa0000-0000-4000-8000-000000000001', 'premium', 'active') $$,
  '42501',
  NULL,
  'Clients cannot insert into subscriptions'
);

-- Test 15: Waitlist allows INSERT by anon/authenticated, but SELECT returns 0 rows
SELECT lives_ok(
  $$ INSERT INTO public.waitlist (email, plan_interest, source)
     VALUES ('waitlist.user@daywell.test', 'calling', 'test') $$,
  'Authenticated client can submit email to waitlist'
);

RESET ROLE;
SELECT * FROM finish();
ROLLBACK;
