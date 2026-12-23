-- Add the repair fields used by the application without replacing existing job rows.
alter table public.repair_jobs add column if not exists client_name text;
alter table public.repair_jobs add column if not exists client_phone text default '+639123456789';
alter table public.repair_jobs add column if not exists address text;
alter table public.repair_jobs add column if not exists problem_details text;
alter table public.repair_jobs add column if not exists priority text default 'NORMAL';
alter table public.repair_jobs add column if not exists status text default 'PENDING_ACCEPTANCE';
alter table public.repair_jobs add column if not exists assigned_technician text;
alter table public.repair_jobs add column if not exists time_in text;
alter table public.repair_jobs add column if not exists time_in_date_obj text;
alter table public.repair_jobs add column if not exists time_out text;
alter table public.repair_jobs add column if not exists time_out_date_obj timestamp with time zone;
alter table public.repair_jobs add column if not exists repair_notes text;
alter table public.repair_jobs add column if not exists job_earnings numeric default 0;
alter table public.repair_jobs add column if not exists duration_minutes integer default 0;
alter table public.repair_jobs add column if not exists hourly_rate numeric default 0;
alter table public.repair_jobs add column if not exists completed_at timestamp with time zone;
alter table public.repair_jobs add column if not exists is_open_raise boolean default false;
