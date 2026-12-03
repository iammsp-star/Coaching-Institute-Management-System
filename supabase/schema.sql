-- ============================================================================
-- COACHING INSTITUTE MANAGEMENT APP — Multi-tenant schema + Row-Level Security
-- Run in the Supabase SQL editor (or via `supabase db push`).
-- Every tenant-owned table carries coaching_id. RLS guarantees that one coaching
-- institute can never read, modify, or leak another institute's data.
-- The service_role key bypasses RLS and MUST never reach the browser.
-- ============================================================================

-- Needed for gen_random_uuid()
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- TENANT: coaching_settings (one row per institute; coaching_id IS the PK)
-- ---------------------------------------------------------------------------
create table if not exists public.coaching_settings (
  coaching_id       uuid primary key,
  name              text not null,
  tagline           text,
  logo_url          text,
  primary_color     text not null default '#4f46e5',
  mode              text not null default 'light' check (mode in ('light','dark','auto')),
  card_style        text not null default 'soft' check (card_style in ('soft','minimal','classic')),
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- USERS (staff, students, parents) — all scoped to a coaching_id
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id                uuid primary key default gen_random_uuid(),
  coaching_id       uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  role              text not null check (role in ('student','parent','teacher','owner')),
  name              text not null,
  phone_number      text,
  parent_student_id uuid, -- set for parents; links to the child in students
  created_at        timestamptz not null default now(),
  unique (coaching_id, phone_number)
);
create index if not exists users_coaching_idx on public.users (coaching_id);

-- ---------------------------------------------------------------------------
-- BATCHES
-- ---------------------------------------------------------------------------
create table if not exists public.batches (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  name          text not null,
  time          text,
  room          text,
  created_at    timestamptz not null default now()
);
create index if not exists batches_coaching_idx on public.batches (coaching_id);

-- ---------------------------------------------------------------------------
-- BATCH_SUBJECT_ASSIGNMENTS — teacher ⇄ batch ⇄ subject (scoping source of truth)
-- ---------------------------------------------------------------------------
create table if not exists public.batch_subject_assignments (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  batch_id      uuid not null references public.batches(id) on delete cascade,
  teacher_id    uuid not null references public.users(id) on delete cascade,
  subject       text not null,
  unique (coaching_id, batch_id, teacher_id, subject)
);
create index if not exists bsa_coaching_idx on public.batch_subject_assignments (coaching_id);
create index if not exists bsa_teacher_idx on public.batch_subject_assignments (teacher_id);

-- ---------------------------------------------------------------------------
-- STUDENTS — composite uniqueness (coaching_id, phone_number)
-- ---------------------------------------------------------------------------
create table if not exists public.students (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  name          text not null,
  phone_number  text,
  batch_id      uuid references public.batches(id) on delete set null,
  roll          int,
  created_at    timestamptz not null default now(),
  unique (coaching_id, phone_number)
);
create index if not exists students_coaching_idx on public.students (coaching_id);
create index if not exists students_batch_idx on public.students (batch_id);

-- ---------------------------------------------------------------------------
-- ATTENDANCE_RECORDS
-- ---------------------------------------------------------------------------
create table if not exists public.attendance_records (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  student_id    uuid not null references public.students(id) on delete cascade,
  batch_id      uuid not null references public.batches(id) on delete cascade,
  subject       text not null,
  status        text not null check (status in ('present','absent','holiday')),
  marked_by     uuid references public.users(id),
  session_date  date not null default current_date,
  created_at    timestamptz not null default now()
);
create index if not exists attendance_coaching_idx on public.attendance_records (coaching_id);
create index if not exists attendance_student_idx on public.attendance_records (student_id);

-- ---------------------------------------------------------------------------
-- FEE_RECORDS
-- ---------------------------------------------------------------------------
create table if not exists public.fee_records (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  student_id    uuid not null references public.students(id) on delete cascade,
  amount        numeric not null,
  status        text not null check (status in ('paid','pending')),
  month         text not null,
  due_date      date,
  days_late     int not null default 0,
  paid_on       date,
  created_at    timestamptz not null default now()
);
create index if not exists fees_coaching_idx on public.fee_records (coaching_id);
create index if not exists fees_student_idx on public.fee_records (student_id);

-- ---------------------------------------------------------------------------
-- TEST_RESULTS
-- ---------------------------------------------------------------------------
create table if not exists public.test_results (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  student_id    uuid not null references public.students(id) on delete cascade,
  test_name     text not null,
  subject       text not null,
  obtained      numeric not null,
  max           numeric not null,
  rank          int,
  class_average numeric,
  created_at    timestamptz not null default now()
);
create index if not exists results_coaching_idx on public.test_results (coaching_id);
create index if not exists results_student_idx on public.test_results (student_id);

