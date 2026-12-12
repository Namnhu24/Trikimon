/**
 * TRIKIMON VIỆT NAM - Dữ liệu 34 tỉnh, thành (danh sách sau sắp xếp năm 2025).
 * Đây là dữ liệu thuần (data-driven): giao diện và logic chỉ đọc từ đây, không viết cứng tên tỉnh.
 * Phần "gồm cả ... cũ" ghi các địa danh thuộc tỉnh cũ đã sáp nhập để khu vực khám phá phản ánh đúng địa lý mới.
 */

export type ProvinceRegion = 'north' | 'north_central' | 'south_central_highlands' | 'south';

export type EcosystemId =
  | 'highland' // Núi cao và cao nguyên
  | 'tropical_forest' // Rừng nhiệt đới
  | 'paddy_plain' // Ruộng lúa và đồng bằng
  | 'river_marsh' // Sông, hồ và đầm lầy
  | 'sea_island' // Biển và đảo
  | 'mangrove' // Rừng ngập mặn
  | 'urban_craft' // Đô thị và làng nghề
  | 'cave_heritage'; // Hang động và khu vực di sản

export const ECOSYSTEM_LABELS: Record<EcosystemId, string> = {
  highland: 'Núi cao & cao nguyên',
  tropical_forest: 'Rừng nhiệt đới',
  paddy_plain: 'Ruộng lúa & đồng bằng',
  river_marsh: 'Sông, hồ & đầm lầy',
  sea_island: 'Biển & đảo',
  mangrove: 'Rừng ngập mặn',
  urban_craft: 'Đô thị & làng nghề',
  cave_heritage: 'Hang động & di sản',
};

export const REGION_LABELS: Record<ProvinceRegion, string> = {
  north: 'Miền Bắc',
  north_central: 'Bắc Trung Bộ',
  south_central_highlands: 'Nam Trung Bộ & Tây Nguyên',
  south: 'Nam Bộ',
};

export interface ExplorationArea {
  id: string;
  name: string;
  ecosystem: EcosystemId;
}

export interface ProvinceDef {
  id: string; // mã định danh dạng slug, ổn định, dùng làm khóa ở DB
  no: number; // số thứ tự 1..34 theo danh sách chuẩn
  name: string;
  region: ProvinceRegion;
  emblem: string; // khóa hình ảnh đại diện (pixel art sẽ gắn ở giai đoạn bản đồ)
  themeColor: string;
  ecosystems: EcosystemId[];
  terrain: string;
  culture: string;
  landmarks: string[];
  areas: ExplorationArea[]; // khu vực khám phá
  unlockFocusMinutes: number; // giữ mốc Focus cũ: 0 / 120 / 300 / 600 / 1200
  discoveryReward: { badge: string; rewardTier: 1 | 2 | 3 | 4 | 5 };
}

// Phần thưởng khám phá lần đầu: chỉ là hạng (rewardTier); số lượng cụ thể do cấu hình economy quyết định.
export const UNLOCK_MILESTONES = [0, 120, 300, 600, 1200] as const;

function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

type AreaTuple = [name: string, ecosystem: EcosystemId];

function def(
  no: number,
  id: string,
  name: string,
  region: ProvinceRegion,
  themeColor: string,
  ecosystems: EcosystemId[],
  terrain: string,
  culture: string,
  landmarks: string[],
  areas: AreaTuple[],
  unlockFocusMinutes: number,
  badge: string
): ProvinceDef {
  const idx = UNLOCK_MILESTONES.indexOf(unlockFocusMinutes as (typeof UNLOCK_MILESTONES)[number]);
  return {
    id,
    no,
    name,
    region,
    emblem: `province_${id}`,
    themeColor,
    ecosystems,
    terrain,
    culture,
    landmarks,
    areas: areas.map(([n, ecosystem]) => ({ id: `${id}__${slug(n)}`, name: n, ecosystem })),
    unlockFocusMinutes,
    discoveryReward: { badge, rewardTier: (idx + 1) as 1 | 2 | 3 | 4 | 5 },
  };
}

