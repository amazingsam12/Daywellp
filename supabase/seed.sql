-- seed.sql
-- Deterministic seed data mirroring lifeflow-frontend/lib/daywell-data.ts
-- Designed for local Supabase dev (`supabase db reset`).

BEGIN;

DO $$
DECLARE
  -- Users
  u_samuel uuid := '11111111-1111-4111-8111-111111111101';
  u_amara  uuid := '11111111-1111-4111-8111-111111111102';
  u_jordan uuid := '11111111-1111-4111-8111-111111111103';
  u_kofi   uuid := '11111111-1111-4111-8111-111111111104';
  u_elena  uuid := '11111111-1111-4111-8111-111111111105';
  u_maya   uuid := '11111111-1111-4111-8111-111111111106';

  -- Areas for Samuel
  a_edu  uuid := '22222222-2222-4222-8222-222222222201';
  a_trd  uuid := '22222222-2222-4222-8222-222222222202';
  a_fit  uuid := '22222222-2222-4222-8222-222222222203';
  a_biz  uuid := '22222222-2222-4222-8222-222222222204';
  a_per  uuid := '22222222-2222-4222-8222-222222222205';

  -- Courses
  c_mat111 uuid := '33333333-3333-4333-8333-333333333301';
  c_cs204  uuid := '33333333-3333-4333-8333-333333333302';
  c_eco102 uuid := '33333333-3333-4333-8333-333333333303';

  -- Subjects
  s_set    uuid := '44444444-4444-4444-8444-444444444401';
  s_rel    uuid := '44444444-4444-4444-8444-444444444402';
  s_ind    uuid := '44444444-4444-4444-8444-444444444403';
  s_trees  uuid := '44444444-4444-4444-8444-444444444404';
  s_graphs uuid := '44444444-4444-4444-8444-444444444405';
  s_dp     uuid := '44444444-4444-4444-8444-444444444406';
  s_supply uuid := '44444444-4444-4444-8444-444444444407';
  s_eq     uuid := '44444444-4444-4444-8444-444444444408';

  -- Goals
  g_edu    uuid := '55555555-5555-4555-8555-555555555501';
  g_trade  uuid := '55555555-5555-4555-8555-555555555502';
  g_biz    uuid := '55555555-5555-4555-8555-555555555503';
  g_fit    uuid := '55555555-5555-4555-8555-555555555504';
  sg_1     uuid := '55555555-5555-4555-8555-555555555505';
  sg_2     uuid := '55555555-5555-4555-8555-555555555506';

  -- Habits
  h_1 uuid := '66666666-6666-4666-8666-666666666601';
  h_2 uuid := '66666666-6666-4666-8666-666666666602';
  h_3 uuid := '66666666-6666-4666-8666-666666666603';
  h_4 uuid := '66666666-6666-4666-8666-666666666604';
  h_5 uuid := '66666666-6666-4666-8666-666666666605';
  h_6 uuid := '66666666-6666-4666-8666-666666666606';

