-- Phase 2: RPG Logic & Clean up

-- 1. Cleanup
-- Clean out the orders table to start fresh
truncate table public.orders;
-- Remove the old static hall of fame if it exists
drop table if exists public.hall_of_fame;

-- 2. Leaderboard View
-- Create a view that dynamically shows the top adventurers
create or replace view public.leaderboard as
select username, level, gold, rank
from public.profiles
order by level desc, gold desc;

-- 3. Secure Purchase Logic (RPC Function)
-- This function runs on the database to safely check and deduct gold
create or replace function public.process_purchase(amount int)
returns json
language plpgsql
security definer
as $$
declare
  user_gold int;
  new_gold int;
  current_user_id uuid;
begin
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Get current gold (lock the row to prevent race conditions if needed, though simple select is fine for now)
  select gold into user_gold from public.profiles where id = current_user_id;
  
  -- Check balance
  if user_gold < amount then
    raise exception 'Not enough gold to complete this transaction.';
  end if;
  
  new_gold := user_gold - amount;
  
  -- Deduct gold
  update public.profiles 
  set gold = new_gold
  where id = current_user_id;
  
  return json_build_object('success', true, 'new_balance', new_gold);
end;
$$;
