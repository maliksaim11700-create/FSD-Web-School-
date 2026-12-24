-- =========================================================================
-- FSD WEB SCHOOL — SUPABASE REALTIME & ADMIN NOTIFICATION TRIGGERS SQL
-- =========================================================================
-- Run this script in your Supabase SQL Editor to enable real-time messaging,
-- automated admin notifications, and trigger functions.

-- 1. Ensure required tables exist
create table if not exists public.admin_notifications (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid,
  title text not null,
  message text not null,
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  sender text not null,
  sender_role text check (sender_role in ('teacher', 'principal', 'parent', 'student')) not null,
  receiver text not null,
  receiver_role text check (receiver_role in ('teacher', 'principal', 'parent', 'student')) not null,
  thread_id text not null,
  message text not null,
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security
alter table public.admin_notifications enable row level security;
alter table public.messages enable row level security;

-- 3. RLS Policies
create policy "Allow all on admin_notifications" on public.admin_notifications for all using (true) with check (true);
create policy "Allow all on messages" on public.messages for all using (true) with check (true);

-- =========================================================================
-- 4. AUTOMATED ADMIN NOTIFICATION TRIGGERS
-- =========================================================================

-- Trigger Function: Notify Admin when a Teacher applies
create or replace function public.handle_new_teacher_application()
returns trigger as $$
begin
  insert into public.admin_notifications (application_id, title, message, read, created_at)
  values (
    new.id,
    'New Teacher Application: ' || new.name,
    new.name || ' (' || new.email || ') applied for "' || new.applying_for || '" · Degree: ' || new.degree || '. Open the Admin Approval Panel to Agree or Reject.',
    false,
    now()
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_teacher_application_created on public.teacher_applications;
create trigger on_teacher_application_created
  after insert on public.teacher_applications
  for each row execute function public.handle_new_teacher_application();


-- Trigger Function: Notify Admin when a Student or Parent messages a Teacher or Principal
create or replace function public.handle_student_or_parent_message()
returns trigger as $$
begin
  if new.sender_role in ('student', 'parent') then
    insert into public.admin_notifications (title, message, read, created_at)
    values (
      'New Student/Parent Message to ' || new.receiver,
      new.sender || ' (' || new.sender_role || ') sent a message to ' || new.receiver || ': "' || left(new.message, 120) || '..."',
      false,
      now()
    );
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_message_sent on public.messages;
create trigger on_message_sent
  after insert on public.messages
  for each row execute function public.handle_student_or_parent_message();


-- =========================================================================
-- 5. ENABLE SUPABASE REALTIME PUBLICATION
-- =========================================================================
-- This allows your website to receive instant real-time updates when messages,
-- notices, applications, or admin notifications change.

begin;
  -- Drop tables from publication if already added to avoid errors
  alter publication supabase_realtime drop table if exists public.messages;
  alter publication supabase_realtime drop table if exists public.admin_notifications;
  alter publication supabase_realtime drop table if exists public.teacher_applications;
  alter publication supabase_realtime drop table if exists public.student_leaves;
  alter publication supabase_realtime drop table if exists public.published_results;
exception
  when undefined_object then null;
end;

-- Add tables to Supabase Realtime publication
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.admin_notifications;
alter publication supabase_realtime add table public.teacher_applications;
alter publication supabase_realtime add table public.student_leaves;
alter publication supabase_realtime add table public.published_results;
