-- ============================================================================
-- Dragon Focus - Tộc hệ (types) cho sinh vật: mỗi loài có 1-2 hệ
-- Cột `element` cũ (grass/fire/water_earth) được giữ nguyên cho đồ họa;
-- cột mới `types` lưu tộc hệ thật dùng trong chiến đấu và Pokédex.
-- Giá trị hợp lệ: normal, fire, water, grass, electric, ice, fighting, poison,
--                 ground, flying, bug, rock, ghost, dragon, dark, fairy
-- ============================================================================

ALTER TABLE public.creatures
  ADD COLUMN IF NOT EXISTS types TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.creatures
  DROP CONSTRAINT IF EXISTS creatures_types_valid;

ALTER TABLE public.creatures
  ADD CONSTRAINT creatures_types_valid CHECK (
    cardinality(types) BETWEEN 0 AND 2
    AND types <@ ARRAY[
      'normal','fire','water','grass','electric','ice','fighting','poison',
      'ground','flying','bug','rock','ghost','dragon','dark','fairy'
    ]::text[]
  );

-- Mặc định theo nhóm cũ cho các loài chưa được chỉ định riêng
UPDATE public.creatures SET types = CASE element
  WHEN 'grass' THEN ARRAY['grass']
  WHEN 'fire' THEN ARRAY['fire']
  ELSE ARRAY['water']
END
WHERE cardinality(types) = 0;

-- Tộc hệ được chỉ định riêng
UPDATE public.creatures AS c SET types = v.types
FROM (VALUES
  ('cau_long', ARRAY['flying']),
  ('cau_da', ARRAY['flying','fighting']),
  ('day_dien', ARRAY['electric']),
  ('da_trang_se_cat', ARRAY['ground']),
  ('cua_xe_tang', ARRAY['ground']),
  ('oc_muon_hon', ARRAY['ghost']),
  ('trun_chi', ARRAY['water']),
  ('mach_nha', ARRAY['fairy']),
  ('mat_ong', ARRAY['fairy']),
  ('vooc_mong_trang', ARRAY['normal']),
  ('muoi', ARRAY['rock']),
  ('ket', ARRAY['rock']),
  ('tinh', ARRAY['rock']),
  ('sa_moc', ARRAY['grass','ice']),
  ('nhan', ARRAY['grass','dark']),
  ('nhan_long', ARRAY['grass','dark']),
  ('thui_dich', ARRAY['grass','poison']),
  ('sa', ARRAY['grass','fighting']),
  ('huong_mao', ARRAY['grass','fighting']),
  ('mam_tom', ARRAY['poison']),
  ('u_mam', ARRAY['poison']),
  ('cho_phu_quoc', ARRAY['normal']),
  ('rieng_1', ARRAY['grass','ground']),
  ('rieng_2', ARRAY['grass','ground']),
  ('rieng_3', ARRAY['grass','ground']),
  ('chuon_chuon_kim', ARRAY['bug','normal']),
  ('ca_vien_chien', ARRAY['water','fire']),
  ('ca_kho_to', ARRAY['water','fire']),
  ('vu_sua', ARRAY['grass']),
  ('ma_vu_dai', ARRAY['grass','ghost']),
  ('vovinam', ARRAY['fighting','electric']),
  ('hong_treo_gio', ARRAY['grass','flying']),
  ('huyt', ARRAY['normal','flying']),
  ('sao', ARRAY['normal','flying']),
  ('cho_doi_non_me', ARRAY['ghost']),
  ('vinh', ARRAY['rock']),
  ('ha_long', ARRAY['rock','dragon']),
  ('tam_bop', ARRAY['grass']),
  ('thu_lu', ARRAY['grass','ghost']),
  ('con_cat', ARRAY['ground']),
  ('dieu', ARRAY['grass','poison']),
  ('den_ong_sao', ARRAY['fire','fairy']),
  ('den_ong_trang', ARRAY['electric','fairy']),
  ('siro_da_bao', ARRAY['ice']),
  ('ot_hiem', ARRAY['grass','fire']),
  ('ot_chi_thien', ARRAY['grass','fire']),
  ('thuyen_thung', ARRAY['water']),
  ('ghe', ARRAY['water']),
  ('thuyen_rong', ARRAY['water','dragon']),
  ('than_banh', ARRAY['rock','fire']),
  ('than_to_ong', ARRAY['rock','fire']),
  ('au', ARRAY['grass','dark'])
) AS v(id, types)
WHERE c.id = v.id;

-- Chỉnh mô tả cho khớp tộc hệ mới
UPDATE public.creatures
SET description = REPLACE(description, 'Hệ Thường / Siêu Linh', 'Hệ Thường')
WHERE id = 'cho_phu_quoc';

UPDATE public.creatures
SET description = REPLACE(description, 'Hệ Côn Trùng / Thép', 'Hệ Côn Trùng / Thường')
WHERE id = 'chuon_chuon_kim';
