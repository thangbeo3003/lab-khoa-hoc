// CHUẨN CHẤT LIỆU 3D DÙNG CHUNG cho CẢ Lab 1 và Lab 2, mọi sân khấu (bàn thí nghiệm, sa bàn, mô hình hạt). Define: DEFINE_CHAT_LIEU.md (chủ 27/11: "define chuẩn kiểu chất liệu vậy liệu nhé").
// Đối chiếu sa bàn Haber của Lab-SML (27/11): mọi thiết bị dựng bằng mã từ MỘT bảng chất liệu, không dán ảnh chụp lên khối 3D. Ảnh chụp chỉ dùng ở bản 2D.
// Dùng: import { vatLieu } from '../../kit/chat_lieu.js'; const M = vatLieu(); add(g, geo, M.son) …  · Tên chất liệu là VAI TRÒ, không phải màu: đổi bảng ở đây thì mọi bài đổi theo.
// Đồ thuỷ tinh và chất lỏng của bàn thí nghiệm vẫn dùng kit/materials.js (glassMat, liquidMat): chuẩn này không thay chúng, chỉ ghi lại thông số ở define.
import * as T from 'three';
import { vanSon, vanKimLoai } from './khoi_tu_anh.js';

// Bảng chất liệu: [màu, độ nhám, độ kim loại, có vân sơn bẩn nhẹ]. Thứ tự từ sáng tới tối, rồi tới màu nhấn.
export const BANG = {
  son:      ['#eceae4', 0.55, 0.10, true],  // sơn trắng ngà: thân thiết bị, tháp, bồn, tủ
  son2:     ['#e3e7e8', 0.60, 0.10, true],  // sơn xám nhạt: bình khí, bộ trao đổi nhiệt, vỏ phụ
  betong:   ['#c4c0b7', 0.92, 0.00, false], // bê tông: bệ, móng
  sonToi:   ['#8d9296', 0.55, 0.30, false], // sơn xám tối: thùng, hộp kĩ thuật
  thep:     ['#878d93', 0.45, 0.60, false], // thép: ống nhánh, trục, mặt bích, bu lông lớn
  toi:      ['#3e4348', 0.60, 0.40, false], // xám đậm: chân, bệ máy, khung đỡ
  vang:     ['#d6a42a', 0.55, 0.20, false], // vàng an toàn: CHỈ lan can, thang, sàn thao tác, tay nắm
  xanh:     ['#3d6590', 0.45, 0.30, true],  // nhấn xanh trầm: động cơ điện
  luc:      ['#6c8a77', 0.50, 0.25, true],  // nhấn lục trầm: bơm, khối máy nén
  do:       ['#b3473c', 0.60, 0.00, false], // nhấn đỏ trầm: tay van, chỏm bình H₂, nút dừng
  dong:     ['#b08d48', 0.40, 0.70, false], // đồng thau: viền đồng hồ, khớp nối nhỏ
  kinhToi:  ['#33454f', 0.15, 0.30, false], // kính quan sát tối (ống thuỷ, cửa sổ máy)
  matBan:   ['#24282d', 0.62, 0.05, false], // mặt bàn thí nghiệm epoxy đen mờ (03/12, bàn 3D theo lớp; thêm vai, các vai cũ không đổi)
};
// BÀN THÍ NGHIỆM 3D DỰNG BẰNG MÃ (03/12, DEFINE_CHAT_LIEU mục 7: bàn 3D Tốc độ phản ứng): các hàm dựng món dùng chung (kit/room.js, labware*.js) vẫn tô màu PAL như cũ;
// bàn bật chuẩn chất liệu thì bộ máy (kit/labset.js) đổi từng khối đặc sang vai dưới đây theo đúng màu PAL nó đang mang. Màu không có trong bảng (cao su, nắp lọ màu nhấn,
// sứ, bấc, nhãn, thuỷ tinh, chất lỏng, lửa, mô hình Blender) giữ nguyên. Halogen, Lab 2 không bật nên không đổi.
export const VAI_THEO_MAU = {
  '1b1e21': 'matBan', 'f5f6f7': 'son', 'dde1e4': 'son2', '2a2d31': 'toi', 'b9c0c7': 'thep', '30343a': 'toi', 'f1f2f3': 'son', /* PAL: mặt bàn, thân tủ, cánh tủ, chân bệ, inox, thép sẫm, nhựa trắng */
  '565d66': 'sonToi', '6f777f': 'sonToi', '3a3f45': 'toi', /* lòng chậu, giá ống nhựa xám đậm */
  'd9bd8f': 'thep', /* kẹp ống nghiệm gỗ của giá kẹp → kẹp thép (giá kẹp là khối thép, bảng chưa có vai gỗ) */
};
export function doiChatLieu(root, M, bo = () => false) {
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || bo(o)) return;
    const doi = (m) => { if (!m || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.transparent || m.map || (m.emissive && m.emissive.getHex())) return m; const vai = VAI_THEO_MAU[m.color.getHexString()]; if (!vai || !M[vai]) return m; n++; return M[vai]; };
    o.material = Array.isArray(o.material) ? o.material.map(doi) : doi(o.material);
  });
  return n;
}
// Ánh sáng và không khí của sân khấu có cảnh (sa bàn): đọc ở kit/boi_canh.js và lessons/*/sa_ban.js
export const ANH_SANG = { phoiSang: 0.98, moiTruong: 0.75, suong: '#f3f2f0', dat: '#ece8e1', troi: ['#bfd9ff', '#dce9ff', '#f2f6ff'] };
// Màu theo chức năng (không dùng cho thân máy): ống công nghệ, ống phụ trợ, ống tuần hoàn, núm đang cho chỉnh
export const CHUC_NANG = { ongCongNghe: '#3b7bff', ongPhuTro: '#13b8c6', ongTuanHoan: '#e07b2a', numChinh: '#6254f4' };

