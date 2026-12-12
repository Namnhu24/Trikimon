-- Rollback cho 202612120002_provinces_spawns.sql (chỉ xóa phần được thêm ở bước đó)
DROP TABLE IF EXISTS public.creature_spawns;
DROP TABLE IF EXISTS public.provinces;
DROP TABLE IF EXISTS public.rarity_tier_config;
ALTER TABLE public.creatures DROP CONSTRAINT IF EXISTS creatures_rarity_tier_valid;
ALTER TABLE public.creatures DROP COLUMN IF EXISTS rarity_tier;
