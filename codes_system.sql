-- Code Redemption System

-- 1. Table for Codes
CREATE TABLE IF NOT EXISTS public.redemption_codes (
    id SERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    gold_reward INT DEFAULT 0,
    stat_reward INT DEFAULT 0,
    max_uses INT DEFAULT 1, -- Global max uses, or per user? Usually per user logic is handled in linkage table.
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table for User Redemptions (To prevent double claiming)
CREATE TABLE IF NOT EXISTS public.user_redemptions (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    code_id INT REFERENCES public.redemption_codes(id),
    redeemed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, code_id)
);

-- 3. Seed 'BIENVENIDA' code
INSERT INTO public.redemption_codes (code, gold_reward, stat_reward, max_uses)
VALUES ('BIENVENIDA', 500, 5, 999999)
ON CONFLICT (code) DO NOTHING;

-- 4. RPC to Redeem Code
CREATE OR REPLACE FUNCTION public.redeem_code(input_code TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
    found_code RECORD;
    user_exists RECORD;
    result JSON;
BEGIN
    -- Find code
    SELECT * INTO found_code FROM public.redemption_codes WHERE code = input_code AND active = TRUE;
    
    IF found_code IS NULL THEN
        RETURN json_build_object('success', false, 'message', 'Invalid or expired code.');
    END IF;

    -- Check if user already redeemed
    SELECT * INTO user_exists FROM public.user_redemptions 
    WHERE user_id = auth.uid() AND code_id = found_code.id;

    IF user_exists IS NOT NULL THEN
        RETURN json_build_object('success', false, 'message', 'You have already redeemed this code.');
    END IF;

    -- Record redemption
    INSERT INTO public.user_redemptions (user_id, code_id) VALUES (auth.uid(), found_code.id);

    -- Award Rewards
    UPDATE public.profiles
    SET 
        gold = gold + found_code.gold_reward,
        stat_points = stat_points + found_code.stat_reward
    WHERE id = auth.uid();

    RETURN json_build_object(
        'success', true, 
        'message', 'Code redeemed successfully!', 
        'gold_added', found_code.gold_reward, 
        'stats_added', found_code.stat_reward
    );
END;
$function$;
