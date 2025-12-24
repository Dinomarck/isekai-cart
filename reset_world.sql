-- GLOBAL WORLD RESET SCRIPT
-- WARNING: This will reset ALL players to Level 1 with empty inventories.

UPDATE profiles
SET 
  level = 1,
  exp = 0,
  gold = 0,           -- As requested: 0 Gold
  hp_current = 100,  -- Reset HP to standard max (adjust if max is dynamic)
  hp_max = 100,      -- Reset Max HP
  str = 5,           -- Stats to 5
  agi = 5,
  "int" = 5,         -- Quoted because 'int' is a reserved keyword in some contexts
  stat_points = 0,   -- Reset available points
  inventory = '[]'::jsonb; -- Empty Inventory

-- Optional: Clear order history if you want a FULL wipe
-- DELETE FROM orders; 
