-- Migration 004: Admin Auth and Roles Setup

-- 1. Create admin_users table
create table if not exists public.admin_users (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade,
    email text not null unique,
    role text default 'admin',
    is_active boolean default true,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.admin_users enable row level security;

-- 3. Only allow service_role to insert/update/delete.
-- (By not defining any insert/update/delete policies, Supabase default denies them to public users, whilst service_role has automatic bypassrls permissions).

-- 4. Enable select policy for users to see their own admin status (optional but good practice)
create policy "Allow users to view their own admin status" on public.admin_users
    for select using (auth.uid() = user_id);
