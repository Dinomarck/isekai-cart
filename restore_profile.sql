-- MANUAL PROFILE RESTORATION SCRIPT
-- Replace 'your_email@example.com' with the exact email of the stuck user.

INSERT INTO profiles (id, username, level, gold, hp_current, hp_max, str, agi, "int", stat_points, inventory)
SELECT 
  id,                                   -- Get User ID from auth.users
  'HeroRestored',                       -- Temporary Username
  1,                                    -- Level 1
  500,                                  -- Gold 500
  100,                                  -- HP Current
  100,                                  -- HP Max
  5, 5, 5,                              -- Base Stats
  0,                                    -- Stat Points
  '[]'::jsonb                           -- Empty Inventory
FROM auth.users 
WHERE email = 'tu_email_aqui@gmail.com' -- <--- CAMBIA ESTO POR TU EMAIL
AND NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.users.id);

-- If this runs successfully, it means a missing profile was created.
-- If it says "0 rows affected", either the user doesn't exist in Auth or the profile already exists.
