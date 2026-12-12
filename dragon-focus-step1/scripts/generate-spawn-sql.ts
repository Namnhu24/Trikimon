/**
 * Sinh migration SQL cho độ hiếm 5 bậc, 34 tỉnh, thành và bảng spawn từ dữ liệu TypeScript,
 * để client và database luôn khớp nhau.
 *   npx tsx scripts/generate-spawn-sql.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { CREATURE_SPECIES, RARITY_TIER_CONFIG } from '../src/data/gameData';
import { PROVINCES } from '../src/data/provinces';
import { PROVINCE_SPAWN_TABLES } from '../src/data/spawnData';

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const arr = (a: string[]) => `ARRAY[${a.map(q).join(',')}]::text[]`;

const out: string[] = [];
out.push(`-- ============================================================================
-- TRIKIMON VIỆT NAM - Bước 1: độ hiếm 5 bậc, 34 tỉnh/thành, bảng phân bố sinh vật
-- FILE NÀY ĐƯỢC SINH TỰ ĐỘNG từ src/data/*.ts bằng scripts/generate-spawn-sql.ts - đừng sửa tay.
-- Chỉ THÊM bảng/cột mới, không xóa hay sửa dữ liệu người chơi. Rollback: supabase/rollbacks/202612120002_rollback.sql
-- ============================================================================
`);

out.push(`-- 1) Cấu hình độ hiếm 5 bậc (có thể chỉnh số mà không sửa logic)
CREATE TABLE IF NOT EXISTS public.rarity_tier_config (
  tier SMALLINT PRIMARY KEY CHECK (tier BETWEEN 1 AND 5),
  label TEXT NOT NULL,
  stars TEXT NOT NULL,
  appear_weight NUMERIC NOT NULL CHECK (appear_weight > 0),
  base_catch_rate NUMERIC NOT NULL CHECK (base_catch_rate > 0 AND base_catch_rate <= 1),
  base_stat_mult NUMERIC NOT NULL CHECK (base_stat_mult > 0)
);
INSERT INTO public.rarity_tier_config (tier, label, stars, appear_weight, base_catch_rate, base_stat_mult) VALUES`);
out.push(
  Object.values(RARITY_TIER_CONFIG)
    .map((c) => `  (${c.tier}, ${q(c.label)}, ${q(c.stars)}, ${c.appearWeight}, ${c.baseCatchRate}, ${c.baseStatMult})`)
    .join(',\n') +
    `\nON CONFLICT (tier) DO UPDATE SET label = EXCLUDED.label, stars = EXCLUDED.stars,
  appear_weight = EXCLUDED.appear_weight, base_catch_rate = EXCLUDED.base_catch_rate, base_stat_mult = EXCLUDED.base_stat_mult;
`
);

out.push(`-- 2) Cột rarity_tier cho creatures (giữ nguyên cột rarity cũ)
ALTER TABLE public.creatures ADD COLUMN IF NOT EXISTS rarity_tier SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE public.creatures DROP CONSTRAINT IF EXISTS creatures_rarity_tier_valid;
ALTER TABLE public.creatures ADD CONSTRAINT creatures_rarity_tier_valid CHECK (rarity_tier BETWEEN 1 AND 5);
UPDATE public.creatures AS c SET rarity_tier = v.tier
FROM (VALUES`);
out.push(CREATURE_SPECIES.map((s) => `  (${q(s.id)}, ${s.rarityTier})`).join(',\n') + `\n) AS v(id, tier) WHERE c.id = v.id;\n`);

out.push(`-- 3) Danh mục 34 tỉnh, thành
CREATE TABLE IF NOT EXISTS public.provinces (
  id TEXT PRIMARY KEY,
  no SMALLINT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('north','north_central','south_central_highlands','south')),
  ecosystems TEXT[] NOT NULL,
  theme_color TEXT NOT NULL,
  emblem TEXT NOT NULL,
  unlock_focus_minutes INTEGER NOT NULL CHECK (unlock_focus_minutes >= 0),
  reward_tier SMALLINT NOT NULL CHECK (reward_tier BETWEEN 1 AND 5)
);
INSERT INTO public.provinces (id, no, name, region, ecosystems, theme_color, emblem, unlock_focus_minutes, reward_tier) VALUES`);
out.push(
  PROVINCES.map(
    (p) =>
      `  (${q(p.id)}, ${p.no}, ${q(p.name)}, ${q(p.region)}, ${arr(p.ecosystems)}, ${q(p.themeColor)}, ${q(p.emblem)}, ${p.unlockFocusMinutes}, ${p.discoveryReward.rewardTier})`
  ).join(',\n') +
    `\nON CONFLICT (id) DO UPDATE SET no = EXCLUDED.no, name = EXCLUDED.name, region = EXCLUDED.region,
  ecosystems = EXCLUDED.ecosystems, theme_color = EXCLUDED.theme_color, emblem = EXCLUDED.emblem,
  unlock_focus_minutes = EXCLUDED.unlock_focus_minutes, reward_tier = EXCLUDED.reward_tier;
`
);

out.push(`-- 4) Bảng spawn: loài nào xuất hiện ở tỉnh nào, loại (bản địa / phổ biến / hiếm), trọng số, điều kiện
CREATE TABLE IF NOT EXISTS public.creature_spawns (
  province_id TEXT NOT NULL REFERENCES public.provinces(id) ON DELETE CASCADE,
  creature_id TEXT NOT NULL REFERENCES public.creatures(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('native','common','rare')),
  weight NUMERIC NOT NULL CHECK (weight > 0),
  conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (province_id, creature_id)
);
CREATE INDEX IF NOT EXISTS idx_creature_spawns_creature ON public.creature_spawns (creature_id);
DELETE FROM public.creature_spawns;
INSERT INTO public.creature_spawns (province_id, creature_id, kind, weight, conditions) VALUES`);
const rows: string[] = [];
for (const p of PROVINCES) {
  for (const e of PROVINCE_SPAWN_TABLES[p.id]) {
    rows.push(`  (${q(p.id)}, ${q(e.speciesId)}, ${q(e.kind)}, ${e.weight}, ${q(JSON.stringify(e.conditions ?? {}))}::jsonb)`);
  }
}
out.push(rows.join(',\n') + ';\n');

out.push(`-- 5) RLS: danh mục chỉ đọc, người chơi không được sửa
ALTER TABLE public.rarity_tier_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provinces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creature_spawns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Catalog rarity_tier_config readable" ON public.rarity_tier_config;
CREATE POLICY "Catalog rarity_tier_config readable" ON public.rarity_tier_config FOR SELECT USING (true);
DROP POLICY IF EXISTS "Catalog provinces readable" ON public.provinces;
CREATE POLICY "Catalog provinces readable" ON public.provinces FOR SELECT USING (true);
DROP POLICY IF EXISTS "Catalog creature_spawns readable" ON public.creature_spawns;
CREATE POLICY "Catalog creature_spawns readable" ON public.creature_spawns FOR SELECT USING (true);
`);

fs.writeFileSync(
  path.resolve('supabase/migrations/202612120002_provinces_spawns.sql'),
  out.join('\n')
);
console.log('OK: spawn rows =', rows.length);
