-- UUA Okuw we Dron Tehnologiýa Platformasy — Supabase PostgreSQL Schema

create extension if not exists "uuid-ossp";

-- 1. Military & Public UAV Profiles
create table if not exists public.uav_profiles (
  id text primary key,
  name text not null,
  country text not null,
  manufacturer text not null,
  category text not null,
  silhouette text not null default 'male',
  image_url text,
  first_flight text not null,
  wingspan text not null,
  endurance text not null,
  ceiling text not null,
  summary text not null,
  development_history text not null,
  documented_purpose text not null,
  technology_description text not null,
  operators jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. UAV Academy Courses
create table if not exists public.courses (
  id text primary key,
  slug text unique not null,
  title text not null,
  category text not null,
  level text not null,
  duration_hours numeric(4,1) not null default 1.5,
  image_url text,
  diagram_type text not null default 'uav-anatomy',
  description text not null,
  linked_mission_id text,
  lessons jsonb not null default '[]'::jsonb,
  quiz jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Training Simulator Missions
create table if not exists public.missions (
  id text primary key,
  title text not null,
  category text not null,
  difficulty text not null,
  description text not null,
  objective_summary text not null,
  environment text not null,
  weather text not null,
  wind_speed numeric(4,1) not null default 0,
  assist_mode text not null default 'training',
  waypoints jsonb not null default '[]'::jsonb,
  require_landing_at_end boolean default false,
  created_at timestamptz not null default now()
);

-- 4. User Learning & Simulation Progress
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_lessons jsonb not null default '{}'::jsonb,
  quiz_scores jsonb not null default '{}'::jsonb,
  completed_missions jsonb not null default '[]'::jsonb,
  total_flight_time_sec integer not null default 0,
  total_flights integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 5. Flight Simulation Logs
create table if not exists public.flight_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  mission_id text,
  environment text not null,
  duration_sec integer not null,
  max_altitude_m numeric(6,2) not null,
  max_speed_ms numeric(6,2) not null,
  distance_m numeric(8,2) not null,
  completed boolean not null default false,
  crashed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.uav_profiles enable row level security;
alter table public.courses enable row level security;
alter table public.missions enable row level security;
alter table public.user_progress enable row level security;
alter table public.flight_logs enable row level security;

create policy "Public read UAV profiles" on public.uav_profiles for select using (true);
create policy "Public read courses" on public.courses for select using (true);
create policy "Public read missions" on public.missions for select using (true);

create policy "Users manage own progress" on public.user_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own flight logs" on public.flight_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
