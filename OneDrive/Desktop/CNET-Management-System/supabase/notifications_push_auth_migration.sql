-- Secure account links, persistent notifications, and Web Push delivery tracking.
-- Apply once in the Supabase SQL Editor before deploying the matching application.
-- If no existing Auth account is matched for the first Admin, create that user
-- in Supabase Authentication first, then link it with:
-- update public.employees e set auth_user_id = u.id, email = u.email
-- from auth.users u where e.full_name = 'Sarah'
-- and lower(u.email) = lower('<ADMIN_EMAIL>');

alter table public.employees
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null,
  add column if not exists email text,
  add column if not exists is_active boolean not null default true;
update public.employees set is_active = true where is_active is null;
alter table public.employees alter column is_active set default true;
alter table public.employees alter column is_active set not null;

create unique index if not exists employees_auth_user_id_unique
  on public.employees (auth_user_id)
  where auth_user_id is not null;

create unique index if not exists employees_email_unique
  on public.employees (lower(email))
  where email is not null;

alter table public.employees enable row level security;
alter table public.open_raise_jobs enable row level security;

-- Link pre-existing Supabase Auth users using the name metadata captured by
-- the previous account-creation screen, or an already-known employee email.
with matched_users as (
  select e.id as employee_id, min(u.id::text)::uuid as auth_user_id,
         min(u.email) as auth_email
  from public.employees e
  join auth.users u
    on lower(u.email) = lower(e.email)
    or lower(u.raw_user_meta_data ->> 'full_name') = lower(e.full_name)
  where e.auth_user_id is null
  group by e.id
  having count(distinct u.id) = 1
)
update public.employees e
set auth_user_id = m.auth_user_id,
    email = coalesce(e.email, m.auth_email)
from matched_users m
where e.id = m.employee_id;

create or replace function public.current_employee_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select e.role
  from public.employees e
  where e.auth_user_id = auth.uid()
    and e.is_active = true
  limit 1
$$;

revoke all on function public.current_employee_role() from public;
grant execute on function public.current_employee_role() to authenticated;

-- Remove the existing public-all policies found on these two core tables.
drop policy if exists "Allow all operations on employees" on public.employees;
drop policy if exists "Allow all operations on open_raise_jobs" on public.open_raise_jobs;
drop policy if exists "Authenticated employees can read employee directory" on public.employees;
drop policy if exists "Management can create employees" on public.employees;
drop policy if exists "Management can update employees" on public.employees;
drop policy if exists "Management can delete employees" on public.employees;
drop policy if exists "Authenticated employees can read Open Raise jobs" on public.open_raise_jobs;
drop policy if exists "Management can publish Open Raise jobs" on public.open_raise_jobs;
drop policy if exists "Employees can update Open Raise claims" on public.open_raise_jobs;
drop policy if exists "Management can delete Open Raise jobs" on public.open_raise_jobs;

create policy "Authenticated employees can read employee directory"
  on public.employees for select to authenticated
  using (public.current_employee_role() is not null);
create policy "Management can create employees"
  on public.employees for insert to authenticated
  with check (public.current_employee_role() in ('ADMIN', 'OWNER'));
create policy "Management can update employees"
  on public.employees for update to authenticated
  using (public.current_employee_role() in ('ADMIN', 'OWNER'))
  with check (public.current_employee_role() in ('ADMIN', 'OWNER'));
create policy "Management can delete employees"
  on public.employees for delete to authenticated
  using (public.current_employee_role() in ('ADMIN', 'OWNER'));

create policy "Authenticated employees can read Open Raise jobs"
  on public.open_raise_jobs for select to authenticated
  using (public.current_employee_role() is not null);
create policy "Management can publish Open Raise jobs"
  on public.open_raise_jobs for insert to authenticated
  with check (public.current_employee_role() in ('ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF'));
create policy "Employees can update Open Raise claims"
  on public.open_raise_jobs for update to authenticated
  using (public.current_employee_role() in ('ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF', 'TECHNICIAN'))
  with check (public.current_employee_role() in ('ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF', 'TECHNICIAN'));
create policy "Management can delete Open Raise jobs"
  on public.open_raise_jobs for delete to authenticated
  using (public.current_employee_role() in ('ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF'));

create table if not exists public.app_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  title text not null,
  message text not null,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (recipient_user_id, event_key)
);

create index if not exists app_notifications_recipient_created_idx
  on public.app_notifications (recipient_user_id, created_at desc);

alter table public.app_notifications enable row level security;

drop policy if exists "Users read own notifications" on public.app_notifications;
create policy "Users read own notifications"
  on public.app_notifications for select to authenticated
  using (recipient_user_id = auth.uid());

drop policy if exists "Users update own notifications" on public.app_notifications;
create policy "Users update own notifications"
  on public.app_notifications for update to authenticated
  using (recipient_user_id = auth.uid())
  with check (recipient_user_id = auth.uid());

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  enabled boolean not null default true,
  sound_enabled boolean not null default true,
  vibration_enabled boolean not null default true,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

create index if not exists push_subscriptions_user_enabled_idx
  on public.push_subscriptions (user_id, enabled);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Users manage own push devices" on public.push_subscriptions;
create policy "Users manage own push devices"
  on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create table if not exists public.push_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid references public.app_notifications(id) on delete set null,
  subscription_id uuid references public.push_subscriptions(id) on delete set null,
  event_key text not null,
  status text not null check (status in ('accepted', 'failed', 'expired')),
  http_status integer,
  error_message text,
  attempted_at timestamptz not null default now()
);

create index if not exists push_delivery_logs_attempted_idx
  on public.push_delivery_logs (attempted_at desc);

alter table public.push_delivery_logs enable row level security;

-- No client-facing policies are granted for delivery logs. Server code uses
-- the Supabase service-role key and verifies the caller before reading them.

create or replace function public.create_open_raise_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'AVAILABLE' then
    insert into public.app_notifications (
      recipient_user_id, event_key, title, message, data
    )
    select e.auth_user_id,
           'open-raise:' || new.id::text,
           'NEW REPAIR JOB AVAILABLE!',
           'A new repair job has been posted. Job Reference: ' || new.job_reference,
           jsonb_build_object(
             'jobId', new.id::text,
             'jobReference', new.job_reference,
             'clientName', new.client_name,
             'location', coalesce(new.address, 'Location not provided'),
             'priority', coalesce(new.priority, 'NORMAL'),
             'url', '/?openRaiseJob=' || new.id::text
           )
    from public.employees e
    where e.role = 'TECHNICIAN'
      and e.is_active = true
      and e.auth_user_id is not null
    on conflict (recipient_user_id, event_key) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists open_raise_notify_technicians on public.open_raise_jobs;
create trigger open_raise_notify_technicians
  after insert on public.open_raise_jobs
  for each row execute function public.create_open_raise_notifications();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'app_notifications'
     ) then
    alter publication supabase_realtime add table public.app_notifications;
  end if;
end;
$$;
