-- Rollback cho 202612120001_creature_types.sql
ALTER TABLE public.creatures DROP CONSTRAINT IF EXISTS creatures_types_valid;
ALTER TABLE public.creatures DROP COLUMN IF EXISTS types;
