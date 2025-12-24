-- FIXED MANUAL PROFILE RESTORATION
-- This script inserts the profile WITHOUT the inventory column.

INSERT INTO profiles (
    id, 
    username, 
    level, 
    gold, 
    hp_current, 
    hp_max, 
    str, 
    agi, 
    "int", 
    stat_points
)
SELECT 
  id,                                   
  'HeroFixed',                          
  1,                                    
  500,                                  
  100,                                  
  100,                                  
  5, 5, 5,                              
  0                                     
FROM auth.users 
WHERE email = 'tu_email_aqui@gmail.com' -- <--- CAMBIA ESTO POR TU EMAIL
AND NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.users.id);
