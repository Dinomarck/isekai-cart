-- Phase 4: Mission System Rewards

-- Secure Reward Logic (RPC Function)
create or replace function public.complete_mission(gold_reward int, exp_reward int)
returns json
language plpgsql
security definer
as $$
declare
  user_gold int;
  user_exp int;
  user_level int;
  new_gold int;
  new_exp int;
  new_level int;
  current_user_id uuid;
begin
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Get current stats
  select gold, exp, level into user_gold, user_exp, user_level from public.profiles where id = current_user_id;
  
  -- Calculate new stats
  new_gold := user_gold + gold_reward;
  new_exp := user_exp + exp_reward;
  
  -- Simple Level Up Logic: 100 EXP = 1 Level increase from base
  -- A better formula could be used, but this works for now. 
  -- Example: Level = 1 + (TotalEXP / 100)
  new_level := 1 + (new_exp / 100);
  
  -- Update Profile
  update public.profiles 
  set gold = new_gold,
      exp = new_exp,
      level = new_level
  where id = current_user_id;
  
  return json_build_object(
    'success', true, 
    'new_gold', new_gold, 
    'new_exp', new_exp,
    'new_level', new_level
  );
end;
$$;