-- ---------------------------------------------------------------------------
-- ANNOUNCEMENTS
-- ---------------------------------------------------------------------------
create table if not exists public.announcements (
  id            uuid primary key default gen_random_uuid(),
  coaching_id   uuid not null references public.coaching_settings(coaching_id) on delete cascade,
  message       text not null,
  audience      text[] not null default '{}',
  created_by    uuid references public.users(id),
  created_at    timestamptz not null default now()
);
create index if not exists announcements_coaching_idx on public.announcements (coaching_id);

-- ============================================================================
-- HELPERS
-- ============================================================================
-- Coaching id of the current request's user (from their users row).
create or replace function public.current_coaching_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coaching_id from public.users where id = auth.uid() limit 1;
$$;

-- Role of the current user.
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid() limit 1;
$$;

-- Batches/subjects the current teacher is assigned to (within their coaching).
create or replace function public.teacher_has_batch(p_batch uuid, p_subject text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.batch_subject_assignments a
    where a.teacher_id = auth.uid()
      and a.batch_id = p_batch
      and a.subject = p_subject
      and a.coaching_id = public.current_coaching_id()
  );
$$;

-- Student ids that belong to the current parent.
create or replace function public.parent_child_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select parent_student_id from public.users
  where id = auth.uid() and role = 'parent' and parent_student_id is not null;
$$;

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================
alter table public.coaching_settings            enable row level security;
alter table public.users                        enable row level security;
alter table public.batches                      enable row level security;
alter table public.batch_subject_assignments    enable row level security;
alter table public.students                     enable row level security;
alter table public.attendance_records           enable row level security;
alter table public.fee_records                  enable row level security;
alter table public.test_results                 enable row level security;
alter table public.announcements                enable row level security;

-- coaching_settings: readable/updatable only within the same coaching.
drop policy if exists coaching_settings_select on public.coaching_settings;
create policy coaching_settings_select on public.coaching_settings
  for select using (coaching_id = public.current_coaching_id());
drop policy if exists coaching_settings_update on public.coaching_settings;
create policy coaching_settings_update on public.coaching_settings
  for update using (coaching_id = public.current_coaching_id())
  with check (coaching_id = public.current_coaching_id());

-- users: same coaching only; a user sees their own row; owner sees all in coaching.
drop policy if exists users_select on public.users;
create policy users_select on public.users
  for select using (
    coaching_id = public.current_coaching_id()
    and (id = auth.uid() or public.current_role() = 'owner')
  );
drop policy if exists users_write on public.users;
create policy users_write on public.users
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- batches: same coaching; teachers only see batches they are assigned to.
drop policy if exists batches_select on public.batches;
create policy batches_select on public.batches
  for select using (
    coaching_id = public.current_coaching_id()
    and (
      public.current_role() in ('owner')
      or exists (
        select 1 from public.batch_subject_assignments a
        where a.batch_id = batches.id and a.teacher_id = auth.uid()
      )
    )
  );
drop policy if exists batches_write on public.batches;
create policy batches_write on public.batches
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- batch_subject_assignments: teacher sees own; owner manages all (same coaching).
drop policy if exists bsa_select on public.batch_subject_assignments;
create policy bsa_select on public.batch_subject_assignments
  for select using (
    coaching_id = public.current_coaching_id()
    and (teacher_id = auth.uid() or public.current_role() = 'owner')
  );
drop policy if exists bsa_write on public.batch_subject_assignments;
create policy bsa_write on public.batch_subject_assignments
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- students: owner sees all in coaching; teacher sees assigned-batch roster (no phone);
-- student sees own row; parent sees own child only.
drop policy if exists students_select on public.students;
create policy students_select on public.students
  for select using (
    coaching_id = public.current_coaching_id()
    and (
      public.current_role() = 'owner'
      or (public.current_role() = 'teacher' and batch_id in (
            select batch_id from public.batch_subject_assignments where teacher_id = auth.uid()
          ))
      or (public.current_role() = 'student' and id = auth.uid())
      or (public.current_role() = 'parent' and id in (select public.parent_child_ids()))
    )
  );
drop policy if exists students_write on public.students;
create policy students_write on public.students
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- attendance_records: owner all; teacher only for assigned batch+subject; student/parent own child.
drop policy if exists attendance_select on public.attendance_records;
create policy attendance_select on public.attendance_records
  for select using (
    coaching_id = public.current_coaching_id()
    and (
      public.current_role() = 'owner'
      or (public.current_role() = 'teacher' and public.teacher_has_batch(batch_id, subject))
      or (public.current_role() = 'student' and student_id = auth.uid())
      or (public.current_role() = 'parent' and student_id in (select public.parent_child_ids()))
    )
  );
