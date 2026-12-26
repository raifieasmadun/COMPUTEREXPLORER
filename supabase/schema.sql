-- COMPUTER EXPLORER LMS 2.0
-- Jalankan di Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  student_id text,
  class_name text,
  avatar_url text,
  role text not null default 'student' check (role in ('student','lecturer')),
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  content_url text,
  video_url text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.module_completions (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(module_id, student_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  attachment_url text,
  release_at timestamptz,
  due_at timestamptz,
  allow_late boolean not null default false,
  max_marks numeric(7,2) not null default 100,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  file_url text not null,
  submitted_at timestamptz not null default now(),
  marks numeric(7,2),
  feedback text,
  graded_by uuid references public.profiles(id),
  graded_at timestamptz,
  unique(assignment_id, student_id)
);

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, role)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name','Pengguna'), 'student')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.module_completions enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;

create policy "profile read self or lecturer" on public.profiles for select to authenticated
using (id = auth.uid() or public.current_user_role() = 'lecturer');
create policy "profile update self" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "modules read published or lecturer" on public.modules for select to authenticated
using (is_published = true or public.current_user_role() = 'lecturer');
create policy "lecturer manage modules" on public.modules for all to authenticated
using (public.current_user_role() = 'lecturer') with check (public.current_user_role() = 'lecturer');

create policy "student own completions read" on public.module_completions for select to authenticated
using (student_id = auth.uid() or public.current_user_role() = 'lecturer');
create policy "student mark own completion" on public.module_completions for insert to authenticated
with check (student_id = auth.uid() and public.current_user_role() = 'student');
create policy "student remove own completion" on public.module_completions for delete to authenticated
using (student_id = auth.uid() and public.current_user_role() = 'student');

create policy "assignments read published or lecturer" on public.assignments for select to authenticated
using (is_published = true or public.current_user_role() = 'lecturer');
create policy "lecturer manage assignments" on public.assignments for all to authenticated
using (public.current_user_role() = 'lecturer') with check (public.current_user_role() = 'lecturer');

create policy "submission student own or lecturer" on public.submissions for select to authenticated
using (student_id = auth.uid() or public.current_user_role() = 'lecturer');
create policy "student submit own" on public.submissions for insert to authenticated
with check (student_id = auth.uid() and public.current_user_role() = 'student');
create policy "student update own ungraded" on public.submissions for update to authenticated
using (student_id = auth.uid() and marks is null)
with check (student_id = auth.uid());
create policy "lecturer grade submissions" on public.submissions for update to authenticated
using (public.current_user_role() = 'lecturer')
with check (public.current_user_role() = 'lecturer');

-- Bucket fail (buat melalui Storage atau SQL Dashboard). Polisi contoh:
insert into storage.buckets (id, name, public) values ('lms-files','lms-files',false)
on conflict (id) do nothing;
create policy "authenticated read lms files" on storage.objects for select to authenticated
using (bucket_id = 'lms-files' and (public.current_user_role() = 'lecturer' or (storage.foldername(name))[1] = auth.uid()::text));
create policy "authenticated upload own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'lms-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lecturer update lms files" on storage.objects for update to authenticated
using (bucket_id = 'lms-files' and public.current_user_role() = 'lecturer')
with check (bucket_id = 'lms-files' and public.current_user_role() = 'lecturer');

-- PENTING: selepas akaun pensyarah didaftarkan, tukar role melalui SQL Editor
-- menggunakan akaun pentadbir yang dipercayai:
-- update public.profiles set role='lecturer' where id='UUID_AKAUN_PENSYARAH';
