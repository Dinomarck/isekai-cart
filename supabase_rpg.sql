-- Create a table for public profiles
create table public.profiles (
  id uuid references auth.users not null primary key,
  username text unique,
  email text,
  level int default 1,
  exp int default 0,
  gold int default 500,
  hp_max int default 100,
  hp_current int default 100,
  atk int default 10,
  def int default 5,
  vel int default 5,
  rank text default 'Novice',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
-- See https://supabase.com/docs/guides/auth/row-level-security for more details.
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can insert their own profile." on public.profiles
  for insert with check ((select auth.uid()) = id);

create policy "Users can update own profile." on public.profiles
  for update using ((select auth.uid()) = id);

-- This trigger automatically creates a profile entry when a new user signs up via Supabase Auth.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, email, gold, level, exp, hp_max, hp_current, atk, def, vel, rank)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    new.email,
    500, -- Initial Gold
    1,   -- Initial Level
    0,   -- Initial EXP
    100, -- HP Max
    100, -- HP Current
    10,  -- ATK
    5,   -- DEF
    5,   -- VEL
    'Novice' -- Rank
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
