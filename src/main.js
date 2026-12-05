import { createShell } from './shell/shell.js';

const root = document.getElementById('app');
if (/[?&]film=1/.test(location.search)) { window.__FILM = true; document.documentElement.classList.add('film'); }
// Mặc định mở bài mẫu bản 1 (11 bước). Thêm ?v=2 để mở bản 2 đang dựng: một bàn 3D 4 trạm, 10 bước (LUONG_1_BAI_HOC.md mục 2).
const V2 = /[?&]v=2(?!\d)/.test(location.search); // chấp nhận cả khi link dính ký tự thừa ở cuối (ví dụ ?v=2' do chép kèm dấu nháy)
// ?v=3: bản 3 (20/11), một phòng lab 4 bàn, mỗi bàn một bộ thí nghiệm đầy đủ, tay làm trên dụng cụ (LUONG_1_BAI_HOC.md mục 2.21 đến 2.24).
const V3 = /[?&]v=3(?!\d)/.test(location.search);
// ?bai=<mã bài>: mở bài theo mã của danh mục (src/catalog/hoa.js). Không có ?bai= thì mọi thứ như cũ.
const BAI = { 'CHEM10-04': './lessons/h10_toc_do_phan_ung_03/lesson.js', 'CHEM11-35': './lessons/h11_arene/lesson.js', 'CHEM11-27': './lessons/h11_alkane/lesson.js', 'CHEM12-21': './lessons/h12_amine/lesson.js', 'CHEM11-42': './lessons/h11_phenol/lesson.js', 'CHEM11-36': './lessons/h11_dan_xuat_halogen/lesson.js', 'CHEM12-03':'./lessons/h12_an_mon/lesson.js', 'CHEM11-16': './lessons/h11_mua_acid/lesson.js', 'CHEM10-08': './lessons/h10_khoi_pho_ke/lesson.js', 'CHEM12-38': './lessons/h12_nhiet_luyen/lesson.js', 'CHEM10-05': './lessons/h10_nhom_halogen/lesson.js', 'CHEM11-04': './lessons/h11_ammonia/lesson.js' }[new URLSearchParams(location.search).get('bai')] || null;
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
