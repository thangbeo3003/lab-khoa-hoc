// KẾ HOẠCH TỰ KIỂM bài Nhóm halogen (CHEM10-05), cho bộ kiểm trong trang (src/kiem/tu_kiem.js). Chuyển từ tools/nghiem_thu_halogen.py và nghiem_thu_thuc_te.py.
// Mỗi bước: danh sách việc như học sinh làm. Chữ = chữ đầu của nút ('=' ở đầu: khớp nguyên chữ). Hàm (P) => ghi chú lỗi hoặc null, P là bộ điều khiển trang.
const KEY = 'lab_khoa_hoc:h10_nhom_halogen';
const data = (P, key = KEY) => { try { return JSON.parse(P.win.localStorage.getItem(key)).data || {}; } catch (e) { return {}; } };

// Bước 1: chọn một thẻ bàn
const theBan = async (P) => { const b = P.doc.querySelector('.lk-blist button'); if (!b) return 'KHÔNG có thẻ bàn để chọn'; b.click(); await P.idle(120); return null; };
// Đặt số giọt ở việc đang sáng
const soGiot = (n) => async (P) => { const i = P.doc.querySelector('.lk-pstep.is-next input[type=text], .lk-pstep.is-next input[type=number]'); if (!i) return 'KHÔNG thấy ô số giọt'; i.value = n; i.dispatchEvent(new P.win.Event('input', { bubbles: true })); i.dispatchEvent(new P.win.Event('change', { bubbles: true })); await P.pump(12); return null; };
// Bước 9 (sát hạch): thử đủ 9 ô, suy nhãn ba ống từ kết quả đã ghi, chọn nhãn rồi bấm Chấm
const satHach = async (P) => {
  for (let k = 0; k < 9; k++) { const b = [...P.doc.querySelectorAll('.hg-exam button')].find((x) => !x.disabled); if (!b) break; b.click(); await P.idle(45); }
  const rows = (data(P).rows || {})[8] || [], lab = {};
  for (const id of ['tRef', 'tBr', 'tI']) { const r = rows.filter((x) => x.tubeId === id); lab[id] = r.some((x) => x.chem === 'Br2' && x.kind === 'reaction') ? 'KI' : r.some((x) => x.chem === 'Cl2' && x.kind === 'reaction') ? 'NaBr' : 'NaCl'; }
  const sel = [...P.doc.querySelectorAll('.lk-panel select')]; if (sel.length < 3) return 'KHÔNG thấy đủ ba ô chọn nhãn';
  ['tRef', 'tBr', 'tI'].forEach((id, i) => { sel[i].value = lab[id]; sel[i].dispatchEvent(new P.win.Event('change', { bubbles: true })); });
  await P.pump(15); const bad = await P.click('Chấm'); return bad || null;
};

export const PLAN = {
  1: [theBan],
  2: ['Nối ống: bình cầu', 'Nối ống: bình rửa', 'Nối ống: bình thu', 'Bật / tắt quạt', 'Nhỏ chậm', 'Mở khoá phễu', 'Làm lại: khoá phễu', 'Nhỏ nhanh', 'Mở khoá phễu'],
  3: ['Lấy 2 mL NaBr vào ống đối', 'Lấy 2 mL NaBr vào ống thí', 'Nhỏ 20 giọt', 'Nhỏ nước cất vào ống đối'],
  4: ['Lấy 2 mL KI vào ống đối', 'Lấy 2 mL KI vào ống thí', 'Nhỏ 20 giọt', 'Nhỏ nước cất vào ống đối', 'Nhỏ hồ tinh bột', 'Làm lại: đổ', 'Lấy 2 mL KI vào ống đối', 'Lấy 2 mL KI vào ống thí', soGiot(60), 'Nhỏ 60 giọt'],
  5: ['Lấy 2 mL nước cất', 'Lấy 2 mL KI', 'Lấy 2 mL NaCl', 'Nhỏ 20 giọt', 'Nhỏ 20 giọt', 'Nhỏ nước Br₂ vào ống so màu'],
  6: ['Lấy 2 mL nước cất', 'Lấy 2 mL NaBr', 'Lấy 2 mL NaCl', 'Nhỏ 20 giọt', 'Nhỏ 20 giọt', 'Nhỏ nước I₂ vào ống so màu', '=Cl₂', '=Br₂', '=I₂'],
  7: ['Xem cặp Cl₂', 'Xem cặp I₂'],
  8: ['Nhấc cốc NaOH', 'Mở khoá phễu', 'Nhấc cốc NaOH'],
  9: [satHach],
};

// Mode Thực tế (6 phần). Phần 5: nhỏ KI, hồ tinh bột, chọn ống chuẩn gần mẫu nhất (đọc lượng clo ẩn để biết đáp án), chọn Đạt hay Không đạt, Kiểm tra.
const chonChuan = async (P) => {
  const s = data(P, KEY + '_thuc_te').sample, std = [0.1, 0.2, 0.5, 1.0, 2.0], best = s != null ? std.reduce((a, v) => (Math.abs(v - s) < Math.abs(a - s) ? v : a)) : 0.5;
  const bad = [await P.click(best.toFixed(1).replace('.', ',') + ' mg/L'), await P.click(s != null && s >= 0.2 && s <= 1.0 ? 'Đạt' : 'Không đạt'), await P.click('Kiểm tra')].filter(Boolean);
  return bad.length ? bad.join('; ') : null;
};
const traLoi = async (P) => {
  const bad = []; if (await P.click('B.')) { const b2 = await P.click('B '); if (b2) bad.push('không chọn được đáp án B'); }
  const box = P.doc.querySelector('.lk-card input[type=text], .lk-card input:not([type])'); if (!box) bad.push('KHÔNG thấy ô tính'); else { box.value = '1,79'; box.dispatchEvent(new P.win.Event('input', { bubbles: true })); box.dispatchEvent(new P.win.Event('change', { bubbles: true })); }
  const k = await P.click('Kiểm tra'); if (k) bad.push(k); return bad.length ? bad.join('; ') : null;
};
export const PLAN_THUC_TE = { 1: [], 2: ['A.'], 3: ['Xem nguồn'], 4: [], 5: ['Nhỏ dung dịch KI', 'Nhỏ hồ tinh bột', chonChuan], 6: [traLoi] };