// THƯ VIỆN CHẤT LIỆU CHUNG CHO SA BÀN (02/12, DEFINE_CHAT_LIEU 2c; chủ: "còn vật liệu-chất liệu nữa mà-đâu chỉ bối cảnh").
// Một vai một bộ ảnh vân cho mọi sa bàn, dựng bằng mã hay bằng Blender. Ảnh do tools/lam_thu_vien_chat_lieu.py làm: thép sơn từ GLB 12-38 (cùng bộ với thân lò);
// từ 03/12 thêm ba bộ Poly Haven CC0 (chủ "Tải đi"): bê tông, gạch chịu lửa, thép trần (có ảnh pháp tuyến). Bài Blender gán đúng các tệp này (tools/ammonia_kit.py BO_VAI).
// Ảnh màu là vân xám trung tính nên tô theo màu sơn của vai: tháp Ammonia trắng ngà, thân lò 12-38 xám xanh, cùng một kiểu bẩn và gỉ.
// Lặp 3 × 3 trên toạ độ vân của khối dựng bằng mã (một ô một mặt khối): khối cao như tháp không bị vết loang to (soát ảnh cận 02/12).
// Khối dựng bằng mã không có toạ độ vân theo mét nên ba bộ CC0 lặp theo cỡ khối thường gặp của vai (bệ bê tông vài mét: 3 × 3; ống nhánh, mặt bích ~1 m: 2 × 2);
// bài Blender lặp đúng cỡ thật (bê tông 3 m, gạch 1,5 m, thép trần 1 m một ô ảnh).
const THU_VIEN = new URL('../../assets/models/chung/chat_lieu/', import.meta.url);
export const VAI_THEP_SON = ['son', 'son2', 'sonToi', 'toi', 'xanh', 'luc']; /* thép sơn (toi = khung, chân máy sơn xám đậm); nhấn đỏ (tay van, nút dừng), vàng an toàn, kính là màu chức năng: không gắn vân (2c luật 4) */
export const VAI_THEP_TRAN = ['thep']; /* thép trần (ống nhánh, mặt bích, trục, giá đỡ không sơn): bộ thep_tran riêng từ 03/12 (trước đó tạm dùng vân thép sơn) */
export const BO_VAI = { betong: 'be_tong', thep: 'thep_tran' }; /* vai của BANG → bộ CC0; gạch chịu lửa (gach_chiu_lua) chưa có vai trong BANG vì chưa khối mã nào dùng */
// Số đo của ba bộ CC0, chép từ assets/models/chung/chat_lieu/thu_vien.json (tools/lam_thu_vien_chat_lieu.py in ra): sáng tuyến tính TB của ảnh màu → màu vai nhân 1/số này
// (màu trung bình của bề mặt đúng màu vai, không tối đi), độ mạnh pháp tuyến, số lần lặp trên một mặt khối mã. NHAM_TB: độ nhám TB của ảnh nhám ba bộ (hệ số nhám = nhám vai / NHAM_TB).
export const THU_VIEN_BO = { be_tong: { sangTuyen: 0.7882, phap: 1.0, lap: 3 }, gach_chiu_lua: { sangTuyen: 0.757, phap: 1.0, lap: 3 }, thep_tran: { sangTuyen: 0.7875, phap: 0.5, lap: 2 } };
export const NHAM_TB = 0.9;
let anhThuVien = null;
function taiThuVien() {
  if (anhThuVien) return anhThuVien;
  const ld = new T.TextureLoader(), tai = (ten, mau, lap = 3) => { const t = ld.load(new URL(ten, THU_VIEN).href); t.colorSpace = mau ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(lap, lap); t.anisotropy = 4; t.userData.thuVien = 'chung/chat_lieu/' + ten; return t; };
  const bo = (ten) => { const l = THU_VIEN_BO[ten].lap; return { van: tai(ten + '_van.jpg', true, l), nham: tai(ten + '_nham.jpg', false, l), phap: tai(ten + '_phap.jpg', false, l) }; };
  return (anhThuVien = { van: tai('thep_son_van.jpg', true), nham: tai('thep_son_nham.png', false), be_tong: bo('be_tong'), thep_tran: bo('thep_tran') });
}

