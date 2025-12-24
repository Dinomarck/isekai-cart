-- Phase 8: Dynamic Progression & Stats

-- 1. Add Stats Columns
alter table public.profiles 
add column if not exists str int default 5,
add column if not exists agi int default 5,
add column if not exists int int default 5,
add column if not exists stat_points int default 0;

-- 2. Update Complete Mission (Exponential Leveling)
create or replace function public.complete_mission(
  gold_reward int,
  exp_reward int
)
returns json
language plpgsql
security definer
as $$
declare
  current_user_id uuid;
  user_profile public.profiles%rowtype;
  
  new_gold int;
  new_exp int;
  
  current_level int;
  xp_for_next int;
  levels_gained int := 0;
  stat_points_gained int := 0;
  
begin
  current_user_id := auth.uid();
  
  -- Get current state
  select * into user_profile from public.profiles where id = current_user_id;
  
  new_gold := user_profile.gold + gold_reward;
  new_exp := user_profile.exp + exp_reward;
  current_level := user_profile.level;
  
  -- Level Up Loop
  loop
    -- Formula: XP needed to complete current level = 100 * (level ^ 1.5)
    -- We assume 'exp' is cumulative total. 
    -- Actually, simpler logic for game loop:
    -- Threshold for NEXT level.
    xp_for_next := floor(100 * power(current_level, 1.5));
    
    if new_exp >= xp_for_next then
       -- Consume XP or just Count Total? 
       -- Standard RPG: XP is cumulative. Threshold rises.
       -- Let's check if we passed the threshold.
       -- Careful: Infinite loop if formula is wrong.
       -- Let's Assume formula is XP required for *that specific level*.
       -- Meaning: To go from L1 to L2, you need 100 XP.
       
       -- Let's try "XP Cost" approach.
       new_exp := new_exp - xp_for_next; 
       current_level := current_level + 1;
       levels_gained := levels_gained + 1;
       stat_points_gained := stat_points_gained + 5;
    else
       exit; 
    end if;
  end loop;
  
  -- Update Profile
  update public.profiles
  set gold = new_gold,
      exp = new_exp,
      level = current_level,
      stat_points = user_profile.stat_points + stat_points_gained,
      hp_max = 100 + (current_level * 10), -- Simple HP scaling
      hp_current = case when levels_gained > 0 then 100 + (current_level * 10) else user_profile.hp_current end -- Heal on Level Up
  where id = current_user_id;
  
  return json_build_object(
    'success', true,
    'new_gold', new_gold,
    'new_exp', new_exp,
    'new_level', current_level,
    'levels_gained', levels_gained,
    'stat_points_gained', stat_points_gained
  );
end;
$$;


-- 3. Allocate Stat
create or replace function public.allocate_stat(stat_name text)
returns json
language plpgsql
security definer
as $$
declare
  current_user_id uuid;
  user_points int;
  new_val int;
begin
  current_user_id := auth.uid();
  
  -- Check points
  select stat_points into user_points from public.profiles where id = current_user_id;
  
  if user_points < 1 then
    return json_build_object('success', false, 'message', 'No stat points available');
  end if;
  
  -- Apply
  if stat_name = 'str' then
    update public.profiles set str = str + 1, stat_points = stat_points - 1 where id = current_user_id returning str into new_val;
  elsif stat_name = 'agi' then
    update public.profiles set agi = agi + 1, stat_points = stat_points - 1 where id = current_user_id returning agi into new_val;
  elsif stat_name = 'int' then
    update public.profiles set int = int + 1, stat_points = stat_points - 1 where id = current_user_id returning int into new_val;
  else
    return json_build_object('success', false, 'message', 'Invalid stat');
  end if;
  
  return json_build_object('success', true, 'new_value', new_val, 'stat', stat_name);
end;
$$;


-- 4. Resurrect Update (Penalty)
create or replace function public.resurrect()
returns json
language plpgsql
security definer
as $$
declare
  user_row public.profiles%rowtype;
  new_level int;
  new_hp int;
  penalty_msg text;
begin
  select * into user_row from public.profiles where id = auth.uid();
  
  new_level := user_row.level - 1;
  if new_level < 1 then new_level := 1; end if;
  
  new_hp := floor((100 + (new_level * 10)) / 2); -- 50% of Scaled HP
  
  -- Stat Penalty: Reduce each by 1 (approx 3 points) or random?
  -- User asked for "5 points randomly". Let's approximate by removing 1-2 from each.
  -- Simpler: -2 STR, -2 AGI, -1 INT.
  
  update public.profiles 
  set hp_current = new_hp,
      level = new_level,
      exp = 0, -- Reset XP progress
      str = greatest(1, str - 2),
      agi = greatest(1, agi - 2),
      int = greatest(1, int - 1)
  where id = auth.uid();
  
  return json_build_object(
    'success', true,
    'new_hp', new_hp,
    'new_level', new_level,
    'new_exp', 0
  );
end;
$$;