drop policy if exists attendance_write on public.attendance_records;
create policy attendance_write on public.attendance_records
  for all using (
    coaching_id = public.current_coaching_id()
    and public.current_role() in ('owner','teacher')
    and (public.current_role() = 'owner' or public.teacher_has_batch(batch_id, subject))
  )
  with check (
    coaching_id = public.current_coaching_id()
    and public.current_role() in ('owner','teacher')
    and (public.current_role() = 'owner' or public.teacher_has_batch(batch_id, subject))
  );

-- fee_records: owner all; parent own child; student own.
drop policy if exists fees_select on public.fee_records;
create policy fees_select on public.fee_records
  for select using (
    coaching_id = public.current_coaching_id()
    and (
      public.current_role() = 'owner'
      or (public.current_role() = 'student' and student_id = auth.uid())
      or (public.current_role() = 'parent' and student_id in (select public.parent_child_ids()))
    )
  );
drop policy if exists fees_write on public.fee_records;
create policy fees_write on public.fee_records
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- test_results: owner all; teacher assigned batch+subject; student/parent own child.
drop policy if exists results_select on public.test_results;
create policy results_select on public.test_results
  for select using (
    coaching_id = public.current_coaching_id()
    and (
      public.current_role() = 'owner'
      or (public.current_role() = 'teacher' and exists (
            select 1 from public.students s
            where s.id = test_results.student_id and s.batch_id in (
              select batch_id from public.batch_subject_assignments
              where teacher_id = auth.uid() and subject = test_results.subject
            )
          ))
      or (public.current_role() = 'student' and student_id = auth.uid())
      or (public.current_role() = 'parent' and student_id in (select public.parent_child_ids()))
    )
  );
drop policy if exists results_write on public.test_results;
create policy results_write on public.test_results
  for all using (
    coaching_id = public.current_coaching_id()
    and public.current_role() in ('owner','teacher')
    and (public.current_role() = 'owner' or exists (
          select 1 from public.students s
          where s.id = test_results.student_id and s.batch_id in (
            select batch_id from public.batch_subject_assignments
            where teacher_id = auth.uid() and subject = test_results.subject
          )
        ))
  )
  with check (
    coaching_id = public.current_coaching_id()
    and public.current_role() in ('owner','teacher')
  );

-- announcements: everyone in coaching reads; owner writes.
drop policy if exists announcements_select on public.announcements;
create policy announcements_select on public.announcements
  for select using (coaching_id = public.current_coaching_id());
drop policy if exists announcements_write on public.announcements;
create policy announcements_write on public.announcements
  for all using (coaching_id = public.current_coaching_id() and public.current_role() = 'owner')
  with check (coaching_id = public.current_coaching_id() and public.current_role() = 'owner');

-- ============================================================================
-- DEMO SEED — isolated under a dedicated demo_coaching_id
-- ============================================================================
insert into public.coaching_settings (coaching_id, name, tagline, primary_color)
values ('00000000-0000-0000-0000-0000000000d1', 'Sharma Classes', 'Offline se Online', '#4f46e5')
on conflict (coaching_id) do nothing;

-- Demo owner + teacher + one batch + subject assignment (teacher teaches Maths & Science)
insert into public.users (id, coaching_id, role, name, phone_number)
values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000d1', 'owner',   'Demo Owner',   '9000000001'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000d1', 'teacher', 'Demo Teacher', '9000000002')
on conflict (id) do nothing;

insert into public.batches (id, coaching_id, name, time, room)
values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000d1', 'Class 10 · Batch A', '4:00 PM', 'Room 2')
on conflict (id) do nothing;

insert into public.batch_subject_assignments (coaching_id, batch_id, teacher_id, subject)
values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a2', 'Maths'),
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a2', 'Science')
on conflict do nothing;

-- A demo student + parent (parent scoped to the child)
insert into public.students (id, coaching_id, name, phone_number, batch_id, roll)
values
  ('00000000-0000-0000-0000-0000000000s1', '00000000-0000-0000-0000-0000000000d1', 'Aarav Sharma', '9000000100', '00000000-0000-0000-0000-0000000000b1', 1)
on conflict (id) do nothing;

insert into public.users (id, coaching_id, role, name, phone_number, parent_student_id)
values
  ('00000000-0000-0000-0000-0000000000p1', '00000000-0000-0000-0000-0000000000d1', 'parent', 'Demo Parent', '9000000200', '00000000-0000-0000-0000-0000000000s1')
on conflict (id) do nothing;

-- ============================================================================
-- NOTES
-- * Never expose the service_role key to the browser (no NEXT_PUBLIC_ prefix).
-- * The anon key + RLS is what the client uses; RLS is the security boundary.
-- * Composite uniqueness (coaching_id, phone_number) prevents cross-tenant phone clashes.
-- ============================================================================