// Tạo bộ chất liệu (mỗi lần gọi một bộ mới, để bài sửa riêng một món không ảnh hưởng bài khác). Vân sơn và vân kim loại dùng chung một tấm.
// banDo: true = vai thép sơn, thép trần, bê tông lấy ảnh vân của thư viện chung (CHỈ sa bàn, 2c luật 5). Không đối số: đúng bộ cũ, bàn thí nghiệm và Lab 2 không đổi.
export function vatLieu({ banDo = false } = {}) {
  const son = vanSon(), van = vanKimLoai(), M = {}, tv = banDo ? taiThuVien() : null;
  Object.entries(BANG).forEach(([k, [color, roughness, metalness, dirty]]) => {
    const bo = tv && BO_VAI[k] ? BO_VAI[k] : null, coVan = !!tv && (!!bo || VAI_THEP_SON.includes(k));
    if (bo) { /* bộ CC0: màu bù sáng, nhám theo vai, pháp tuyến (03/12) */
      const B = tv[bo], s = THU_VIEN_BO[bo], c = new T.Color(color); c.setRGB(Math.min(1, c.r / s.sangTuyen), Math.min(1, c.g / s.sangTuyen), Math.min(1, c.b / s.sangTuyen));
      M[k] = new T.MeshStandardMaterial({ color: c, roughness: Math.min(1, roughness / NHAM_TB), metalness, envMapIntensity: ANH_SANG.moiTruong, map: B.van, roughnessMap: B.nham, normalMap: B.phap, normalScale: new T.Vector2(s.phap, s.phap) });
    } else {
      M[k] = new T.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: ANH_SANG.moiTruong, ...(coVan ? { map: tv.van, roughnessMap: tv.nham } : dirty ? { map: son } : {}) });
      if (!coVan && metalness >= 0.3 && !dirty) { M[k].roughnessMap = van; M[k].bumpMap = van; M[k].bumpScale = 0.006; }
    }
    M[k].userData.vai = k; M[k].userData.anhVan = coVan ? M[k].map.userData.thuVien : null; /* cho __kiemChatLieu (E17, E18) */
  });
  M.vo = M.son2.clone(); M.vo.side = T.DoubleSide; M.vo.userData = { ...M.son2.userData }; // vỏ mở được (nửa vỏ tháp): thấy được cả mặt trong
  return M;
}
