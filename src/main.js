import { createShell } from './shell/shell.js';

const root = document.getElementById('app');
if (/[?&]film=1/.test(location.search)) { window.__FILM = true; document.documentElement.classList.add('film'); }
// Mặc định mở bài mẫu bản 1 (11 bước). Thêm ?v=2 để mở bản 2 đang dựng: một bàn 3D 4 trạm, 10 bước (LUONG_1_BAI_HOC.md mục 2).
const V2 = /[?&]v=2(?!\d)/.test(location.search); // chấp nhận cả khi link dính ký tự thừa ở cuối (ví dụ ?v=2' do chép kèm dấu nháy)
// ?v=3: bản 3 (20/11), một phòng lab 4 bàn, mỗi bàn một bộ thí nghiệm đầy đủ, tay làm trên dụng cụ (LUONG_1_BAI_HOC.md mục 2.21 đến 2.24).
const V3 = /[?&]v=3(?!\d)/.test(location.search);
// ?bai=<mã bài>: mở bài theo mã của danh mục (src/catalog/hoa.js). Không có ?bai= thì mọi thứ như cũ.
const BAI = {
  'BIO11-23': './lessons/s11_tuan_hoan/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'BIO11-20': './lessons/s11_tieu_hoa/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'BIO11-21': './lessons/s11_ho_hap/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'BIO11-50': './lessons/s11_quan_he/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'BIO11-05': './lessons/s11_cam_ung/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'BIO11-26': './lessons/s11_bai_tiet/lesson.js', /* bản chạy thử sân khấu Vật mẫu, chưa lên menu */
  'CHEM12-22': './lessons/h12_dien_di/lesson.js',
  'CHEM12-14': './lessons/h12_saccharose/lesson.js',
  'CHEM11-13': './lessons/h11_nitrogen/lesson.js',
  'CHEM12-27': './lessons/h12_cao_su/lesson.js',
  'CHEM12-26': './lessons/h12_polymer/lesson.js',
  'CHEM10-16': './lessons/h10_lien_ket_h/lesson.js',
  'CHEM12-50': './lessons/h12_hinh_hoc_phuc/lesson.js',
  'CHEM11-26': './lessons/h11_dong_phan/lesson.js',
  'CHEM10-15': './lessons/h10_sigma_pi/lesson.js',
  'CHEM10-29': './lessons/h10_octet/lesson.js',
  'CHEM10-01': './lessons/h10_cau_hinh_e/lesson.js',
  'CHEM12-39': './lessons/h12_hop_kim/lesson.js',
  'CHEM12-31': './lessons/h12_mang_kim_loai/lesson.js',
  'PHY12-04': './lessons/v12_cam_ung/lesson.js', /* bản chạy thử sa bàn Vật lí đầu tiên (24/12), chưa lên menu */
  'CHEM10-04': './lessons/h10_toc_do_phan_ung_03/lesson.js', 'CHEM12-03':'./lessons/h12_an_mon/lesson.js', 'CHEM11-16': './lessons/h11_mua_acid/lesson.js', 'CHEM10-08': './lessons/h10_khoi_pho_ke/lesson.js', 'CHEM10-02': './lessons/h10_lien_ket_ion/lesson.js','CHEM12-38': './lessons/h12_nhiet_luyen/lesson.js', 'CHEM10-05': new URLSearchParams(location.search).get('ban') === 'b' ? './lessons/h10_halogen_ban/lesson.js' /* đợt 09: Halogen dựng lại hình chuẩn B, xem bằng &ban=b; bài cũ giữ làm mẫu */ : './lessons/h10_nhom_halogen/lesson.js', 'CHEM11-04': './lessons/h11_ammonia/lesson.js', /* đợt 01 Antigravity (04/12): */ 'CHEM10-25': './lessons/h10_halide_bac_nitrat/lesson.js', 'CHEM12-12': './lessons/h12_glucose/lesson.js', 'CHEM12-21': './lessons/h12_amine/lesson.js', 'CHEM11-42': './lessons/h11_phenol/lesson.js', 'CHEM12-05': './lessons/h12_phuc_chat/lesson.js', /* đợt 02 (05/12): */ 'CHEM11-35': './lessons/h11_arene/lesson.js', 'CHEM11-36': './lessons/h11_dan_xuat_halogen/lesson.js', 'CHEM11-27': './lessons/h11_alkane/lesson.js', 'CHEM10-12': './lessons/h10_oxide_chu_ki_3/lesson.js', /* đợt 03 (05/12): */ 'CHEM11-43': './lessons/h11_trang_bac/lesson.js', 'CHEM12-07': './lessons/h12_thuy_phan_ester/lesson.js', 'CHEM10-17': './lessons/h10_fe_oxi_hoa_khu/lesson.js', 'CHEM12-24': './lessons/h12_protein/lesson.js', 'CHEM12-35': './lessons/h12_kim_loai_muoi/lesson.js', /* đợt 04 (05/12): */ 'CHEM11-01': './lessons/h11_can_bang_no2/lesson.js', 'CHEM12-15': './lessons/h12_thuy_phan_tinh_bot/lesson.js', 'CHEM11-47': './lessons/h11_ester_hoa/lesson.js', /* đợt 05 (05/12): */ 'CHEM11-03': './lessons/h11_h2so4_dac/lesson.js', 'CHEM10-03': './lessons/h10_nhiet_luong_ke/lesson.js', 'CHEM12-08': './lessons/h12_xa_phong_hoa/lesson.js', /* đợt 06 (06/12): */ 'CHEM11-02': './lessons/h11_chuan_do_acid_base/lesson.js', 'CHEM12-48': './lessons/h12_chuan_do_fe_kmno4/lesson.js', 'CHEM12-02': './lessons/h12_dien_phan/lesson.js', 'CHEM12-01': './lessons/h12_pin_galvani/lesson.js', 'CHEM12-46': './lessons/h12_nuoc_cung/lesson.js', 'CHEM12-04': './lessons/h12_mau_ngon_lua/lesson.js', 'CHEM11-20': './lessons/h11_sulfur_chay/lesson.js', 'CHEM11-32': './lessons/h11_acetylene/lesson.js', 'CHEM11-05': './lessons/h11_chung_cat_chiet/lesson.js', 'CHEM10-10': './lessons/h10_xu_huong_chu_ki/lesson.js', /* đợt 08 (06/12): */ 'CHEM10-34': './lessons/h10_on_tap_halide/lesson.js', 'CHEM10-31': './lessons/h10_on_tap_oxi_hoa_khu/lesson.js', 'CHEM12-52': './lessons/h12_on_tap_ester_xa_phong/lesson.js', 'CHEM12-57': './lessons/h12_on_tap_day_hoat_dong/lesson.js', 'CHEM12-56': './lessons/h12_on_tap_pin_dien_phan/lesson.js', 'CHEM12-59': './lessons/h12_on_tap_ion_chuyen_tiep/lesson.js', 'CHEM12-53': './lessons/h12_on_tap_carbohydrate/lesson.js', 'CHEM11-54': './lessons/h11_on_tap_carbonyl_acid/lesson.js', 'CHEM12-58': './lessons/h12_on_tap_nhom_ia_iia/lesson.js', 'CHEM11-50': './lessons/h11_on_tap_phan_bon/lesson.js', 'CHEM11-52': './lessons/h11_on_tap_hydrocarbon/lesson.js', 'CHEM11-53': './lessons/h11_on_tap_ancol_phenol/lesson.js', 'CHEM12-54': './lessons/h12_on_tap_amin_protein/lesson.js', 'CHEM11-40': './lessons/h11_alcohol/lesson.js', /* đợt 09 (08/12): */ 'CHEM10-07': './lessons/h10_thomson_rutherford/lesson.js' }[new URLSearchParams(location.search).get('bai')] || null;
