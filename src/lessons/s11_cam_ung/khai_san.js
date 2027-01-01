// BẢN KHAI SÂN KHẤU của bài BIO11-05 cho bộ máy Vật mẫu (kit/vat_mau): bảy vật, mảnh có tên, chất liệu, hạt. ba_dang và cung có nhịp (K.nhip): chạm rồi co lại. 2D và 3D cùng đọc tệp này.
import { MAT_NA } from './mat_na.js';
import { HAT, SO } from './mo_hinh.js';
import { CHU_KI, MOC, hinhThe, the } from './chu_ki.js';
import { taoHatCamUng, TUYEN, KHUNG, D } from './hat.js';
const m = (ten, viec, at, mau, minh_hoa) => ({ ten, viec, at, mau, ...(minh_hoa ? { minh_hoa: true } : {}) });
export const MANH = {
  ba_dang: {
    tt_than: m('Thuỷ tức', 'Sống dưới nước, thân mềm, bị chạm thì co lại.', [0.232, 0.494], '#b4b864', 1), tt_luoi: m('Lưới thần kinh', 'Các neuron nối nhau thành lưới khắp cơ thể.', [0.244, 0.344], '#e8b83c', 1),
    cc_dau: m('Đầu châu chấu', 'Có hạch não, hạch lớn nhất.', [0.114, 0.608], '#c87838'), cc_than: m('Thân châu chấu', 'Chia thành nhiều đốt.', [0.40, 0.632], '#b06830'), cc_canh: m('Cánh châu chấu', 'Che lưng và để bay.', [0.40, 0.600], '#8a5a3a'), cc_chan: m('Chân bị chạm', 'Hạch ở ngực điều khiển chân này.', [0.212, 0.714], '#c87030'), cc_chuoi: m('Chuỗi hạch', 'Mỗi hạch điều khiển một vùng cơ thể.', [0.300, 0.665], '#e8b83c', 1),
    ng_da: m('Thân người, nhìn từ sau', 'Có xương sống che chở tuỷ sống.', [0.796, 0.474], '#d0987c'), ng_nao: m('Não', 'Trung ương thần kinh, xử lí thông tin.', [0.760, 0.224], '#d88a80'), ng_day: m('Tuỷ sống và dây thần kinh', 'Tuỷ sống là trung ương. Các dây nối nó với cơ thể.', [0.764, 0.400], '#e8b83c', 1), que: m('Que chạm', 'Dùng để chạm nhẹ vào con vật.', [0.256, 0.752], '#9cc8e0', 1),
  },
  neuron: {
    nr_than: m('Thân neuron', 'Chứa nhân, nuôi cả tế bào.', [0.240, 0.422], '#e08a50', 1), nr_nhanh: m('Sợi nhánh', 'Nhận tín hiệu, đưa về thân.', [0.130, 0.372], '#e08a50', 1), nr_nhan: m('Nhân', 'Điều khiển hoạt động của tế bào.', [0.220, 0.390], '#8a4a94', 1), nr_truc: m('Sợi trục', 'Dẫn xung từ thân ra xa.', [0.282, 0.388], '#e8b83c', 1), nr_bao: m('Bao myelin', 'Bọc cách điện quanh sợi trục.', [0.422, 0.380], '#d8d2be', 1),
    nr_eo: m('Eo Ranvier', 'Chỗ hở, xung chỉ xuất hiện ở đây.', [0.388, 0.376], '#f08a3c', 1), nr_chuy: m('Chuỳ synapse', 'Truyền tín hiệu sang tế bào khác.', [0.860, 0.396], '#e08a50', 1), nr_tran: m('Sợi không có bao myelin', 'Xung phải lan qua từng đoạn màng.', [0.500, 0.654], '#e8b83c', 1),
  },
  synapse: {
    sn_chuy: m('Chuỳ synapse', 'Đầu tận cùng của sợi trục.', [0.448, 0.208], '#e8a878', 1), sn_tui: m('Túi chứa acetylcholine', 'Giữ sẵn chất trung gian hoá học.', [0.640, 0.384], '#7cb0e8', 1), sn_ti: m('Ti thể', 'Cung cấp năng lượng.', [0.398, 0.340], '#d0604c', 1), sn_kenh: m('Kênh Ca²⁺', 'Mở khi xung tới, cho Ca²⁺ vào.', [0.740, 0.460], '#5cb870', 1),
    sn_sau: m('Tế bào sau synapse', 'Nhận tín hiệu. Có thể là neuron, cơ hoặc tuyến.', [0.432, 0.760], '#c07890', 1), sn_thu: m('Thụ thể', 'Acetylcholine gắn vào đây thì Na⁺ đi vào.', [0.484, 0.606], '#5cb870', 1), sn_enzim: m('Enzyme trong khe', 'Phân huỷ acetylcholine sau khi dùng xong.', [0.274, 0.582], '#a070d0', 1),
  },
  cung: {
    tay_da: m('Da ở tay', 'Có thụ thể nhận ra gai đâm.', [0.330, 0.500], '#d0987c'), tay_co: m('Cơ cánh tay', 'Bộ phận đáp ứng: co lại thì tay rụt lên.', [0.424, 0.310], '#c4483c', 1), tay_xuong: m('Xương cánh tay', 'Chỗ bám của cơ.', [0.436, 0.284], '#dcd0a8', 1), gai: m('Cây có gai', 'Gai đâm vào da là kích thích.', [0.138, 0.742], '#5c9c48', 1),
    day_cg: m('Dây cảm giác', 'Đưa xung từ da về tuỷ sống.', [0.535, 0.284], '#4c94e8', 1), hach: m('Hạch gai', 'Chứa thân của neuron cảm giác.', [0.636, 0.340], '#4c94e8', 1), tuy_trang: m('Chất trắng của tuỷ sống', 'Gồm các sợi trục có bao myelin.', [0.674, 0.466], '#dcd2b8', 1), tuy_xam: m('Chất xám của tuỷ sống', 'Trung ương: nơi xử lí và ra lệnh.', [0.842, 0.516], '#b87c78', 1),
    nr_tg: m('Neuron trung gian', 'Nối neuron cảm giác với neuron vận động.', [0.746, 0.464], '#5cc060', 1), day_vd: m('Dây vận động', 'Đưa lệnh từ tuỷ sống ra cơ.', [0.575, 0.455], '#f08030', 1), day_len: m('Đường lên não', 'Đưa tin lên não, lúc đó ta thấy đau.', [0.910, 0.260], '#a878e8', 1),
  },
  mat: {
    mt_hoa: m('Bông hoa', 'Vật mà mắt đang nhìn.', [0.126, 0.384], '#e04048', 1), mt_la: m('Cuống và lá hoa', 'Ánh sáng từ hoa đi vào mắt.', [0.144, 0.550], '#5c9c48', 1), mt_cung: m('Màng cứng', 'Lớp trắng bên ngoài, che chở cầu mắt.', [0.380, 0.300], '#d8d0c8', 1), mt_giac: m('Giác mạc', 'Lớp trong suốt phía trước, cho ánh sáng vào.', [0.328, 0.494], '#8cc0dc', 1), mt_mach: m('Màng mạch', 'Có mạch máu nuôi mắt.', [0.468, 0.338], '#8c4038', 1),
    mt_vong: m('Võng mạc', 'Có tế bào que, tế bào nón nhận ánh sáng.', [0.554, 0.374], '#e8905c', 1), mt_mau: m('Mạch máu nuôi võng mạc', 'Đưa máu tới võng mạc.', [0.700, 0.558], '#a83028', 1), mt_mong: m('Mống mắt', 'Đổi cỡ đồng tử, chỉnh lượng ánh sáng vào.', [0.404, 0.420], '#5c94b8', 1), mt_mi: m('Cơ thể mi', 'Làm thuỷ tinh thể phồng lên hoặc dẹt đi.', [0.432, 0.354], '#8c4038', 1), mt_the: m('Thuỷ tinh thể', 'Hội tụ ánh sáng lên võng mạc.', [0.452, 0.492], '#e8d88c', 1), mt_day: m('Dây thần kinh thị giác', 'Đưa xung từ mắt lên não.', [0.850, 0.575], '#e8b83c', 1), mt_co: m('Cơ vận động mắt', 'Đưa mắt liếc các hướng.', [0.670, 0.286], '#c4483c', 1),
  },
  tai: {
    ta_vanh: m('Vành tai và ống tai', 'Hứng âm thanh, dẫn vào trong.', [0.254, 0.438], '#d08a70'), ta_xuong: m('Xương quanh tai', 'Che chở phần bên trong.', [0.708, 0.648], '#c8bca0'), ta_nhi: m('Màng nhĩ', 'Màng mỏng, rung lên khi âm thanh tới.', [0.566, 0.460], '#f0b8a0', 1), ta_xt: m('Chuỗi xương tai', 'Ba xương nhỏ, truyền rung động vào ốc tai.', [0.594, 0.426], '#e0d4ac', 1),
    ta_oc: m('Ốc tai', 'Tế bào có lông ở đây đổi rung động thành xung.', [0.784, 0.452], '#a070d8', 1), ta_bk: m('Ống bán khuyên', 'Nhận biết đầu quay, giúp giữ thăng bằng.', [0.660, 0.370], '#4cb0bc', 1), ta_day: m('Dây thần kinh', 'Đưa xung từ tai lên não.', [0.864, 0.398], '#e8b83c', 1),
  },
  nao: {
    no_truoc: m('Đại não', 'Nơi ta nghĩ, nhớ, học.', [0.420, 0.200], '#d88a80'), no_nhin: m('Vùng thị giác', 'Nhận xung từ mắt.', [0.856, 0.442], '#4c94d8'), no_nghe: m('Vùng thính giác', 'Nhận xung từ tai.', [0.560, 0.460], '#e8a830'), no_vi: m('Vùng vị giác', 'Nhận xung từ lưỡi.', [0.375, 0.430], '#5cb85c'), no_tieu: m('Tiểu não', 'Giữ thăng bằng, phối hợp động tác.', [0.734, 0.716], '#b8685c', 1), no_than: m('Thân não', 'Điều khiển nhịp thở, nhịp tim và nhiều phản xạ bẩm sinh.', [0.586, 0.764], '#d8ccb0', 1),
    no_lk: m('Đường nối mới', 'Hình thành khi hai vùng nhiều lần cùng hoạt động.', [0.450, 0.390], '#ffc830', 1), no_tuyen: m('Tuyến nước bọt', 'Bộ phận đáp ứng: tiết nước bọt.', [0.198, 0.740], '#e8b088', 1),
  },
};
const loai = (o) => Object.fromEntries(Object.entries(o).flatMap(([l, ds]) => ds.map((i) => [i, l])));
/* loaiMo, MO_SO phải trùng MANH, MO_SO trong tools/cam_ung_chung.py (ảnh 2D render từ đó); phép thử dev/vat_mau_loai_mo.test.py cam_ung_chung */
const LOAI = {
  ba_dang: loai({ thuy_tuc: ['tt_than'], tk: ['tt_luoi', 'cc_chuoi', 'ng_day'], goc: ['cc_dau', 'cc_than', 'cc_canh', 'cc_chan'], da: ['ng_da'], nao: ['ng_nao'], que: ['que'] }), neuron: loai({ than_nr: ['nr_than', 'nr_nhanh', 'nr_chuy'], nhan: ['nr_nhan'], truc: ['nr_truc', 'nr_tran'], myelin: ['nr_bao'], eo: ['nr_eo'] }),
  synapse: loai({ mang_tb: ['sn_chuy'], tui: ['sn_tui'], ti_the: ['sn_ti'], thu_the: ['sn_kenh', 'sn_thu'], mang_sau: ['sn_sau'], enzim: ['sn_enzim'] }), cung: loai({ da: ['tay_da'], co: ['tay_co'], xuong: ['tay_xuong'], cay_gai: ['gai'], tk_xanh: ['day_cg', 'hach'], chat_trang: ['tuy_trang'], chat_xam: ['tuy_xam'], tk_luc: ['nr_tg'], tk_cam: ['day_vd'], tk_tim: ['day_len'] }),
  mat: loai({ hoa: ['mt_hoa'], cay_gai: ['mt_la'], cung_mac: ['mt_cung'], giac_mac: ['mt_giac'], mang_mach: ['mt_mach', 'mt_mi'], vong_mac: ['mt_vong'], mach_nho: ['mt_mau'], mong_mat: ['mt_mong'], the: ['mt_the'], tk: ['mt_day'], co: ['mt_co'] }), tai: loai({ goc_tai: ['ta_vanh', 'ta_xuong'], mang_nhi: ['ta_nhi'], xuong: ['ta_xt'], oc_tai: ['ta_oc'], ban_khuyen: ['ta_bk'], tk: ['ta_day'] }),
  nao: loai({ nao: ['no_truoc'], nao_nhin: ['no_nhin'], nao_nghe: ['no_nghe'], nao_vi: ['no_vi'], tieu_nao: ['no_tieu'], chat_trang: ['no_than'], tk_moi: ['no_lk'], tuyen: ['no_tuyen'] }),
};
const ms = (nham, L, uot) => ({ nham, to: 0, L, ...(uot != null ? { uot } : {}) });
const MO_SO = {
  thuy_tuc: ms(0.34, 0.40), tk: ms(0.34, 0.50, 0.4), goc: ms(0.36, 0.22), goc_tai: ms(0.52, 0.30, 0.15), da: ms(0.50, 0.34, 0.22), nao: ms(0.34, 0.26, 0.5), que: ms(0.20, 0.55), than_nr: ms(0.36, 0.32), nhan: ms(0.36, 0.10), truc: ms(0.34, 0.50), myelin: ms(0.32, 0.60, 0.4), eo: ms(0.34, 0.30),
  mang_tb: ms(0.34, 0.40), tui: ms(0.30, 0.40), ti_the: ms(0.36, 0.16), mang_sau: ms(0.36, 0.26), thu_the: ms(0.32, 0.28), enzim: ms(0.34, 0.24), co: ms(0.44, 0.10, 0.45), xuong: ms(0.48, 0.62, 0.25), cay_gai: ms(0.46, 0.20, 0.15), tk_xanh: ms(0.34, 0.26), chat_trang: ms(0.40, 0.60, 0.35), chat_xam: ms(0.42, 0.26, 0.35), tk_luc: ms(0.34, 0.36), tk_cam: ms(0.34, 0.26), tk_tim: ms(0.34, 0.24),
  hoa: ms(0.40, 0.12, 0.2), cung_mac: ms(0.32, 0.64), giac_mac: ms(0.16, 0.55), mang_mach: ms(0.38, 0.06), vong_mac: ms(0.34, 0.30), mach_nho: ms(0.32, 0.05), mong_mat: ms(0.30, 0.18), the: ms(0.16, 0.62), mang_nhi: ms(0.26, 0.54), oc_tai: ms(0.32, 0.24), ban_khuyen: ms(0.32, 0.30), nao_nhin: ms(0.34, 0.24, 0.5), nao_nghe: ms(0.34, 0.38, 0.5), nao_vi: ms(0.34, 0.32, 0.5), tieu_nao: ms(0.36, 0.22), tk_moi: ms(0.30, 0.55), tuyen: ms(0.34, 0.38),
};
/* vùng nhìn: tâm (u, v), bề rộng và cao so với ảnh 2D, ôm sát phần cần nhìn; 3D và 2D cùng đọc */
const EO = D.neuron.nhay[4], V = (u, v, w, h) => ({ u, v, w, h });
const VUNG = { ba_dang: { ca: V(0.5, 0.5, 0.92, 0.66), tt: V(0.24, 0.345, 0.34, 0.35), cc: V(0.277, 0.690, 0.50, 0.30), ng: V(0.76, 0.5, 0.42, 0.64) }, neuron: { ca: V(0.49, 0.5, 0.92, 0.52), eo: V(EO[0] + 0.030, EO[1] - 0.024, 0.165, 0.145) }, synapse: { ca: V(0.5, 0.5, 0.92, 0.74) }, cung: { ca: V(0.5, 0.5, 0.92, 0.66) }, mat: { ca: V(0.5, 0.5, 0.92, 0.50) }, tai: { ca: V(0.5, 0.5, 0.92, 0.61) }, nao: { ca: V(0.5, 0.5, 0.92, 0.88) } };
const CO_HAT = { ba_dang: 0.62, neuron: 0.9, synapse: 0.9, cung: 0.85, mat: 0.85, tai: 0.75, nao: 0.95 };
const vungCua = (v, S) => VUNG[v][S.vung] || VUNG[v].ca;
export const K = {
  nha: new URL('../../../assets/models/s11_cam_ung/', import.meta.url), vat: ['ba_dang', 'neuron', 'synapse', 'cung', 'mat', 'tai', 'nao'], MANH, MAT_NA, KHUNG, RA: 0, TUYEN,
  toaDo: (v, u, w, y = 0) => [(u - 0.5) * KHUNG, (0.5 - w) * KHUNG + MAT_NA[v].cao / 2, -y],
  loaiMo: (v, id) => LOAI[v][id], MO_SO, coVan: () => true, chiDan: true, khit: { ben: 0 }, dongHo: { CHU_KI, MOC, hinhThe }, nhip: ['ba_dang', 'cung'], nhipSac: 0.25, the,
  /* ba con nằm sát nhau: xem gần con nào chỉ hiện con đó; xem eo Ranvier chỉ hiện sợi đó */
  chiVung: (v, S) => (v === 'ba_dang' ? { tt: [0, 0, 0.5, 0.54], cc: [0, 0.545, 0.515, 1], ng: [0.515, 0, 1, 1] }[S.vung] : v === 'neuron' && S.vung === 'eo' ? [EO[0] - 0.2, EO[1] - 0.032, EO[0] + 0.3, EO[1] + 0.036] : null) || null,
  trongKhiChay: () => false, phu: { nao: ['no_lk'] }, an: (v, id, S) => id === 'no_lk' && (!S.hoc || S.hoc === 'truoc'), ngSau: 1, /* mọi đường chạy đều nằm ở mặt nhìn thấy: 2D vẽ hạt trước hình, khớp 3D */
  khung3d: (v, S = {}) => { const q = vungCua(v, S); return { dx: (q.u - 0.5) * KHUNG, dy: (0.5 - q.v) * KHUNG, w: q.w * KHUNG, h: q.h * KHUNG }; },
  khung2d: (v, S = {}) => ({ ...vungCua(v, S) }),
  /* con: 'tt' | 'cc' | 'ng' (con vật bị chạm) · dien: 'nghi' | 'khu' | 'tai' · thuoc: 'thuong' | 'bot' · hong: khâu hỏng · hoc: giai đoạn học */
  bien: () => ({ con: null, dien: null, thuoc: null, hong: null, hoc: null, vung: null }),
  hatToiDa: 260, taoHat: (T, toiDa, tong, v, S) => taoHatCamUng(v, S, toiDa), mauHat: (k) => HAT[k].mau, hinhHat: (k, S) => ({ hinh: HAT[k].hinh, to: HAT[k].to * (CO_HAT[S?.hien?.[0]] || 1) * (S?.vung === 'eo' ? 0.42 : S?.vung === 'tt' || S?.vung === 'cc' ? 0.62 : 1) }),
};
/* dòng ghi công mẫu CC BY, hiện ở bảng phải và trong NGUON.md */
export const GHI_CONG = { ba_dang: ['YPM ENT.626825 Orthoptera: Melanoplus spretus', 'yalepeabodymuseum', 'ab4aa9214bc64fa593441e28d749a10c'], ba_dang_2: ['Male Body', 'Dessen', '15a422001834483c9750ce6117d59cc1'], ba_dang_3: ['Brain', 'cvallance01', 'c973679113d740cb80d0b65f07ad17dc'], cung: ['Male Body', 'o0i0o', 'c27d1cf59678408399ae36e7141f228c'], tai: ['Ear anatomy', 'maryswet9', 'da5b25e8ef0245658d573f3e44fc8eba'], nao: ['Brain', 'cvallance01', 'c973679113d740cb80d0b65f07ad17dc'] };
export { SO };
