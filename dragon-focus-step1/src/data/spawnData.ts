/**
 * TRIKIMON VIỆT NAM - Phân bố sinh vật theo tỉnh, thành.
 *
 * Nguyên tắc:
 *  - Sinh vật ĐẶC TRƯNG có địa phương bản địa (native) và nơi phổ biến (common) theo văn hóa / đặc sản / địa danh.
 *  - Sinh vật CHUNG (kiến, chuồn chuồn, đom đóm, bướm, chim sáo...) xuất hiện đều ở mọi tỉnh.
 *  - Ngoài danh sách chỉ định, loài đặc trưng độ hiếm <= 3 sao còn xuất hiện HIẾM (rare) ở các tỉnh
 *    có cùng hệ sinh thái. Loài từ 4 sao trở lên KHÔNG tự mở rộng; Huyền thoại chỉ ở nơi bản địa.
 *  - Trọng số xuất hiện = trọng số của bậc độ hiếm (RARITY_TIER_CONFIG) x hệ số loại (SPAWN_KIND_MULT).
 *    Đây là dữ liệu cấu hình, đổi số ở đây hoặc ở bảng SQL tương ứng, không phải sửa logic gameplay.
 *  - Đây là thiết kế sinh vật giả tưởng, không phải tuyên bố về phân bố động vật thực tế.
 */
import { CREATURE_SPECIES, RARITY_TIER_CONFIG } from './gameData';
import { EcosystemId, PROVINCES, ProvinceDef } from './provinces';
import { RarityTier } from '../types/game';

export type SpawnKind = 'native' | 'common' | 'rare';

export type TimeOfDay = 'day' | 'night' | 'dawn_dusk';
export type WeatherKind = 'clear' | 'rain';

export interface SpawnConditions {
  timeOfDay?: TimeOfDay[];
  weather?: WeatherKind[];
}

export interface SpeciesVariant {
  provinceId: string;
  name: string;
  note: string; // mô tả biến thể (màu sắc / phụ kiện / hiệu ứng) - chỉ là định hướng thiết kế
}

export interface SpawnEntry {
  speciesId: string;
  kind: SpawnKind;
  weight: number;
  conditions?: SpawnConditions;
}

export const SPAWN_KIND_MULT: Record<SpawnKind, number> = {
  native: 1.6,
  common: 1.0,
  rare: 0.35,
};

interface SpeciesOrigin {
  native?: string[];
  common?: string[];
  rare?: string[]; // chỉ định thủ công (thêm vào phần tự mở rộng theo hệ sinh thái)
  ecosystems: EcosystemId[];
}

// ---------------------------------------------------------------------------
// Sinh vật chung: xuất hiện đều ở TẤT CẢ tỉnh, thành.
// ---------------------------------------------------------------------------
export const GENERIC_SPECIES_IDS: string[] = [
  'kien_lua',
  'kien_canh',
  'chuon_chuon_kim',
  'dom_dom_lua',
  'buom_hoa_diem',
  'huyt',
  'sao',
];

// Bậc cuối của dòng sinh vật chung vẫn hiếm: chỉ xuất hiện ở vài tỉnh rải đều các vùng.
const GENERIC_LINE_FINAL_FORMS: Record<string, string[]> = {
  kien_ba_khoang: ['lang_son', 'phu_tho', 'nghe_an', 'gia_lai', 'dong_nai', 'tay_ninh'],
};

