/* MÀN SA BÀN THUỶ ĐIỆN HOÀ BÌNH của bài PHY12-04 (bản 4, 24/12/2026 · SA_BAN_PHY12_04/DE_SA_BAN_PHY12_04.md mục 11).
   Phần nối dùng chung ở kit/man_sa_ban.js (dự đoán trước, chạy lượt, bảng việc, máy kiểm). Tệp này chỉ khai phần riêng của bài: tám việc, câu dự đoán,
   chữ của thẻ Hướng dẫn và bảng Tham số. Phạm vi theo sa bàn của bài PHY12-04 bên STEMLabs (cửa van, mực hồ, số cặp cực, hoà lưới, công suất); lời văn tự viết. Số lấy từ mo_hinh.js. */
import { taoManSaBan } from '../../kit/man_sa_ban.js';
import { BUOC, COT } from './giao_an.js';
import { chayToMay, khoaLuot, capCucCan, MUC_CAP_CUC, MUC_CUA_VAN, MUC_HO, MUC_TO_MAY, TAN_SO_LUOI_HZ, TOC_DO_TUA_BIN, CAP_CUC_THAT, SO_TO_MAY, CONG_SUAT_TO_MW, DIEN_AP_KV,
  CUA_SO_HZ, VUOT_TOC, MUC_HA_LUU, Q_MAX, ETA_TUA_BIN, ETA_MAY_PHAT } from './mo_hinh.js';

export const I_TD = 0;
const THOI_GIAN_CHAY_S = 5.0; /* s thật cho một lượt (CD9 ≤ 6,0 s) */
const so = (v, n = 1) => v.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });
const hz = (f) => so(f, f < 10 ? 2 : 1);
const mw = (p) => so(p, 0) + ' MW';
const DOAN = [['nhanh', 'Cho rôto quay nhanh hơn nhiều'], ['cuc', 'Lắp rôto có nhiều cặp cực'], ['ho', 'Nâng mực nước hồ']];
const KHUNG = { vao: 'Toàn cảnh', may: 'Tổ máy 1' };
const LOI_MON = {
  dap: `Đập giữ nước hồ ở trên cao. Mỗi tổ máy có một cửa nhận nước và một đường ống áp lực riêng: ${SO_TO_MAY} tổ máy, ${SO_TO_MAY} đường ống. Mở cửa van rộng hơn thì nước xuống tua bin nhiều hơn. Cọc thuỷ chí trong hồ cho biết mực nước.`,
  tba: `Máy phát cho điện áp ${so(DIEN_AP_KV, 2)} kV. Trạm biến áp tăng điện áp lên để giảm hao phí trên đường dây.`,
  luoi: `Mọi nhà máy nối chung một lưới điện nên phải phát cùng tần số ${TAN_SO_LUOI_HZ} Hz.`,
  tp: 'Thành phố nhận điện từ lưới. Càng nhiều tổ máy phát công suất, càng nhiều cửa sổ sáng đèn.',
};
const cau = (NM) => ({ cuaVan: NM.cuaVan, mucHo: NM.mucHo, capCuc: NM.capCuc, hoaLuoi: !!NM.hoaLuoi, soTo: NM.soTo });
const diKhung = (api, k) => { if (api.chay || api.NM.khung === k) return; api.NM.khung = k; api.veGoc(); api.luu(); api.rerender(); };
function moVo(api, v = !api.NM.moVo) { if (api.chay) return; const NM = api.NM; NM.moVo = v; NM.khung = v ? 'may' : 'vao'; if (v) api.xongViec('mo'); api.veGoc(); api.luu(); api.rerender(); }
function datMuc(api, muc) { if (api.chay) return; Object.assign(api.NM, muc); api.veGoc(); api.luu(); api.rerender(); }
const chuLuot = (NM) => `cửa van ${NM.cuaVan} % · ${NM.capCuc} cặp cực` + (NM.hoaLuoi ? ' · hoà lưới' : '') + (NM.soTo > 1 ? ` · ${NM.soTo} tổ` : '') + (NM.mucHo !== MUC_HO[0] ? ` · hồ ${NM.mucHo} m` : '');

