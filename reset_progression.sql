-- Hard Reset of Progression
-- Resets all profiles to Level 1, Experience 0, Stat Points 0.
-- Resets attributes (STR, AGI, INT) to base value of 5.

UPDATE profiles
SET 
  level = 1,
  exp = 0,
  stat_points = 0,
  str = 5,
  agi = 5,
  int = 5;

-- Optional: Reset Inventory if needed (Uncomment to use)
-- TRUNCATE TABLE inventory; 