// ---------------------------------------------------------------------------
// Sinh vật đặc trưng theo vùng miền
// ---------------------------------------------------------------------------
const ORIGINS: Record<string, SpeciesOrigin> = {
  // --- Dòng lúa: đồng bằng trồng lúa ---
  hat_lua: { native: ['hung_yen', 'can_tho'], common: ['dong_thap', 'an_giang', 'thanh_hoa', 'bac_ninh', 'vinh_long'], ecosystems: ['paddy_plain'] },
  bong_lua: { native: ['hung_yen', 'can_tho'], common: ['dong_thap', 'an_giang', 'thanh_hoa'], ecosystems: ['paddy_plain'] },
  lua_chin_cui_dau: { native: ['hung_yen'], rare: ['can_tho', 'dong_thap', 'an_giang'], ecosystems: [] },
  // --- Dòng trâu: chọi trâu Đồ Sơn, vùng nông nghiệp ---
  nghe: { native: ['hai_phong'], common: ['thanh_hoa', 'nghe_an', 'bac_ninh', 'dien_bien', 'dong_thap', 'can_tho'], ecosystems: ['paddy_plain'] },
  suu_nhi: { native: ['hai_phong'], common: ['thanh_hoa', 'nghe_an', 'bac_ninh', 'dien_bien'], ecosystems: ['paddy_plain'] },
  trau_nuoc: { native: ['hai_phong'], rare: ['thanh_hoa', 'dien_bien', 'can_tho'], ecosystems: [] },

  // --- Thực vật và đặc sản ---
  thui_dich: { native: ['gia_lai', 'dak_lak'], common: ['lam_dong', 'dong_nai'], ecosystems: ['tropical_forest'] },
  sa: { native: ['hue'], common: ['quang_tri', 'nghe_an', 'thanh_hoa', 'ha_tinh'], ecosystems: ['tropical_forest'] },
  huong_mao: { native: ['hue'], common: ['quang_tri', 'nghe_an', 'ha_tinh'], ecosystems: ['tropical_forest'] },
  rieng_1: { native: ['hung_yen'], common: ['ha_noi', 'bac_ninh', 'phu_tho', 'thanh_hoa'], ecosystems: ['paddy_plain'] },
  rieng_2: { native: ['hung_yen'], common: ['ha_noi', 'bac_ninh', 'phu_tho'], ecosystems: ['paddy_plain'] },
  rieng_3: { native: ['hung_yen'], rare: ['phu_tho', 'thanh_hoa'], ecosystems: [] },
  co_lau: { native: ['ha_noi', 'ninh_binh'], common: ['hung_yen', 'bac_ninh', 'dong_thap'], ecosystems: ['river_marsh'] },
  mia_lau: { native: ['quang_ngai'], common: ['khanh_hoa', 'gia_lai', 'thanh_hoa'], ecosystems: ['paddy_plain'] },
  nhan: { native: ['hung_yen'], common: ['hai_phong', 'bac_ninh'], ecosystems: ['paddy_plain'] },
  nhan_long: { native: ['hung_yen'], common: ['hai_phong'], ecosystems: ['paddy_plain'] },
  mang_non: { native: ['ha_noi', 'phu_tho'], common: ['thai_nguyen', 'thanh_hoa', 'nghe_an', 'ha_tinh', 'quang_tri'], ecosystems: ['tropical_forest', 'highland'] },
  tre_xanh: { native: ['ha_noi', 'phu_tho'], common: ['thai_nguyen', 'thanh_hoa', 'nghe_an', 'quang_tri'], ecosystems: ['tropical_forest'] },
  than_truc: { native: ['phu_tho'], rare: ['ninh_binh', 'thanh_hoa', 'ha_noi'], ecosystems: [] },
  sa_moc: { native: ['tuyen_quang'], common: ['lao_cai', 'cao_bang', 'lang_son'], ecosystems: ['highland'] },
  vu_sua: { native: ['dong_thap'], common: ['can_tho', 'vinh_long', 'tay_ninh'], ecosystems: ['paddy_plain'] },
  ma_vu_dai: { native: ['dong_thap'], rare: ['vinh_long', 'can_tho'], ecosystems: [] },
  hong_treo_gio: { native: ['lam_dong'], common: ['gia_lai', 'dak_lak'], ecosystems: ['highland'] },
  ot_hiem: { native: ['tay_ninh'], common: ['dong_nai', 'dak_lak', 'gia_lai'], ecosystems: ['tropical_forest'] },
  ot_chi_thien: { native: ['nghe_an', 'ha_tinh'], common: ['thanh_hoa', 'quang_tri'], ecosystems: ['tropical_forest'] },
  tam_bop: { native: ['dong_thap', 'can_tho'], common: ['vinh_long', 'an_giang', 'tay_ninh'], ecosystems: ['paddy_plain'] },
  thu_lu: { native: ['thai_nguyen'], common: ['ha_noi', 'bac_ninh', 'phu_tho'], ecosystems: ['paddy_plain'] },
  dieu: { native: ['dong_nai'], common: ['tay_ninh', 'tp_ho_chi_minh', 'lam_dong'], ecosystems: ['tropical_forest'] },
  au: { native: ['hung_yen'], common: ['ha_noi', 'ninh_binh', 'bac_ninh'], ecosystems: ['river_marsh'] },
  siro_da_bao: { native: ['tp_ho_chi_minh', 'can_tho'], common: ['da_nang', 'hue', 'ha_noi'], ecosystems: ['urban_craft'] },
  mach_nha: { native: ['quang_ngai'], common: ['da_nang', 'khanh_hoa', 'gia_lai'], ecosystems: ['urban_craft'] },
  mat_ong: { native: ['ca_mau'], common: ['dak_lak', 'gia_lai', 'lam_dong', 'son_la', 'dien_bien'], ecosystems: ['tropical_forest', 'mangrove'] },

  // --- Mắm, muối, ẩm thực ---
  mam_tom: { native: ['ha_noi'], common: ['hai_phong', 'quang_ninh', 'bac_ninh', 'ninh_binh'], ecosystems: ['urban_craft'] },
  u_mam: { native: ['ca_mau', 'an_giang'], common: ['can_tho', 'vinh_long'], ecosystems: ['mangrove', 'river_marsh'] },
  muoi: { native: ['ca_mau'], common: ['quang_ngai', 'khanh_hoa', 'can_tho', 'vinh_long'], ecosystems: ['sea_island'] },
  ket: { native: ['ca_mau'], common: ['quang_ngai', 'khanh_hoa'], ecosystems: ['sea_island'] },
  tinh: { native: ['ca_mau'], rare: ['quang_ngai', 'khanh_hoa'], ecosystems: [] },
  ca_vien_chien: { native: ['tp_ho_chi_minh'], common: ['ha_noi', 'da_nang', 'can_tho'], ecosystems: ['urban_craft'] },
  ca_kho_to: { native: ['can_tho', 'ca_mau'], common: ['vinh_long', 'dong_thap', 'ninh_binh'], ecosystems: ['river_marsh'] },

  // --- Động vật ---
  vooc_mong_trang: { native: ['ninh_binh'], common: ['thanh_hoa'], ecosystems: ['cave_heritage'] },
  cho_phu_quoc: { native: ['an_giang'], ecosystems: ['sea_island'] },
  cho_doi_non_me: { native: ['hue'], common: ['quang_tri', 'da_nang'], ecosystems: ['urban_craft'] },
  cao_than: { native: ['ha_noi'], common: ['bac_ninh', 'lang_son', 'quang_ninh'], ecosystems: ['tropical_forest'] },
  ho_ly_lua: { native: ['ha_noi'], common: ['bac_ninh', 'lang_son'], ecosystems: ['tropical_forest'] },
  cuu_vi_hoa_vuong: { native: ['ha_noi'], ecosystems: [] },
  hoa_phung_hoang: { native: ['hai_phong', 'hue'], ecosystems: [] },
  rua_con_ngoc: { native: ['ha_noi'], common: ['bac_ninh', 'hung_yen', 'ninh_binh', 'hue'], ecosystems: ['river_marsh'] },
  kim_quy_giap: { native: ['ha_noi'], common: ['ninh_binh'], ecosystems: ['river_marsh'] },
  than_quy_ho_guom: { native: ['ha_noi'], ecosystems: [] },
  ca_chep_vang: { native: ['ha_noi', 'hung_yen'], common: ['ninh_binh', 'thanh_hoa', 'hue', 'can_tho'], ecosystems: ['river_marsh'] },
  ly_ngu_vu_mon: { native: ['ninh_binh'], common: ['quang_ninh', 'hung_yen'], ecosystems: ['river_marsh'] },
  long_ngu_than: { native: ['quang_ninh'], ecosystems: [] },
  da_trang_se_cat: { native: ['thanh_hoa', 'quang_ngai'], common: ['da_nang', 'khanh_hoa', 'nghe_an', 'quang_tri'], ecosystems: ['sea_island'] },
  cua_xe_tang: { native: ['ca_mau'], common: ['tp_ho_chi_minh', 'vinh_long', 'quang_ninh'], ecosystems: ['mangrove'] },
  oc_muon_hon: { native: ['khanh_hoa'], common: ['quang_ninh', 'quang_ngai', 'an_giang', 'tp_ho_chi_minh'], ecosystems: ['sea_island'] },
  trun_chi: { native: ['can_tho', 'tp_ho_chi_minh'], common: ['ha_noi', 'dong_thap'], ecosystems: ['river_marsh', 'urban_craft'] },

  // --- Văn hóa, địa danh, lễ hội ---
  vovinam: { native: ['ha_noi'], common: ['tp_ho_chi_minh', 'da_nang'], ecosystems: ['urban_craft'] },
  cau_long: { native: ['ha_noi', 'tp_ho_chi_minh'], common: ['da_nang', 'can_tho', 'hai_phong'], ecosystems: ['urban_craft'] },
  cau_da: { native: ['bac_ninh'], common: ['hung_yen', 'ha_noi', 'thanh_hoa'], ecosystems: ['urban_craft'] },
  day_dien: { native: ['tp_ho_chi_minh'], common: ['ha_noi', 'da_nang', 'hai_phong', 'can_tho'], ecosystems: ['urban_craft'] },
  den_ong_sao: { native: ['ha_noi'], common: ['hue', 'hai_phong', 'bac_ninh'], ecosystems: ['urban_craft'] },
  den_ong_trang: { native: ['da_nang'], common: ['ha_noi', 'hue', 'tp_ho_chi_minh'], ecosystems: ['urban_craft'] },
  thuyen_thung: { native: ['da_nang', 'quang_ngai'], common: ['quang_tri', 'khanh_hoa', 'gia_lai'], ecosystems: ['sea_island'] },
  ghe: { native: ['can_tho'], common: ['vinh_long', 'dong_thap', 'an_giang', 'ca_mau'], ecosystems: ['river_marsh'] },
  thuyen_rong: { native: ['hue'], rare: ['quang_ninh'], ecosystems: [] },
  vinh: { native: ['quang_ninh'], common: ['khanh_hoa', 'hue', 'da_nang'], ecosystems: ['sea_island'] },
  ha_long: { native: ['quang_ninh'], rare: ['khanh_hoa'], ecosystems: [] },
  con_cat: { native: ['quang_tri', 'lam_dong', 'khanh_hoa'], common: ['thanh_hoa', 'nghe_an', 'quang_ngai'], ecosystems: ['sea_island'] },
  than_banh: { native: ['quang_ninh'], common: ['thai_nguyen', 'lang_son'], ecosystems: ['highland'] },
  than_to_ong: { native: ['quang_ninh'], rare: ['thai_nguyen', 'lang_son'], ecosystems: [] },
};