BEGIN
  -- 1. Seed auth.users (triggers handle_new_user -> profiles, prefs, study settings, Real life area)
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  ) VALUES
    (u_samuel, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'samuel@daywell.app', crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Samuel O."}'::jsonb, now(), now()),
    (u_amara,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'amara@daywell.app',  crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Amara M."}'::jsonb,  now(), now()),
    (u_jordan, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'jordan@daywell.app', crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Jordan D."}'::jsonb, now(), now()),
    (u_kofi,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kofi@daywell.app',   crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Kofi L."}'::jsonb,   now(), now()),
    (u_elena,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'elena@daywell.app',  crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Elena R."}'::jsonb,  now(), now()),
    (u_maya,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'maya@daywell.app',   crypt('DaywellDemo123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Maya K."}'::jsonb,   now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- Enrich Samuel's profile (seed runs as postgres; update trial via service_role helper)
  UPDATE public.profiles
  SET role_label = 'Student & Builder',
      bio = 'Balancing university coursework, market studies, and shipping software with calm daily focus.',
      timezone = 'America/New_York',
      onboarding_done = true,
      trial_started_at = now() - interval '2 days',
      device_id_hash = 'seed-device-samuel-001'
  WHERE id = u_samuel;

  INSERT INTO public.trial_claims (user_id, email_normalized, device_id_hash, claimed_at, expires_at)
  VALUES (u_samuel, 'samuel@daywell.app', 'seed-device-samuel-001', now() - interval '2 days', now() + interval '5 days')
  ON CONFLICT (email_normalized) DO NOTHING;

  UPDATE public.user_study_settings
  SET installed = true, weekly_hour_target = 18
  WHERE user_id = u_samuel;

  -- 2. Life Areas for Samuel (in addition to protected 'Real life' seeded on user creation)
  INSERT INTO public.areas (id, user_id, name, color_token, niche, is_protected) VALUES
    (a_edu, u_samuel, 'Education & Study', 'blue', 'Education', false),
    (a_trd, u_samuel, 'Trading & Markets', 'amber', 'Trading', false),
    (a_fit, u_samuel, 'Fitness & Health', 'green', 'Fitness', false),
    (a_biz, u_samuel, 'Business & Projects', 'violet', 'Business', false),
    (a_per, u_samuel, 'Personal Growth', 'rose', 'Personal', false)
  ON CONFLICT (id) DO NOTHING;

  -- 3. Study Courses & Subjects
  INSERT INTO public.study_courses (id, user_id, code, title, instructor, color, target_hours_per_week, credits) VALUES
    (c_mat111, u_samuel, 'MAT 111', 'Discrete Mathematics & Set Theory', 'Dr. Helen Adeyemi', 'blue', 6, 3),
    (c_cs204,  u_samuel, 'CS 204',  'Data Structures & Algorithms',       'Prof. Daniel Cho',  'green', 7, 4),
    (c_eco102, u_samuel, 'ECO 102', 'Principles of Microeconomics',       'Dr. Claire Bennett','amber', 5, 3)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.study_subjects (id, user_id, course_id, title, progress, mastered) VALUES
    (s_set,    u_samuel, c_mat111, 'Set Operations & De Morgan''s Laws',              85, true),
    (s_rel,    u_samuel, c_mat111, 'Relations, Functions & Equivalence Classes',       55, false),
    (s_ind,    u_samuel, c_mat111, 'Mathematical Induction & Proofs',                  30, false),
    (s_trees,  u_samuel, c_cs204,  'Binary Search Trees & AVL Rotations',              78, true),
    (s_graphs, u_samuel, c_cs204,  'Graph Traversal (BFS, DFS & Dijkstra)',            48, false),
    (s_dp,     u_samuel, c_cs204,  'Dynamic Programming Memoization',                  20, false),
    (s_supply, u_samuel, c_eco102, 'Supply, Demand & Elasticity',                      90, true),
    (s_eq,     u_samuel, c_eco102, 'Consumer Surplus & Market Equilibrium',            60, false)
  ON CONFLICT (id) DO NOTHING;

  -- Study Materials
  INSERT INTO public.study_materials (user_id, course_id, subject_id, file_name, file_size_bytes, file_size_label, pages, summary_status, summary_json) VALUES
    (
      u_samuel, c_mat111, s_set, 'Set_Theory_Lecture_04.pdf', 1468006, '1.4 MB', 18, 'summarized',
      '{
        "overview": "Covers formal set notation, subsets, power sets, Cartesian products, and algebraic proofs of De Morgan''s laws using element-chasing arguments.",
        "keyPoints": [
          "Two sets A and B are equal if and only if A is a subset of B and B is a subset of A.",
          "The cardinality of the power set P(A) for a finite set of size n is always 2^n.",
          "De Morgan''s laws transform complements of unions into intersections of complements and vice versa."
        ],
        "definitions": [
          {"term": "Power Set P(A)", "meaning": "The set containing every possible subset of A, including the empty set and A itself."},
          {"term": "Disjoint Sets", "meaning": "Two sets whose intersection is the empty set."}
        ],
        "revisionQuestions": [
          {"question": "If |A| = 4, how many proper subsets does A contain?", "answer": "2^4 - 1 = 15 proper subsets."}
        ]
      }'::jsonb
    ),
    (
      u_samuel, c_cs204, s_graphs, 'Graph_Traversal_Notes.pdf', 2202009, '2.1 MB', 26, 'summarized',
      '{
        "overview": "Compares adjacency lists and adjacency matrices for graph representation, then derives time and space complexity for BFS and DFS.",
        "keyPoints": [
          "Adjacency lists take O(V + E) space and are optimal for sparse graphs.",
          "BFS uses a FIFO queue and guarantees shortest paths in unweighted graphs."
        ]
      }'::jsonb
    ),
    (
      u_samuel, c_eco102, s_eq, 'Market_Equilibrium_Ch3.pdf', 1003520, '980 KB', 14, 'idle', NULL
    );

  -- Study Timetable, Plans, Goals, Exams & Sessions
  INSERT INTO public.study_timetable_events (user_id, course_id, subject_id, day_of_week, start_time, end_time, title, location, kind) VALUES
    (u_samuel, c_mat111, s_rel,    'Mon', '08:00', '09:30', 'MAT 111 Problem Set & Proofs',     'Library Quiet Floor', 'Deep Study'),
    (u_samuel, c_cs204,  s_graphs, 'Tue', '14:00', '15:30', 'CS 204 Graph Lab & Coding',        'CS Lab 2B',           'Lab'),
    (u_samuel, c_eco102, s_eq,     'Wed', '10:00', '11:30', 'ECO 102 Equilibrium Reading',      'Desk / Home',         'Lecture'),
    (u_samuel, c_cs204,  s_dp,     'Thu', '16:00', '17:30', 'Dynamic Programming Drill',        'Study Room 4',        'Deep Study'),
    (u_samuel, c_mat111, s_set,    'Fri', '08:00', '09:30', 'Set Theory & Midterm Review',      'Desk / Home',         'Revision'),
    (u_samuel, c_eco102, s_eq,     'Sat', '10:30', '12:00', 'Past Paper Practice Questions',    'Desk / Home',         'Revision');

  INSERT INTO public.study_plans (user_id, course_id, horizon, title, duration_minutes, done, scheduled_for, plan_date) VALUES
    (u_samuel, c_mat111, 'Daily',  'Finish De Morgan''s Laws proof sheet (6 problems)', 45, true,  'Today · 8:00 AM', CURRENT_DATE),
    (u_samuel, c_cs204,  'Daily',  'Trace BFS queue states on 3 sample graphs',          50, false, 'Today · 3:00 PM', CURRENT_DATE),
    (u_samuel, c_eco102, 'Weekly', 'Summarize Market_Equilibrium_Ch3.pdf & answer quiz', 60, false, 'This Saturday',   CURRENT_DATE + 3),
    (u_samuel, c_cs204,  'Weekly', 'Complete 2 timed CS 204 past midterm sections',      90, false, 'This Sunday',     CURRENT_DATE + 4);

  INSERT INTO public.study_goals (user_id, course_id, title, target_hours, logged_hours, deadline, done) VALUES
    (u_samuel, c_mat111, 'Finish Discrete Math proof workbook before Midterm', 12, 8.5,  'Dec 11, 2026', false),
    (u_samuel, c_cs204,  'Complete all Graph & DP coding exercises',           16, 10.5, 'Dec 18, 2026', false);

  INSERT INTO public.study_exams (user_id, course_id, title, exam_date, format, location, topics, readiness) VALUES
    (u_samuel, c_mat111, 'MAT 111 Midterm Examination',   '2026-12-11', 'In-person · Closed book (90 min)', 'Hall B · Seat 14',   'Sets, Logic, Relations & Induction',            72),
    (u_samuel, c_cs204,  'CS 204 Practical Algorithms Exam','2026-12-18', 'Lab coding assessment (120 min)',  'Engineering Lab 3',  'Trees, Graphs, Shortest Paths & DP',            64),
    (u_samuel, c_eco102, 'ECO 102 Micro Theory Quiz 2',   '2026-12-04', 'Short-answer + graphs (50 min)',   'Auditorium 101',     'Elasticity, Consumer Surplus & Price Floors',   81);

  INSERT INTO public.study_sessions (user_id, course_id, subject_id, title, duration_minutes, notes, completed_at, session_date) VALUES
    (u_samuel, c_mat111, s_set,    'Set Theory proof drills',              75, 'Completed 6 out of 6 exercises cleanly.',          now() - interval '2 hours', CURRENT_DATE),
    (u_samuel, c_cs204,  s_graphs, 'BFS & Adjacency List implementation',  90, 'Passed all edge-case unit tests.',                now() - interval '1 day',   CURRENT_DATE - 1),
    (u_samuel, c_eco102, s_supply, 'Elasticity problem set review',        60, 'Reviewed cross-price elasticity graphs.',          now() - interval '2 days',  CURRENT_DATE - 2),
    (u_samuel, c_mat111, s_rel,    'Equivalence relations reading',        55, 'Need 2 more practice proofs on antisymmetry.',     now() - interval '3 days',  CURRENT_DATE - 3);

  -- 4. Personal Goals & Milestones
  INSERT INTO public.goals (id, user_id, area_id, niche, title, description, target, deadline, max_members, status) VALUES
    (g_edu,   u_samuel, a_edu, 'Education', 'Become a software engineer', 'Build strong foundations in mathematics, algorithms, and real systems.', 'Complete CS & Math core', 'May 2027', 1, 'active'),
    (g_trade, u_samuel, a_trd, 'Trading',   'Build trading consistency',  'Follow a tested playbook, journal every setup, and cap downside risk.',    '100 logged chart studies', 'Jan 2027', 1, 'active'),
    (g_biz,   u_samuel, a_biz, 'Business',  'Grow COI Shield Buddy',      'Reach construction contractors and convert early paying teams.',          '10 paying teams', 'Feb 2027', 1, 'active'),
    (g_fit,   u_samuel, a_fit, 'Fitness',   'Build a healthier routine',  'Train four times weekly, hit daily movement targets, and protect sleep.', '4 workouts/wk', 'Mar 2027', 1, 'active')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.goal_milestones (goal_id, user_id, title, target_date, done, sort_order) VALUES
    (g_edu,   u_samuel, 'Master Discrete Math & Set Theory',             'Dec 2026', true,  1),
    (g_edu,   u_samuel, 'Implement core graph & tree algorithms',        'Feb 2027', true,  2),
    (g_edu,   u_samuel, 'Build and deploy 2 full-stack projects',        'Apr 2027', false, 3),
    (g_edu,   u_samuel, 'Complete technical interview prep track',       'May 2027', false, 4),
    (g_trade, u_samuel, 'Define A+ London session checklist',            'Nov 2026', true,  1),
    (g_trade, u_samuel, 'Log 100 backtested chart studies',              'Dec 2026', true,  2),
    (g_trade, u_samuel, 'Maintain 20 consecutive rule-compliant sessions','Jan 2027', false, 3),
    (g_biz,   u_samuel, 'Refresh landing page value proposition',        'Nov 2026', true,  1),
    (g_biz,   u_samuel, 'Run 25 contractor discovery demos',             'Jan 2027', false, 2),
    (g_biz,   u_samuel, 'Close first 10 recurring customers',            'Feb 2027', false, 3),
    (g_fit,   u_samuel, 'Establish 3x/week strength split',              'Nov 2026', true,  1),
    (g_fit,   u_samuel, 'Average 8,000 steps/day for 30 days',           'Jan 2027', false, 2),
    (g_fit,   u_samuel, 'Run a sub-25 min 5K benchmark',                 'Mar 2027', false, 3);

  -- 5. Shared Goals (trg_goals_add_creator_member inserts Samuel as 'creator' automatically)
  INSERT INTO public.goals (id, user_id, area_id, niche, title, description, target, deadline, max_members, tag, status) VALUES
    (sg_1, u_samuel, a_edu, 'Education', '30 Days of Deep Work', 'Build a consistent daily 90-minute distraction-free study or craft practice with your group.', '30 days x 90 min', 'Dec 26, 2026', 8, '30-DAY CHALLENGE', 'active'),
    (sg_2, u_samuel, a_edu, 'Education', 'Python From Zero',     'A shared learning roadmap covering data structures, testing, and weekly builds.',                 '12 weekly modules', 'Jan 31, 2027', 5, 'LEARNING SPRINT',  'active')
  ON CONFLICT (id) DO NOTHING;

  -- Update creator progress + add peers with explicit consent timestamps
  UPDATE public.goal_members SET progress_value = 68 WHERE goal_id = sg_1 AND user_id = u_samuel;
  UPDATE public.goal_members SET progress_value = 42 WHERE goal_id = sg_2 AND user_id = u_samuel;

  INSERT INTO public.goal_members (goal_id, user_id, role, target_share, progress_value, consented_at, joined_at) VALUES
    (sg_1, u_amara,  'member', 100, 82, now() - interval '6 days', now() - interval '6 days'),
    (sg_1, u_jordan, 'member', 100, 71, now() - interval '5 days', now() - interval '5 days'),
    (sg_1, u_kofi,   'member', 100, 58, now() - interval '4 days', now() - interval '4 days'),
    (sg_1, u_elena,  'member', 100, 64, now() - interval '3 days', now() - interval '3 days'),
    (sg_2, u_maya,   'member', 100, 54, now() - interval '4 days', now() - interval '4 days')
  ON CONFLICT (goal_id, user_id) DO NOTHING;

  INSERT INTO public.goal_check_ins (goal_id, user_id, body, created_at) VALUES
    (sg_1, u_amara,  'Finished 2h Algorithms lab without checking my phone.', now() - interval '2 hours'),
    (sg_1, u_samuel, 'Logged 50 min on MAT 111 Set Theory proofs.',           now() - interval '5 hours'),
    (sg_2, u_maya,   'Completed Week 3 recursion exercises!',                 now() - interval '1 day');

  INSERT INTO public.share_links (goal_id, created_by, token, active) VALUES
    (sg_1, u_samuel, 'demo-deep-work-30d', true),
    (sg_2, u_samuel, 'demo-python-zero',   true)
  ON CONFLICT (token) DO NOTHING;

  -- 6. Tasks (My day)
  INSERT INTO public.tasks (user_id, area_id, goal_id, course_id, subject_id, title, estimated_minutes, scheduled_time_label, due_date, due_label, done, priority, kind, sort_order) VALUES
    (u_samuel, a_edu, g_edu,   c_mat111, s_set,    'Review MAT 111 — Set theory & Venn proofs',        45, '8:00 AM',  CURRENT_DATE,     'Today',  true,  'High',   'study',       1),
    (u_samuel, a_trd, g_trade, NULL,     NULL,     'Complete 20 chart studies (EUR/USD & NAS100)',     60, '10:00 AM', CURRENT_DATE,     'Today',  false, 'High',   'trade-study', 2),
    (u_samuel, a_biz, g_biz,   NULL,     NULL,     'Review COI Shield Buddy landing page copy',        30, '1:00 PM',  CURRENT_DATE,     'Today',  false, 'Medium', 'task',        3),
    (u_samuel, a_edu, g_edu,   c_cs204,  s_graphs, 'CS 204 Assignment 3 — BFS/DFS implementation',     90, '3:00 PM',  CURRENT_DATE + 3, 'Nov 29', false, 'High',   'assignment',  4),
    (u_samuel, a_fit, g_fit,   NULL,     NULL,     '45-min upper body strength workout',               45, '5:30 PM',  CURRENT_DATE,     'Today',  false, 'Medium', 'workout',     5),
    (u_samuel, a_per, NULL,    NULL,     NULL,     'Read 10 pages of The Disciplined Trader',          20, '8:00 PM',  CURRENT_DATE,     'Today',  false, 'Low',    'task',        6);

  -- 7. Habits & Habit Logs
  INSERT INTO public.habits (id, user_id, area_id, niche, name, frequency_rule) VALUES
    (h_1, u_samuel, a_per, 'Personal',  'Morning reading (20 min)',       'Daily'),
    (h_2, u_samuel, a_trd, 'Trading',   'Review trading journal',         'Weekdays'),
    (h_3, u_samuel, a_fit, 'Fitness',   'Drink 2L of water',              'Daily'),
    (h_4, u_samuel, a_per, 'Personal',  'Evening reflection',             'Daily'),
    (h_5, u_samuel, a_fit, 'Fitness',   '30-minute walk',                 'Daily'),
    (h_6, u_samuel, a_edu, 'Education', 'Practice Python & algorithms',   'Daily')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.habit_logs (habit_id, user_id, log_date, status) VALUES
    (h_1, u_samuel, CURRENT_DATE,     'done'),
    (h_1, u_samuel, CURRENT_DATE - 1, 'done'),
    (h_1, u_samuel, CURRENT_DATE - 2, 'done'),
    (h_1, u_samuel, CURRENT_DATE - 3, 'done'),
    (h_2, u_samuel, CURRENT_DATE,     'done'),
    (h_2, u_samuel, CURRENT_DATE - 1, 'done'),
    (h_3, u_samuel, CURRENT_DATE,     'missed'),
    (h_3, u_samuel, CURRENT_DATE - 1, 'done'),
    (h_4, u_samuel, CURRENT_DATE - 1, 'done'),
    (h_5, u_samuel, CURRENT_DATE - 1, 'done'),
    (h_6, u_samuel, CURRENT_DATE,     'done')
  ON CONFLICT (habit_id, log_date) DO NOTHING;

  -- 8. Time Blocks, Energy Logs, Journal Entries, Weekly Reviews, Notifications
  INSERT INTO public.time_blocks (user_id, area_id, goal_id, course_id, title, block_date, start_at, end_at, is_essential, is_protected) VALUES
    (u_samuel, a_edu, g_edu, c_mat111, 'Morning Deep Study — MAT 111 Proofs', CURRENT_DATE, CURRENT_DATE + time '08:00', CURRENT_DATE + time '09:30', true, true),
    (u_samuel, a_trd, g_trade, NULL,   'London Session Chart Review',         CURRENT_DATE, CURRENT_DATE + time '10:00', CURRENT_DATE + time '11:00', false, false);

  INSERT INTO public.energy_logs (user_id, log_date, level, mood, note) VALUES
    (u_samuel, CURRENT_DATE,     4, 'Focused', 'Slept 7.5h; sharp during morning study block.'),
    (u_samuel, CURRENT_DATE - 1, 3, 'Steady',  'Afternoon dip after back-to-back lectures.');

  INSERT INTO public.journal_entries (user_id, area_id, niche, entry_date, title, content, tag) VALUES
    (u_samuel, a_edu, 'Education', CURRENT_DATE,     'A day of small wins',              'Completed my Set Theory revision ahead of schedule and organized the next trading backtest spreadsheet so tomorrow''s study block starts cleanly.', 'Study win'),
    (u_samuel, a_trd, 'Trading',   CURRENT_DATE - 1, 'London session patience paying off','Skipped two marginal setups before 8:30 AM and waited for clean structure break + retest. Risk stayed strictly at 0.75R.', 'Trade review'),
    (u_samuel, a_per, 'Personal',  CURRENT_DATE - 2, 'What I learned this week',         'Consistency is not about doing everything every day. It is about protecting your first 90-minute focus block for what moves the needle.', 'Weekly reflection');

  INSERT INTO public.weekly_reviews (user_id, week_start, wins, lessons, next_focus, energy_rating, completed_at) VALUES
    (u_samuel, date_trunc('week', CURRENT_DATE)::date, 'Finished Set Theory lectures and maintained 8-day reading streak.', 'Protecting the 8:00 AM block determines how calm the rest of the day feels.', 'CS 204 Graph Traversal + 20 chart markups.', 4, now())
  ON CONFLICT (user_id, week_start) DO NOTHING;

  INSERT INTO public.notifications (user_id, title, detail, read, target_page) VALUES
    (u_samuel, 'MAT 111 Midterm in 14 days',           'Set theory & relations revision block is scheduled for today.', false, 'Study'),
    (u_samuel, '20 chart studies task due at 10:00 AM','Linked to Build trading consistency goal.',                     false, 'My day'),
    (u_samuel, '8-day streak maintained',              'Morning reading habit hit 8 consecutive days.',                 true,  'Habits');

  -- 9. Template Marketplace (public templates)
  INSERT INTO public.templates (owner_id, niche, slug, title, description, author_display, highlights, payload, is_public, is_featured, uses_count, rating) VALUES
    (
      NULL,
      'Education',
      'complete-study-workspace',
      'Complete Study Workspace',
      'Full student operating system with courses, subjects, PDF AI summarization, weekly timetable, study plans, assignments, exams, and hours dashboard.',
      'Daywell Academic',
      '["Pre-loaded courses, subjects & exam schedule", "PDF material library + optional AI summarizer", "Weekly timetable & daily/weekly study plans", "Study hours tracker & progress analytics"]'::jsonb,
      '{"install_study_workspace": true, "weekly_hour_target": 18}'::jsonb,
      true,
      true,
      4800,
      4.90
    ),
    (
      NULL,
      'Trading',
      'consistent-trader-blueprint',
      'Consistent Trader Blueprint',
      'A repeatable daily system for pre-market preparation, backtesting chart studies, risk limits, and post-session trade reviews.',
      'Market Journal',
      '["Daily pre-market & risk checklist habits", "20-setup weekly chart study targets", "Structured trade journal prompts"]'::jsonb,
      '{"goal_title": "Consistent Trader Playbook", "habit": "Review trading journal"}'::jsonb,
      true,
      false,
      840,
      4.80
    ),
    (
      NULL,
      'Fitness',
      'beginner-strength-programme',
      'Strength & Conditioning Split',
      'A balanced 8-week routine pairing 4 weekly resistance sessions with daily hydration, step targets, and recovery tracking.',
      'Move Better',
      '["4-day workout schedule & milestones", "Hydration & daily movement habit stack", "Weekly recovery & consistency tracking"]'::jsonb,
      '{"goal_title": "8-Week Strength & Conditioning", "habit": "Drink 2L of water"}'::jsonb,
      true,
      false,
      2400,
      4.90
    ),
    (
      NULL,
      'Business',
      'small-business-growth-plan',
      'Founder Weekly Execution',
      'Turn product priorities and customer outreach into concrete weekly sprints without drowning in busywork.',
      'Build Studio',
      '["Weekly ship & outreach milestones", "Deep work blocks for product focus", "Customer feedback journal prompts"]'::jsonb,
      '{"goal_title": "Founder Weekly Growth Sprint"}'::jsonb,
      true,
      false,
      620,
      4.70
    )
  ON CONFLICT (slug) DO NOTHING;

END
$$;

COMMIT;
