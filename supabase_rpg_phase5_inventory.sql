-- Phase 5/7: Real Inventory System

-- 1. Create Inventory Table
create table if not exists public.inventory (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  item_name text not null,
  category text not null, -- 'POTION', 'WEAPON', 'EQUIPMENT', 'OTHER'
  quantity int default 1,
  item_stats jsonb default '{}'::jsonb, -- e.g. {"heal": 20} or {"atk": 5}
  
  -- Prevent duplicates for same item (Stacking logic rely on this)
  unique(user_id, item_name)
);

-- 2. Buy Items RPC (Atomic Transaction)
-- Takes a JSON array of items: [{"name": "Potion", "price": 10, "category": "POTION", "stats": {"heal": 20}}]
-- And total cost to deduct.
create or replace function public.buy_items(
  items jsonb,
  total_cost int
)
returns json
language plpgsql
security definer
as $$
declare
  current_user_id uuid;
  user_gold int;
  item_record jsonb;
  final_balance int;
begin
  current_user_id := auth.uid();
  
  -- Check Balance
  select gold into user_gold from public.profiles where id = current_user_id;
  
  if user_gold < total_cost then
    return json_build_object('success', false, 'message', 'Insufficient funds');
  end if;
  
  -- Deduct Gold
  update public.profiles 
  set gold = gold - total_cost 
  where id = current_user_id
  returning gold into final_balance;
  
  -- Insert/Update items
  for item_record in select * from jsonb_array_elements(items)
  loop
    insert into public.inventory (user_id, item_name, category, quantity, item_stats)
    values (
      current_user_id,
      item_record->>'name',
      coalesce(item_record->>'category', 'OTHER'),
      1,
      coalesce(item_record->'stats', '{}'::jsonb)
    )
    on conflict (user_id, item_name) 
    do update set quantity = inventory.quantity + 1;
  end loop;

  return json_build_object('success', true, 'new_balance', final_balance);
end;
$$;


-- 3. Use Item RPC
-- Decrements quantity, applies effect (Healing logic built-in for simplicity), checks for removal.
create or replace function public.use_item(
  input_item_name text
)
returns json
language plpgsql
security definer
as $$
declare
  current_user_id uuid;
  item_row public.inventory%rowtype;
  new_quantity int;
  
  heal_val int;
  new_hp int;
  max_hp int;
begin
  current_user_id := auth.uid();
  
  -- Get Item
  select * into item_row 
  from public.inventory 
  where user_id = current_user_id and item_name = input_item_name;
  
  if not found then
    return json_build_object('success', false, 'message', 'Item not found');
  end if;
  
  -- Decrement
  new_quantity := item_row.quantity - 1;
  
  if new_quantity <= 0 then
    delete from public.inventory where id = item_row.id;
  else
    update public.inventory set quantity = new_quantity where id = item_row.id;
  end if;
  
  -- Apply Effects (Hardcoded Healing Logic loosely based on stats)
  -- In a larger system, this would be more dynamic.
  heal_val := (item_row.item_stats->>'heal_amount')::int;
  
  if heal_val is not null and heal_val > 0 then
    select hp_current, hp_max into new_hp, max_hp from public.profiles where id = current_user_id;
    new_hp := new_hp + heal_val;
    if new_hp > max_hp then new_hp := max_hp; end if;
    
    update public.profiles set hp_current = new_hp where id = current_user_id;
    
    return json_build_object(
      'success', true, 
      'new_quantity', new_quantity,
      'new_hp', new_hp,
      'message', 'Restored ' || heal_val || ' HP'
    );
  end if;
  
  -- Fallback for non-consumables or unknowns
  return json_build_object(
      'success', true, 
      'new_quantity', new_quantity,
      'message', 'Item used (No effect applied)'
  );
end;
$$;