// Điều kiện xuất hiện (thời gian / thời tiết) - chỉ gắn cho loài có đặc tính rõ ràng.
const SPAWN_CONDITIONS: Record<string, SpawnConditions> = {
  dom_dom_lua: { timeOfDay: ['night', 'dawn_dusk'] },
  buom_hoa_diem: { timeOfDay: ['day'] },
  chuon_chuon_kim: { timeOfDay: ['day'], weather: ['clear'] },
  ma_vu_dai: { timeOfDay: ['night'] },
  oc_muon_hon: { timeOfDay: ['dawn_dusk', 'night'] },
  ca_chep_vang: { weather: ['rain', 'clear'] },
};

// Biến thể địa phương (định hướng thiết kế, chưa có sprite riêng).
export const SPECIES_VARIANTS: Record<string, SpeciesVariant[]> = {
  kien_lua: [{ provinceId: 'gia_lai', name: 'Kiến Lửa Cao Nguyên', note: 'Thân đỏ sẫm, mang đốm bụi đất đỏ bazan' }],
  chuon_chuon_kim: [{ provinceId: 'ca_mau', name: 'Chuồn Chuồn Kim Rừng Tràm', note: 'Cánh ánh xanh lục như tán rừng ngập mặn' }],
  dom_dom_lua: [{ provinceId: 'ca_mau', name: 'Đom Đóm Bần', note: 'Ánh sáng xanh nhạt, bay thành đàn trên cây bần' }],
  hat_lua: [{ provinceId: 'dong_thap', name: 'Hạt Lúa Sen', note: 'Mang cánh sen hồng nhỏ trên đầu' }],
  rua_con_ngoc: [{ provinceId: 'ninh_binh', name: 'Rùa Con Tràng An', note: 'Mai điểm rêu đá vôi xanh xám' }],
  cho_doi_non_me: [{ provinceId: 'hue', name: 'Chó Nón Cung Đình', note: 'Nón lá thêu chỉ vàng kiểu nón bài thơ' }],
  trau_nuoc: [{ provinceId: 'hai_phong', name: 'Trâu Nước Đồ Sơn', note: 'Sừng cong dài, mang dải lụa đỏ hội chọi' }],
};

