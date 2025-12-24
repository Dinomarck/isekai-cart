-- Phase 3: Damage System

-- Secure Damage Logic (RPC Function)
create or replace function public.take_damage(damage_amount int)
returns json
language plpgsql
security definer
as $$
declare
  user_hp int;
  new_hp int;
  current_user_id uuid;
begin
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Get current HP
  select hp_current into user_hp from public.profiles where id = current_user_id;
  
  -- Calculate new HP
  new_hp := user_hp - damage_amount;
  
  -- Clamp to 0
  if new_hp < 0 then
    new_hp := 0;
  end if;
  
  -- Apply Damage
  update public.profiles 
  set hp_current = new_hp
  where id = current_user_id;
  
  return json_build_object('success', true, 'new_hp', new_hp);
end;
$$;
