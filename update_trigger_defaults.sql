-- Update New User Trigger Defaults
-- Ensures every new adventurer starts with 5 STR, 5 AGI, 5 INT

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url, str, agi, int, level, exp, gold, stat_points)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'avatar_url',
    5, -- STR
    5, -- AGI
    5, -- INT
    1, -- Level
    0, -- Exp
    100, -- Gold (Default starting gold)
    0  -- Stat Points
  );
  RETURN new;
END;
$function$;