// ---------------------------------------------------------------------------
// Dựng bảng spawn từ dữ liệu trên
// ---------------------------------------------------------------------------
function tierOf(speciesId: string): RarityTier {
  const sp = CREATURE_SPECIES.find((s) => s.id === speciesId);
  if (!sp) throw new Error(`Không tìm thấy loài: ${speciesId}`);
  return sp.rarityTier;
}

function weightOf(speciesId: string, kind: SpawnKind): number {
  return Math.round(RARITY_TIER_CONFIG[tierOf(speciesId)].appearWeight * SPAWN_KIND_MULT[kind] * 100) / 100;
}

function buildSpawnTables(): Record<string, SpawnEntry[]> {
  const tables: Record<string, SpawnEntry[]> = Object.fromEntries(PROVINCES.map((p) => [p.id, []]));
  const add = (provinceId: string, speciesId: string, kind: SpawnKind) => {
    const list = tables[provinceId];
    if (!list) throw new Error(`Tỉnh không tồn tại trong bảng spawn: ${provinceId}`);
    if (list.some((e) => e.speciesId === speciesId)) return; // ưu tiên loại đã gán trước (native > common > rare)
    list.push({
      speciesId,
      kind,
      weight: weightOf(speciesId, kind),
      ...(SPAWN_CONDITIONS[speciesId] ? { conditions: SPAWN_CONDITIONS[speciesId] } : {}),
    });
  };

  // 1) Sinh vật chung: mọi tỉnh
  for (const speciesId of GENERIC_SPECIES_IDS) {
    for (const p of PROVINCES) add(p.id, speciesId, 'common');
  }
  for (const [speciesId, provinceIds] of Object.entries(GENERIC_LINE_FINAL_FORMS)) {
    for (const pid of provinceIds) add(pid, speciesId, 'rare');
  }

  // 2) Sinh vật đặc trưng: native -> common -> rare chỉ định -> rare theo hệ sinh thái
  for (const [speciesId, o] of Object.entries(ORIGINS)) {
    (o.native ?? []).forEach((pid) => add(pid, speciesId, 'native'));
    (o.common ?? []).forEach((pid) => add(pid, speciesId, 'common'));
    (o.rare ?? []).forEach((pid) => add(pid, speciesId, 'rare'));
    if (tierOf(speciesId) <= 3 && o.ecosystems.length > 0) {
      for (const p of PROVINCES) {
        if (p.ecosystems.some((e) => o.ecosystems.includes(e))) add(p.id, speciesId, 'rare');
      }
    }
  }
  return tables;
}

export const PROVINCE_SPAWN_TABLES: Record<string, SpawnEntry[]> = buildSpawnTables();

export function getProvinceSpawnTable(provinceId: string): SpawnEntry[] {
  return PROVINCE_SPAWN_TABLES[provinceId] ?? [];
}

/** Phân bố của một loài: các tỉnh bản địa / phổ biến / hiếm. */
export function getSpeciesDistribution(speciesId: string): {
  native: string[];
  common: string[];
  rare: string[];
} {
  const out = { native: [] as string[], common: [] as string[], rare: [] as string[] };
  for (const p of PROVINCES) {
    const e = PROVINCE_SPAWN_TABLES[p.id].find((x) => x.speciesId === speciesId);
    if (e) out[e.kind].push(p.id);
  }
  return out;
}

export function isGenericSpecies(speciesId: string): boolean {
  return GENERIC_SPECIES_IDS.includes(speciesId);
}

export function getSpeciesProvinces(speciesId: string): ProvinceDef[] {
  const d = getSpeciesDistribution(speciesId);
  const ids = new Set([...d.native, ...d.common, ...d.rare]);
  return PROVINCES.filter((p) => ids.has(p.id));
}