function loiLuot(r) {
  if (r.n === 0) return 'Cửa van đóng: không có nước qua tua bin, rôto đứng yên.';
  if (r.noiLuoi) return `Máy cắt đóng khi tần số vào ${TAN_SO_LUOI_HZ} ± ${so(CUA_SO_HZ)} Hz. Từ lúc đó lưới giữ rôto ở ${so(r.n, 0)} vòng/phút; cửa van ${r.cuaVan} % cho ${mw(r.pDien)} mỗi tổ` + (r.soTo > 1 ? `, ${r.soTo} tổ là ${mw(r.pTong)}.` : '.');
  if (r.vuotToc) return `Rôto lên tới ${so(r.n, 0)} vòng/phút, quá ngưỡng vượt tốc ${so(VUOT_TOC, 0)} vòng/phút. ` + (r.hoaLuoi ? `Rôto ${r.capCuc} cặp cực phải quay ${so(r.nDongBo, 0)} vòng/phút mới đủ ${TAN_SO_LUOI_HZ} Hz nên không hoà lưới được.` : 'Chưa nối lưới thì mở thêm cửa van là rôto quay nhanh thêm.');
  if (r.choHoa) return `Lệnh hoà lưới đã gài nhưng máy cắt chưa đóng: tần số mới ${hz(r.f)} Hz, chưa vào ${TAN_SO_LUOI_HZ} ± ${so(CUA_SO_HZ)} Hz.`;
  if (r.dung50) return `Đúng ${TAN_SO_LUOI_HZ} Hz: ${r.soCuc} cực lần lượt đi qua cuộn dây, mỗi vòng quay cho ${r.capCuc} chu kì. Máy cắt còn mở nên chưa có điện lên lưới.`;
  return r.f < TAN_SO_LUOI_HZ ? `Rôto quay ${so(r.n, 0)} vòng/phút, ${r.capCuc} cặp cực: mới được ${hz(r.f)} Hz, chưa bằng tần số lưới ${TAN_SO_LUOI_HZ} Hz.`
    : `Rôto quay ${so(r.n, 0)} vòng/phút: tần số tới ${hz(r.f)} Hz, vượt tần số lưới ${TAN_SO_LUOI_HZ} Hz.`;
}