export const PROVINCES: ProvinceDef[] = [
  // ===== MIỀN BẮC =====
  def(1, 'ha_noi', 'Hà Nội', 'north', '#C0392B', ['urban_craft', 'river_marsh'],
    'Đồng bằng sông Hồng, nhiều hồ nội đô', 'Thủ đô ngàn năm văn hiến, phố cổ, làng nghề gốm Bát Tràng, võ Vovinam',
    ['Hồ Hoàn Kiếm', 'Văn Miếu', 'Hồ Tây', 'Làng gốm Bát Tràng'],
    [['Hồ Hoàn Kiếm', 'river_marsh'], ['Phố cổ & làng nghề', 'urban_craft'], ['Hồ Tây', 'river_marsh']],
    0, 'Huy hiệu Thăng Long'),
  def(2, 'hai_phong', 'Hải Phòng', 'north', '#E74C3C', ['sea_island', 'river_marsh', 'urban_craft'],
    'Cảng biển, cửa sông Bạch Đằng, đảo Cát Bà (gồm cả Hải Dương cũ)', 'Thành phố hoa phượng đỏ, chọi trâu Đồ Sơn',
    ['Đảo Cát Bà', 'Đồ Sơn', 'Cảng Hải Phòng'],
    [['Đảo Cát Bà', 'sea_island'], ['Đồ Sơn', 'sea_island'], ['Cửa sông Bạch Đằng', 'river_marsh']],
    120, 'Huy hiệu Phượng Đỏ'),
  def(3, 'quang_ninh', 'Quảng Ninh', 'north', '#16A085', ['sea_island', 'cave_heritage', 'tropical_forest'],
    'Vịnh đảo đá vôi, rừng Đông Bắc, vùng than', 'Di sản Vịnh Hạ Long, truyền thống thợ mỏ, Yên Tử',
    ['Vịnh Hạ Long', 'Yên Tử', 'Vùng than Cẩm Phả', 'Đảo Cô Tô'],
    [['Vịnh Hạ Long', 'cave_heritage'], ['Núi Yên Tử', 'tropical_forest'], ['Đảo Cô Tô', 'sea_island']],
    300, 'Huy hiệu Vịnh Di Sản'),
  def(4, 'bac_ninh', 'Bắc Ninh', 'north', '#D35400', ['paddy_plain', 'urban_craft'],
    'Đồng bằng Kinh Bắc (gồm cả Bắc Giang cũ)', 'Dân ca Quan họ, tranh Đông Hồ, chùa Dâu',
    ['Làng Quan họ', 'Tranh Đông Hồ', 'Chùa Dâu'],
    [['Làng Quan họ', 'urban_craft'], ['Đồng lúa Kinh Bắc', 'paddy_plain']],
    120, 'Huy hiệu Liền Anh Liền Chị'),
  def(5, 'hung_yen', 'Hưng Yên', 'north', '#F39C12', ['paddy_plain', 'river_marsh', 'urban_craft'],
    'Đồng bằng châu thổ sông Hồng (gồm cả Thái Bình cũ)', 'Phố Hiến xưa, vườn nhãn, vùng lúa nước',
    ['Phố Hiến', 'Vườn nhãn Hưng Yên', 'Đồng lúa Thái Bình'],
    [['Phố Hiến', 'urban_craft'], ['Vườn nhãn', 'paddy_plain'], ['Đồng lúa châu thổ', 'paddy_plain']],
    120, 'Huy hiệu Nhãn Lồng'),
  def(6, 'ninh_binh', 'Ninh Bình', 'north', '#27AE60', ['cave_heritage', 'paddy_plain', 'river_marsh', 'tropical_forest'],
    'Núi đá vôi, đầm, hang động (gồm cả Hà Nam, Nam Định cũ)', 'Cố đô Hoa Lư, di sản Tràng An, voọc quý Cúc Phương',
    ['Tràng An', 'Tam Cốc – Bích Động', 'Cúc Phương', 'Vân Long'],
    [['Tràng An', 'cave_heritage'], ['Đầm Vân Long', 'river_marsh'], ['Rừng Cúc Phương', 'tropical_forest']],
    120, 'Huy hiệu Cố Đô'),
  def(7, 'phu_tho', 'Phú Thọ', 'north', '#8E44AD', ['highland', 'tropical_forest', 'river_marsh'],
    'Trung du, núi Tam Đảo, vùng Mai Châu (gồm cả Vĩnh Phúc, Hòa Bình cũ)', 'Đất Tổ Hùng Vương, hát Xoan, văn hóa Mường',
    ['Đền Hùng', 'Tam Đảo', 'Mai Châu'],
    [['Đền Hùng', 'tropical_forest'], ['Núi Tam Đảo', 'highland'], ['Thung lũng Mai Châu', 'highland']],
    120, 'Huy hiệu Đất Tổ'),
  def(8, 'thai_nguyen', 'Thái Nguyên', 'north', '#2ECC71', ['highland', 'tropical_forest', 'river_marsh'],
    'Đồi chè trung du, hồ núi (gồm cả Bắc Kạn cũ)', 'Vùng chè Tân Cương, văn hóa Tày – Nùng',
    ['Đồi chè Tân Cương', 'Hồ Núi Cốc', 'Hồ Ba Bể'],
    [['Đồi chè Tân Cương', 'highland'], ['Hồ Núi Cốc', 'river_marsh'], ['Hồ Ba Bể', 'river_marsh']],
    120, 'Huy hiệu Trà Xanh'),
  def(9, 'tuyen_quang', 'Tuyên Quang', 'north', '#7F8C8D', ['highland', 'cave_heritage', 'tropical_forest', 'river_marsh'],
    'Cao nguyên đá, rừng núi phía Bắc (gồm cả Hà Giang cũ)', 'Cao nguyên đá Đồng Văn, văn hóa H’Mông – Dao',
    ['Cao nguyên đá Đồng Văn', 'Cột cờ Lũng Cú', 'Na Hang'],
    [['Cao nguyên đá Đồng Văn', 'cave_heritage'], ['Cột cờ Lũng Cú', 'highland'], ['Hồ Na Hang', 'river_marsh']],
    300, 'Huy hiệu Cao Nguyên Đá'),
  def(10, 'lao_cai', 'Lào Cai', 'north', '#1ABC9C', ['highland', 'tropical_forest', 'paddy_plain'],
    'Dãy Hoàng Liên Sơn, ruộng bậc thang (gồm cả Yên Bái cũ)', 'Sa Pa, chợ phiên vùng cao, ruộng bậc thang Mù Cang Chải',
    ['Fansipan', 'Sa Pa', 'Mù Cang Chải'],
    [['Đỉnh Fansipan', 'highland'], ['Thung lũng Sa Pa', 'highland'], ['Ruộng bậc thang Mù Cang Chải', 'paddy_plain']],
    1200, 'Huy hiệu Nóc Nhà Đông Dương'),
  def(11, 'lai_chau', 'Lai Châu', 'north', '#5DADE2', ['highland', 'tropical_forest'],
    'Núi cao Tây Bắc, cao nguyên Sìn Hồ', 'Văn hóa Thái – H’Mông – Dao vùng biên giới',
    ['Đèo Ô Quy Hồ', 'Cao nguyên Sìn Hồ'],
    [['Đèo Ô Quy Hồ', 'highland'], ['Cao nguyên Sìn Hồ', 'highland']],
    1200, 'Huy hiệu Mây Tây Bắc'),
  def(12, 'dien_bien', 'Điện Biên', 'north', '#E67E22', ['highland', 'paddy_plain', 'river_marsh'],
    'Thung lũng Mường Thanh giữa núi rừng Tây Bắc', 'Chiến trường lịch sử Điện Biên Phủ, văn hóa Thái',
    ['Cánh đồng Mường Thanh', 'Di tích Điện Biên Phủ', 'Hồ Pá Khoang'],
    [['Cánh đồng Mường Thanh', 'paddy_plain'], ['Hồ Pá Khoang', 'river_marsh'], ['Rừng núi Tây Bắc', 'highland']],
    1200, 'Huy hiệu Chiến Thắng'),
  def(13, 'son_la', 'Sơn La', 'north', '#58D68D', ['highland', 'tropical_forest', 'river_marsh'],
    'Cao nguyên Mộc Châu, lòng hồ thủy điện', 'Văn hóa Thái, đồi chè và đồng cỏ Mộc Châu',
    ['Cao nguyên Mộc Châu', 'Hồ Sơn La', 'Tà Xùa'],
    [['Cao nguyên Mộc Châu', 'highland'], ['Lòng hồ Sơn La', 'river_marsh'], ['Sống lưng khủng long Tà Xùa', 'highland']],
    1200, 'Huy hiệu Đồi Mộc Châu'),
  def(14, 'lang_son', 'Lạng Sơn', 'north', '#B9770E', ['highland', 'cave_heritage'],
    'Núi đá vôi vùng Đông Bắc, cửa khẩu biên giới', 'Văn hóa Tày – Nùng, hát Then, chợ Kỳ Lừa',
    ['Động Tam Thanh', 'Núi Mẫu Sơn', 'Thung lũng Bắc Sơn'],
    [['Động Tam Thanh', 'cave_heritage'], ['Núi Mẫu Sơn', 'highland'], ['Thung lũng Bắc Sơn', 'highland']],
    300, 'Huy hiệu Xứ Lạng'),
  def(15, 'cao_bang', 'Cao Bằng', 'north', '#2980B9', ['highland', 'cave_heritage', 'river_marsh'],
    'Núi đá, hang động, thác nước vùng biên', 'Văn hóa Tày – Nùng, di tích Pác Bó',
    ['Thác Bản Giốc', 'Động Ngườm Ngao', 'Hồ Thang Hen'],
    [['Thác Bản Giốc', 'river_marsh'], ['Động Ngườm Ngao', 'cave_heritage'], ['Hồ Thang Hen', 'river_marsh']],
    1200, 'Huy hiệu Thác Biên Giới'),

  // ===== BẮC TRUNG BỘ =====
  def(16, 'thanh_hoa', 'Thanh Hóa', 'north_central', '#C0392B', ['paddy_plain', 'sea_island', 'tropical_forest', 'cave_heritage'],
    'Đồng bằng sông Mã, biển Sầm Sơn, rừng Pù Luông', 'Thành Nhà Hồ di sản, văn hóa Mường – Thái',
    ['Thành Nhà Hồ', 'Sầm Sơn', 'Pù Luông'],
    [['Thành Nhà Hồ', 'cave_heritage'], ['Biển Sầm Sơn', 'sea_island'], ['Rừng Pù Luông', 'tropical_forest']],
    300, 'Huy hiệu Thành Nhà Hồ'),
  def(17, 'nghe_an', 'Nghệ An', 'north_central', '#D4AC0D', ['tropical_forest', 'highland', 'sea_island'],
    'Tỉnh rộng nhất cả nước, rừng Pù Mát, bờ biển Cửa Lò', 'Quê Bác Làng Sen, dân ca Ví Giặm',
    ['Vườn quốc gia Pù Mát', 'Cửa Lò', 'Làng Sen'],
    [['Rừng Pù Mát', 'tropical_forest'], ['Biển Cửa Lò', 'sea_island'], ['Núi rừng miền Tây Nghệ An', 'highland']],
    300, 'Huy hiệu Làng Sen'),
  def(18, 'ha_tinh', 'Hà Tĩnh', 'north_central', '#6E2C00', ['tropical_forest', 'sea_island', 'highland', 'river_marsh'],
    'Dải đất hẹp giữa dãy Trường Sơn và biển', 'Ca trù Cổ Đạm, dân ca Ví Giặm, Ngã ba Đồng Lộc',
    ['Vũ Quang', 'Hồ Kẻ Gỗ', 'Biển Thiên Cầm'],
    [['Rừng Vũ Quang', 'tropical_forest'], ['Hồ Kẻ Gỗ', 'river_marsh'], ['Biển Thiên Cầm', 'sea_island']],
    600, 'Huy hiệu Ngã Ba Đồng Lộc'),
  def(19, 'quang_tri', 'Quảng Trị', 'north_central', '#117A65', ['sea_island', 'cave_heritage', 'tropical_forest'],
    'Dải cát ven biển, hang động Phong Nha (gồm cả Quảng Bình cũ)', 'Địa danh lịch sử Thành cổ Quảng Trị, di sản Phong Nha – Kẻ Bàng',
    ['Phong Nha – Kẻ Bàng', 'Động Thiên Đường', 'Thành cổ Quảng Trị', 'Đảo Cồn Cỏ'],
    [['Phong Nha – Kẻ Bàng', 'cave_heritage'], ['Đồi cát ven biển', 'sea_island'], ['Đảo Cồn Cỏ', 'sea_island']],
    600, 'Huy hiệu Hang Động Kỳ Vĩ'),
  def(20, 'hue', 'Huế', 'north_central', '#8E44AD', ['river_marsh', 'urban_craft', 'sea_island'],
    'Sông Hương, phá Tam Giang, núi Bạch Mã', 'Cố đô Huế, nhã nhạc cung đình, nón lá, ẩm thực cung đình',
    ['Kinh thành Huế', 'Sông Hương', 'Phá Tam Giang', 'Vườn quốc gia Bạch Mã'],
    [['Sông Hương', 'river_marsh'], ['Kinh thành Huế', 'urban_craft'], ['Phá Tam Giang', 'river_marsh']],
    300, 'Huy hiệu Cố Đô Huế'),

  // ===== NAM TRUNG BỘ VÀ TÂY NGUYÊN =====
  def(21, 'da_nang', 'Đà Nẵng', 'south_central_highlands', '#3498DB', ['sea_island', 'urban_craft', 'tropical_forest'],
    'Biển, bán đảo Sơn Trà, núi Bà Nà (gồm cả Quảng Nam cũ)', 'Phố cổ Hội An, làng nghề lồng đèn, thánh địa Mỹ Sơn',
    ['Bà Nà Hills', 'Bán đảo Sơn Trà', 'Phố cổ Hội An', 'Cù Lao Chàm'],
    [['Bán đảo Sơn Trà', 'tropical_forest'], ['Phố cổ Hội An', 'urban_craft'], ['Cù Lao Chàm', 'sea_island']],
    300, 'Huy hiệu Đèn Lồng Hội An'),
  def(22, 'quang_ngai', 'Quảng Ngãi', 'south_central_highlands', '#E59866', ['sea_island', 'highland', 'paddy_plain'],
    'Đồng bằng ven biển, đảo Lý Sơn, núi Ngọc Linh (gồm cả Kon Tum cũ)', 'Văn hóa Sa Huỳnh, mạch nha, đường mía, nghề làm muối',
    ['Đảo Lý Sơn', 'Biển Sa Huỳnh', 'Măng Đen'],
    [['Đảo Lý Sơn', 'sea_island'], ['Cánh đồng muối Sa Huỳnh', 'sea_island'], ['Cao nguyên Măng Đen', 'highland']],
    600, 'Huy hiệu Đảo Tỏi'),
  def(23, 'gia_lai', 'Gia Lai', 'south_central_highlands', '#A04000', ['highland', 'tropical_forest', 'sea_island', 'river_marsh'],
    'Cao nguyên Pleiku, bờ biển Quy Nhơn (gồm cả Bình Định cũ)', 'Cồng chiêng Tây Nguyên, võ Tây Sơn – Bình Định',
    ['Biển Hồ', 'Núi lửa Chư Đăng Ya', 'Eo Gió – Kỳ Co'],
    [['Biển Hồ', 'river_marsh'], ['Núi lửa Chư Đăng Ya', 'highland'], ['Eo Gió – Kỳ Co', 'sea_island']],
    600, 'Huy hiệu Cồng Chiêng'),
  def(24, 'dak_lak', 'Đắk Lắk', 'south_central_highlands', '#6E4B2A', ['highland', 'tropical_forest', 'sea_island', 'river_marsh'],
    'Cao nguyên Buôn Ma Thuột, bờ biển Phú Yên (gồm cả Phú Yên cũ)', 'Thủ phủ cà phê, văn hóa Ê Đê, buôn làng voi',
    ['Hồ Lắk', 'Vườn quốc gia Yok Đôn', 'Gành Đá Đĩa'],
    [['Hồ Lắk', 'river_marsh'], ['Rừng Yok Đôn', 'tropical_forest'], ['Gành Đá Đĩa', 'sea_island']],
    600, 'Huy hiệu Cà Phê Buôn Ma Thuột'),
  def(25, 'khanh_hoa', 'Khánh Hòa', 'south_central_highlands', '#2E86C1', ['sea_island', 'urban_craft', 'tropical_forest'],
    'Vịnh Nha Trang, Vân Phong, bờ cát Ninh Thuận (gồm cả Ninh Thuận cũ)', 'Tháp Bà Ponagar, văn hóa Chăm, nghề làm muối và nho',
    ['Vịnh Nha Trang', 'Tháp Bà Ponagar', 'Vịnh Vĩnh Hy', 'Đồng muối Hòn Khói'],
    [['Vịnh Nha Trang', 'sea_island'], ['Tháp Bà Ponagar', 'urban_craft'], ['Vịnh Vĩnh Hy', 'sea_island']],
    600, 'Huy hiệu Vịnh Ngọc'),
  def(26, 'lam_dong', 'Lâm Đồng', 'south_central_highlands', '#E91E63', ['highland', 'tropical_forest', 'sea_island'],
    'Cao nguyên Lâm Viên, Đà Lạt, đồi cát Mũi Né (gồm cả Đắk Nông, Bình Thuận cũ)', 'Xứ hoa Đà Lạt, văn hóa K’Ho – Mạ, đặc sản hồng treo gió',
    ['Đà Lạt', 'Hồ Xuân Hương', 'Núi Langbiang', 'Mũi Né'],
    [['Đà Lạt', 'highland'], ['Núi Langbiang', 'highland'], ['Mũi Né', 'sea_island'], ['Thác Tà Đùng', 'tropical_forest']],
    600, 'Huy hiệu Xứ Hoa'),

  // ===== NAM BỘ =====
  def(27, 'tp_ho_chi_minh', 'Thành phố Hồ Chí Minh', 'south', '#C0392B', ['urban_craft', 'mangrove', 'sea_island'],
    'Đô thị lớn, rừng ngập mặn Cần Giờ, Côn Đảo (gồm cả Bà Rịa – Vũng Tàu, Bình Dương cũ)', 'Sài Gòn năng động, ẩm thực đường phố, chợ Bến Thành',
    ['Chợ Bến Thành', 'Dinh Độc Lập', 'Rừng ngập mặn Cần Giờ', 'Côn Đảo'],
    [['Phố đi bộ & chợ Bến Thành', 'urban_craft'], ['Rừng ngập mặn Cần Giờ', 'mangrove'], ['Côn Đảo', 'sea_island']],
    300, 'Huy hiệu Hòn Ngọc Viễn Đông'),
  def(28, 'dong_nai', 'Đồng Nai', 'south', '#2D8A4B', ['tropical_forest', 'river_marsh', 'paddy_plain'],
    'Rừng Nam Cát Tiên, hồ Trị An, đồi điều (gồm cả Bình Phước cũ)', 'Vựa điều, văn hóa S’Tiêng, vùng trái cây',
    ['Vườn quốc gia Cát Tiên', 'Hồ Trị An', 'Núi Bà Rá'],
    [['Rừng Cát Tiên', 'tropical_forest'], ['Hồ Trị An', 'river_marsh'], ['Đồi điều Bình Phước', 'tropical_forest']],
    300, 'Huy hiệu Rừng Cát Tiên'),
  def(29, 'tay_ninh', 'Tây Ninh', 'south', '#F1C40F', ['tropical_forest', 'paddy_plain', 'river_marsh'],
    'Núi Bà Đen, hồ Dầu Tiếng, đồng bằng (gồm cả Long An cũ)', 'Tòa Thánh Cao Đài, muối ớt Tây Ninh, bánh tráng',
    ['Núi Bà Đen', 'Hồ Dầu Tiếng', 'Tòa Thánh Cao Đài'],
    [['Núi Bà Đen', 'tropical_forest'], ['Hồ Dầu Tiếng', 'river_marsh'], ['Đồng lúa Long An', 'paddy_plain']],
    600, 'Huy hiệu Muối Tây Ninh'),
  def(30, 'can_tho', 'Cần Thơ', 'south', '#EB984E', ['river_marsh', 'paddy_plain', 'mangrove'],
    'Trung tâm đồng bằng sông Cửu Long, sông ngòi chằng chịt (gồm cả Sóc Trăng, Hậu Giang cũ)', 'Chợ nổi Cái Răng, chùa Khmer, đờn ca tài tử',
    ['Chợ nổi Cái Răng', 'Bến Ninh Kiều', 'Chùa Dơi', 'Lung Ngọc Hoàng'],
    [['Chợ nổi Cái Răng', 'river_marsh'], ['Vườn cò Lung Ngọc Hoàng', 'river_marsh'], ['Ruộng lúa Hậu Giang', 'paddy_plain']],
    300, 'Huy hiệu Chợ Nổi'),
  def(31, 'vinh_long', 'Vĩnh Long', 'south', '#52BE80', ['river_marsh', 'paddy_plain', 'mangrove'],
    'Cù lao sông Tiền – sông Hậu, vườn dừa ven biển (gồm cả Bến Tre, Trà Vinh cũ)', 'Miệt vườn, vườn dừa, văn hóa Khmer Trà Vinh',
    ['Cù lao An Bình', 'Vườn dừa Bến Tre', 'Ao Bà Om'],
    [['Cù lao An Bình', 'river_marsh'], ['Vườn dừa', 'paddy_plain'], ['Rừng ngập mặn ven biển', 'mangrove']],
    600, 'Huy hiệu Miệt Vườn'),
  def(32, 'dong_thap', 'Đồng Tháp', 'south', '#EC407A', ['river_marsh', 'paddy_plain', 'urban_craft'],
    'Vùng trũng Đồng Tháp Mười, đầm sen, vườn cây ăn trái (gồm cả Tiền Giang cũ)', 'Làng hoa Sa Đéc, sen hồng, vườn trái cây Vĩnh Kim',
    ['Vườn quốc gia Tràm Chim', 'Làng hoa Sa Đéc', 'Vườn trái cây Vĩnh Kim'],
    [['Tràm Chim', 'river_marsh'], ['Làng hoa Sa Đéc', 'urban_craft'], ['Vườn trái cây Vĩnh Kim', 'paddy_plain']],
    600, 'Huy hiệu Sen Hồng'),
  def(33, 'an_giang', 'An Giang', 'south', '#AF7AC5', ['river_marsh', 'paddy_plain', 'sea_island', 'highland'],
    'Vùng Bảy Núi, rừng tràm, đảo Phú Quốc, Hà Tiên (gồm cả Kiên Giang cũ)', 'Hội Bà Chúa Xứ, nước mắm và hồ tiêu Phú Quốc, văn hóa Chăm – Khmer – Hoa',
    ['Núi Cấm', 'Rừng tràm Trà Sư', 'Phú Quốc', 'Hà Tiên'],
    [['Núi Cấm', 'highland'], ['Rừng tràm Trà Sư', 'river_marsh'], ['Đảo Phú Quốc', 'sea_island']],
    600, 'Huy hiệu Đảo Ngọc'),
  def(34, 'ca_mau', 'Cà Mau', 'south', '#1E8449', ['mangrove', 'river_marsh', 'sea_island'],
    'Mũi đất cực Nam, rừng ngập mặn, rừng tràm U Minh (gồm cả Bạc Liêu cũ)', 'Đờn ca tài tử, nghề làm muối, mắm và mật ong rừng U Minh',
    ['Mũi Cà Mau', 'Vườn quốc gia U Minh Hạ', 'Đồng muối Bạc Liêu', 'Vườn chim Bạc Liêu'],
    [['Đất Mũi', 'mangrove'], ['Rừng tràm U Minh Hạ', 'river_marsh'], ['Đồng muối Bạc Liêu', 'sea_island']],
    600, 'Huy hiệu Đất Mũi'),
];

export const PROVINCE_BY_ID: Record<string, ProvinceDef> = Object.fromEntries(
  PROVINCES.map((p) => [p.id, p])
);

export function getProvince(id: string): ProvinceDef {
  const p = PROVINCE_BY_ID[id];
  if (!p) throw new Error(`Không tìm thấy tỉnh/thành: ${id}`);
  return p;
}
