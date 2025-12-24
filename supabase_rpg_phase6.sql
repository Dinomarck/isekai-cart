-- Phase 6: Survival System (Resurrection & Healing)

-- Resurrect Function
-- Penalties: -1 Level, -100 EXP. Reward: 50% HP.
create or replace function public.resurrect()
returns json
language plpgsql
security definer
as $$
declare
  user_hp_max int;
  user_exp int;
  user_level int;
  
  new_hp int;
  new_exp int;
  new_level int;
  
  current_user_id uuid;
begin
  current_user_id := auth.uid();
  
  select hp_max, exp, level into user_hp_max, user_exp, user_level 
  from public.profiles where id = current_user_id;
  
  -- Calculate Penalty
  new_level := user_level - 1;
  if new_level < 1 then new_level := 1; end if;
  
  new_exp := user_exp - 100;
  if new_exp < 0 then new_exp := 0; end if;
  
  -- Calculate Healing (50% of Max)
  new_hp := user_hp_max / 2;
  
  -- Apply Changes
  update public.profiles 
  set hp_current = new_hp,
      level = new_level,
      exp = new_exp
  where id = current_user_id;
  
  return json_build_object(
    'success', true,
    'new_hp', new_hp,
    'new_exp', new_exp,
    'new_level', new_level
  );
end;
$$;


-- Heal Function
-- Adds HP, clamped to Max HP.
create or replace function public.heal(heal_amount int)
returns json
language plpgsql
security definer
as $$
declare
  user_hp_current int;
  user_hp_max int;
  new_hp int;
  current_user_id uuid;
begin
  current_user_id := auth.uid();
  
  select hp_current, hp_max into user_hp_current, user_hp_max
  from public.profiles where id = current_user_id;
  
  new_hp := user_hp_current + heal_amount;
  
  if new_hp > user_hp_max then
    new_hp := user_hp_max;
  end if;
  
  update public.profiles
  set hp_current = new_hp
  where id = current_user_id;
  
  return json_build_object(
    'success', true,
    'new_hp', new_hp
  );
end;
$$;