// &mode=thuc-te (26/11): mở nhiệm vụ Thực tế của bài (khuôn flat/thuc_te.js) thay cho bài học, cùng khung trang; bài chưa có nhiệm vụ thì như cũ.
const THUC_TE = new URLSearchParams(location.search).get('mode') === 'thuc-te' ? { 'CHEM10-05': './lessons/h10_nhom_halogen/thuc_te.js', 'CHEM11-04': './lessons/h11_ammonia/thuc_te.js' }[new URLSearchParams(location.search).get('bai')] || null : null;
// Kiểu chữ IBM Plex (chủ chốt 21/11) cho bản 3 và các bài mở bằng ?bai=; bản 1 đóng băng, bản 2 giữ nguyên.
if (V3 || BAI) { const fs = document.createElement('script'); fs.src = './src/free/ds_font.js'; document.head.appendChild(fs); }
try {
  const { meta, steps, createLesson, MIX } = await import(THUC_TE ? THUC_TE : BAI ? BAI : V3 ? './lessons/h10_toc_do_phan_ung_03/lesson.js' : V2 ? './lessons/h10_toc_do_phan_ung_02/lesson.js' : './lessons/h10_toc_do_phan_ung_01/lesson.js');
  if (meta.book) document.title = `${meta.title} · Lab Khoa Học`; // tab trình duyệt mang tên bài đang mở (bài có meta.book: bản 3 và các bài mở bằng ?bai=)
  const shell = createShell(root, { meta, steps });
  // Khung 5 vùng theo DEFINE_UX_BAI_HOC.md: MẶC ĐỊNH cho bài có khai MIX trong giáo án (chủ 29/11: "đẩy vào link này luôn"). Thêm &ux=cu để xem khung cũ. Bài chưa khai MIX: như cũ.
  // Trang Thực tế của bài có khai MIX: mở trong cùng khung 5 vùng (một màn của phần Vận dụng); lộ trình, câu hỏi chính và tên bài lấy từ giáo án của bài.
  const BAI_GA = THUC_TE && BAI ? await import(BAI.replace('lesson.js', 'giao_an.js')).catch(() => null) : null;
  const UX_MIX = !!(MIX || (BAI_GA && BAI_GA.MIX)) && new URLSearchParams(location.search).get('ux') !== 'cu';
  shell.uxMix = UX_MIX;
  const lesson = createLesson(shell);
  shell.attach(lesson);
  if (UX_MIX) (await import('./shell/mix.js')).applyMix(root, shell, lesson, MIX ? { meta, steps, MIX } : { meta: BAI_GA.meta, steps, MIX: BAI_GA.MIX, thucTe: true });
  window.__lab = { shell, lesson };
} catch (err) {
  console.error(err);
  root.innerHTML = `<p style="padding:24px">Không mở được phòng thí nghiệm 3D trên máy này. Lỗi: ${String(err && err.message || err)}</p>`;
}