const CAU_HINH = {
  iBuoc: I_TD,
  khoa: 'td4',
  macDinh: () => ({ cuaVan: 30, mucHo: MUC_HO[0], capCuc: CAP_CUC_THAT, hoaLuoi: false, soTo: 1, moVo: false, khung: 'vao' }),
  viec: [
    ['mo', 'Mở tổ máy 1: tìm tua bin trong buồng xoắn ở tầng dưới, rôto và stato ở tầng trên'],
    ['van30', 'Mở cửa van 30 %, chạy tổ máy, đọc tốc độ và tần số'],
    ['nam50', `Chỉnh cửa van để tần số đúng ${TAN_SO_LUOI_HZ} Hz`],
    ['cuc', 'Giữ tốc độ đó, thử rôto ít cặp cực hơn'],
    ['hoa', 'Gài hoà lưới rồi chạy: máy cắt đóng, điện ra trạm biến áp'],
    ['tai', 'Đã nối lưới, mở cửa van 100 %: xem tốc độ và công suất'],
    ['tam', `Chạy đủ ${SO_TO_MAY} tổ máy, đọc tổng công suất`],
    ['kho', `Mùa khô: hạ mực hồ còn ${MUC_HO[1]} m, so tổng công suất`],
  ],
  doan: { hoi: `Dự đoán trước khi chạy: tua bin nước chỉ quay khoảng ${TOC_DO_TUA_BIN} vòng/phút. Muốn dòng điện đủ ${TAN_SO_LUOI_HZ} Hz thì nhà máy làm gì?`, nhan: 'Dự đoán cách đạt 50 Hz', luaChon: DOAN },
  thoiGianChay: THOI_GIAN_CHAY_S,
  tinh: (NM) => { const { nTheoT, ...r } = chayToMay(cau(NM)); return r; }, /* bỏ hàm n(t): kết quả phải ghi được vào bộ nhớ trình duyệt */
  khoaLuot: (NM) => khoaLuot(cau(NM)),
  taoView: (host, action) => import('./thuy_dien.js').then(async (V) => V.createView(host, action, { nhaMay: await V.taiThuyDien() })),
  trangThai: (NM, x) => ({ ...cau(NM), moVo: NM.moVo, khung: NM.khung, ...x }),
  sauLuot(r, api) {
    const viec = [];
    if (r.cuaVan === 30) viec.push('van30');
    if (r.dung50) viec.push('nam50');
    if (r.capCuc !== CAP_CUC_THAT && r.n > 0) viec.push('cuc');
    if (r.noiLuoi) viec.push('hoa');
    if (r.noiLuoi && r.cuaVan === 100) viec.push('tai');
    if (r.noiLuoi && r.cuaVan === 100 && r.soTo === SO_TO_MAY) viec.push('tam');
    if (r.noiLuoi && r.soTo === SO_TO_MAY && r.mucHo === MUC_HO[1]) viec.push('kho');
    return { viec,
      dong: { key: khoaLuot(r), capCuc: r.capCuc, dat: r.dung50, noi: r.noiLuoi, f: r.f,
        tdVan: `${r.cuaVan} %` + (r.mucHo !== MUC_HO[0] ? ` · hồ ${r.mucHo} m` : ''),
        tdCuc: `${r.capCuc} cặp`,
        tdToc: so(r.n, 0) + (r.vuotToc ? ' · vượt tốc' : ''),
        tdTanSo: hz(r.f) + (r.dung50 ? ' · đạt' : ' · chưa đạt'),
        tdCongSuat: r.noiLuoi ? `${so(r.pTong, 0)} (${r.soTo} tổ)` : '0 · chưa nối lưới' },
      loi: loiLuot(r) };
  },
  action(id, api) {
    const NM = api.NM;
    if (id === 'may') { if (NM.moVo && NM.khung !== 'may' && !api.chay) diKhung(api, 'may'); else moVo(api); } /* vỏ đang mở mà đứng xa: chạm là tới gần; đang ở gần: chạm là đóng vỏ, về toàn cảnh */
    else if (id === 'dk') api.chayLuot();
    else if (LOI_MON[id]) api.toast(LOI_MON[id]);
  },
  nutGoc(api) {
    const { NM, h } = api, cham = (mau, chu) => h('span', {}, h('i', { style: 'background:' + mau }), chu);
    return [
      NM.khung !== 'vao' && h('button', { class: 'lk-btn', type: 'button', onclick: () => diKhung(api, 'vao') }, '‹ Toàn cảnh'),
      NM.khung === 'may' && NM.moVo && h('span', { style: 'flex-basis:100%;height:0' }),
      NM.khung === 'may' && NM.moVo && h('div', { class: 'nm-giai' }, cham('#d9432f', 'cực N'), cham('#2f6fe0', 'cực S'), cham('#c8792a', 'cuộn dây stato'), cham('#ffd24a', 'đèn báo suất điện động'), cham('#3b9ee8', 'nước: buồng xoắn, ống hút')),
    ];
  },
  chuGoc: { text: () => 'Hình quay chậm hơn thật · cực từ vẽ to hơn thật · stato vẽ 16 cuộn dây, ít hơn thật', hien: (NM) => NM.khung === 'may' && NM.moVo },
  the: {
    buoc: BUOC,
    tienTrinh: 'Dự đoán → Vận hành tổ máy → Kết luận',
    mauCham: '#6254f4',
    noi: (api) => api.h('span', {}, api.h('b', { text: 'Thuỷ điện Hoà Bình. ' }),
      `Tổ máy làm đúng việc của nam châm và cuộn dây: rôto mang cực từ quay bên trong các cuộn dây của stato, từ thông qua cuộn dây biến thiên nên sinh ra suất điện động cảm ứng. Nước hồ qua cửa van, theo ống áp lực vào buồng xoắn, đẩy bánh công tác của tua bin rồi theo ống hút ra kênh xả. Tua bin và rôto chung một trục. Nhà máy có ${SO_TO_MAY} tổ máy như vậy, mỗi tổ ${CONG_SUAT_TO_MW} MW.`),
    loiDoan(api) {
      const xong = api.dongBang().some((r) => r.dat), chon = DOAN.find(([k]) => k === api.NM.doan)[1];
      return `Em đã dự đoán: ${chon}.` + (xong ? (api.NM.doan === 'cuc' ? ' Khớp với kết quả.' : ` Kết quả cho thấy nhà máy dùng rôto ${CAP_CUC_THAT} cặp cực, tua bin chỉ cần quay ${TOC_DO_TUA_BIN} vòng/phút.`) : '');
    },
    ketLuan(api) {
      const { h } = api, p = capCucCan(TOC_DO_TUA_BIN), goc = { cuaVan: 100, mucHo: MUC_HO[0], capCuc: CAP_CUC_THAT, hoaLuoi: true, soTo: SO_TO_MAY };
      const day = chayToMay(goc), kho = chayToMay({ ...goc, mucHo: MUC_HO[1] }), mot = chayToMay({ ...goc, capCuc: 1, cuaVan: 50, hoaLuoi: false, soTo: 1 });
      return [
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: `Mỗi cặp cực đi qua cuộn dây cho một chu kì của dòng điện, nên f = p·n/60 (n tính bằng vòng/phút). Tua bin quay ${TOC_DO_TUA_BIN} vòng/phút nên cần p = 60 · ${TAN_SO_LUOI_HZ} : ${TOC_DO_TUA_BIN} = ${p} cặp cực, tức ${day.soCuc} cực. Tốc độ góc của rôto ω = ${so(day.omega)} rad/s.` })),
        h('ul', { class: 'lk-ideas' },
          h('li', { text: `Rôto 1 cặp cực quay ${TOC_DO_TUA_BIN} vòng/phút chỉ cho ${hz(mot.f)} Hz. Muốn ${TAN_SO_LUOI_HZ} Hz nó phải quay 3 000 vòng/phút, trong khi tổ máy này vượt tốc từ ${so(VUOT_TOC, 0)} vòng/phút.` }),
          h('li', { text: `Chưa nối lưới, mở cửa van rộng hơn thì rôto quay nhanh hơn. Đã nối lưới, lưới giữ rôto ở ${TOC_DO_TUA_BIN} vòng/phút; mở thêm cửa van chỉ làm công suất tăng.` }),
          h('li', { text: `Công suất P = η·ρ·g·Q·H. Hồ ${MUC_HO[0]} m, hạ lưu ${MUC_HA_LUU} m: H = ${day.H} m, ${SO_TO_MAY} tổ máy phát khoảng ${mw(day.pTong)}. Mùa khô hồ còn ${MUC_HO[1]} m: H = ${kho.H} m, còn khoảng ${mw(kho.pTong)}.` }),
          h('li', { class: 'is-without', text: `Sai tần số thì không nối được vào lưới: mọi nhà máy trên lưới phải phát cùng ${TAN_SO_LUOI_HZ} Hz.` })),
      ];
    },
  },
  bang(panelHost, cols, api) {
    const { h, seg } = api, cells = [0, 1, 2].map(() => api.vcard()), big = h('b'), run = h('button', { class: 'lk-btn is-pri', type: 'button', onclick: api.chayLuot }, 'Chạy tổ máy');
    const list = api.dongBang(), dau = { tdVan: 'Cửa van', tdCuc: 'Rôto', tdToc: 'Vòng/phút', tdTanSo: 'f (Hz)', tdCongSuat: 'P (MW)' }; /* đầu cột gọn cho cột hẹp; tên đủ ở tab Số liệu */
    const gon = (k, v) => (k === 'tdTanSo' ? v.replace(' · chưa đạt', '').replace(' · đạt', ' ✓') : k === 'tdCongSuat' ? v.replace(' · chưa nối lưới', '') : v);
    panelHost.append(
      h('div', { class: 'lk-ph' }, h('b', { text: 'Bảng điều khiển' }), h('span', { text: 'Chạm thiết bị trên sa bàn, hoặc bấm ở đây' })),
      h('div', { class: 'lk-read' }, h('span', { text: 'Tần số dòng điện (tính)' }), h('div', {}, big, h('em', { text: `Hz · lưới điện ${TAN_SO_LUOI_HZ}` }))),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      h('div', { class: 'nm-ctl' },
        seg('Cửa van (%)', MUC_CUA_VAN, 'cuaVan', (v) => String(v)),
        seg('Số cặp cực của rôto', MUC_CAP_CUC, 'capCuc', (v) => String(v)),
        seg('Hoà lưới', [false, true], 'hoaLuoi', (v) => (v ? 'Gài' : 'Chưa gài')),
        seg('Số tổ máy chạy', MUC_TO_MAY, 'soTo', (v) => String(v)),
        seg('Mực nước hồ (m)', MUC_HO, 'mucHo', (v) => String(v)),
        seg('Mặt cắt tổ máy 1', [false, true], 'moVo', (v) => (v ? 'Mở' : 'Đóng'), (v) => moVo(api, v)),
        seg('Đứng xem', ['vao', 'may'], 'khung', (v) => KHUNG[v], (v) => diKhung(api, v)),
        run),
      h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả (mỗi dòng một lượt chạy)' }),
        list.length ? h('table', { class: 'lk-table nm-bang' }, h('thead', {}, h('tr', {}, COT.map((k) => h('th', { text: dau[k] })))), h('tbody', {}, list.map((r) => h('tr', {}, COT.map((k) => h('td', { text: gon(k, r[k] || '—') }))))))
          : h('p', { class: 'lk-msg', text: 'Chưa có lượt nào. Chọn dự đoán rồi bấm Chạy tổ máy.' })),
      h('p', { class: 'nm-note', text: `Nguồn số (bài PHY12-04 của STEMLabs): ${TOC_DO_TUA_BIN} vòng/phút, ${CAP_CUC_THAT} cặp cực, ${TAN_SO_LUOI_HZ} Hz, ${SO_TO_MAY} tổ × ${CONG_SUAT_TO_MW} MW, ${so(DIEN_AP_KV, 2)} kV. Lưu lượng ${Q_MAX} m³/s mỗi tổ, hạ lưu ${MUC_HA_LUU} m, hiệu suất ${so(ETA_TUA_BIN, 2)} và ${so(ETA_MAY_PHAT, 2)} là số tính của bài bên đó, chưa kiểm với nhà máy. Các mức đặt trên bảng là số bài đặt.` }),
    );
    return { cells, big, run, runChu: 'Chạy tổ máy' };
  },
  docSo(ui, api) {
    const r = api.chay ? null : api.ketQua(), NM = api.NM;
    ui.big.textContent = r ? hz(r.f) : '—';
    ui.cells[0].set('Tốc độ rôto', r ? so(r.n, 0) + ' vòng/phút' : '—');
    ui.cells[1].set('Cột nước H · lưu lượng Q', `${NM.mucHo - MUC_HA_LUU} m · ${so((NM.cuaVan / 100) * Q_MAX, 0)} m³/s`);
    ui.cells[2].set('Công suất lên lưới', r ? (r.noiLuoi ? mw(r.pTong) : 'chưa nối lưới') : '—');
  },
  cols: {
    tdVan: ['Cửa van, mực hồ', (r) => r.tdVan],
    tdCuc: ['Rôto', (r) => r.tdCuc],
    tdToc: ['Tốc độ rôto (vòng/phút)', (r) => r.tdToc],
    tdTanSo: ['Tần số (Hz)', (r) => r.tdTanSo],
    tdCongSuat: ['Công suất lên lưới (MW)', (r) => r.tdCongSuat],
  },
  nextAction(api) {
    const NM = api.NM, V = NM.viec, day = MUC_HO[0], dat = (chu, muc) => ({ label: chu, act: () => datMuc(api, muc) });
    if (!V.mo) return { label: 'Mở tổ máy 1 (xem mặt cắt)', act: () => moVo(api, true) };
    if (!api.luotNay()) return { label: `Chạy tổ máy · ${chuLuot(NM)}`, act: api.chayLuot };
    if (!V.van30) return dat('Đặt cửa van 30 %', { cuaVan: 30, capCuc: CAP_CUC_THAT, hoaLuoi: false, mucHo: day });
    if (!V.nam50) return { label: `Tìm độ mở cửa van cho đúng ${TAN_SO_LUOI_HZ} Hz ở bảng Tham số`, disabled: true };
    if (!V.cuc) return dat('Lắp rôto 1 cặp cực, giữ cửa van 50 %', { cuaVan: 50, capCuc: 1, hoaLuoi: false, mucHo: day });
    if (!V.hoa) return dat('Lắp lại 24 cặp cực, gài hoà lưới', { cuaVan: 50, capCuc: CAP_CUC_THAT, hoaLuoi: true, mucHo: day });
    if (!V.tai) return dat('Mở cửa van 100 % (đang gài hoà lưới)', { cuaVan: 100, capCuc: CAP_CUC_THAT, hoaLuoi: true, mucHo: day });
    if (!V.tam) return dat(`Chạy đủ ${SO_TO_MAY} tổ máy`, { cuaVan: 100, capCuc: CAP_CUC_THAT, hoaLuoi: true, soTo: SO_TO_MAY, mucHo: day });
    if (!V.kho) return dat(`Mùa khô: mực hồ ${MUC_HO[1]} m`, { cuaVan: 100, capCuc: CAP_CUC_THAT, hoaLuoi: true, soTo: SO_TO_MAY, mucHo: MUC_HO[1] });
    return null;
  },
  loi: { tai: 'Đang tải sa bàn Thuỷ điện Hoà Bình…', hong: 'Không tải được sa bàn thuỷ điện. Tải lại trang rồi thử lại.', xong: 'Xong màn Thuỷ điện Hoà Bình: mở thẻ Hướng dẫn để đọc kết luận.' },
};
export const taoManThuyDien = (ctx) => taoManSaBan(ctx, CAU_HINH);
