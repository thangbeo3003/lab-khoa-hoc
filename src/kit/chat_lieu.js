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
// Một vai một bộ ảnh vân cho mọi sa bàn, dựng bằng mã hay bằng Blender. Ảnh do tools/lam_thu_vien_chat_lieu.py làm từ GLB 12-38 (cùng bộ với thân lò).
// Ảnh màu là vân xám trung tính nên tô theo màu sơn của vai: tháp Ammonia trắng ngà, thân lò 12-38 xám xanh, cùng một kiểu bẩn và gỉ.
// Lặp 3 × 3 trên toạ độ vân của khối dựng bằng mã (một ô một mặt khối): khối cao như tháp không bị vết loang to (soát ảnh cận 02/12).
const THU_VIEN = new URL('../../assets/models/chung/chat_lieu/', import.meta.url);
export const VAI_THEP_SON = ['son', 'son2', 'sonToi', 'toi', 'xanh', 'luc']; /* thép sơn (toi = khung, chân máy sơn xám đậm); nhấn đỏ (tay van, nút dừng), vàng an toàn, kính là màu chức năng: không gắn vân (2c luật 4) */
export const VAI_THEP_TRAN = ['thep']; /* thép trần (ống nhánh, mặt bích, trục): TẠM dùng cùng bộ vân gỉ "Rusty Metal Sheet" (vốn là tấm thép gỉ), giữ độ kim loại riêng; có bộ thép trần riêng thì thay (2c, chỗ thiếu) */
let anhThuVien = null;
function taiThuVien() {
  if (anhThuVien) return anhThuVien;
  const ld = new T.TextureLoader(), tai = (ten, mau) => { const t = ld.load(new URL(ten, THU_VIEN).href); t.colorSpace = mau ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4; t.userData.thuVien = 'chung/chat_lieu/' + ten; return t; };
  return (anhThuVien = { van: tai('thep_son_van.jpg', true), nham: tai('thep_son_nham.png', false) });
}

// Tạo bộ chất liệu (mỗi lần gọi một bộ mới, để bài sửa riêng một món không ảnh hưởng bài khác). Vân sơn và vân kim loại dùng chung một tấm.
// banDo: true = vai thép sơn lấy ảnh vân của thư viện chung (CHỈ sa bàn, 2c luật 5). Không đối số: đúng bộ cũ, bàn thí nghiệm và Lab 2 không đổi.
export function vatLieu({ banDo = false } = {}) {
  const son = vanSon(), van = vanKimLoai(), M = {}, tv = banDo ? taiThuVien() : null;
  Object.entries(BANG).forEach(([k, [color, roughness, metalness, dirty]]) => {
    const coVan = tv && (VAI_THEP_SON.includes(k) || VAI_THEP_TRAN.includes(k));
    M[k] = new T.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: ANH_SANG.moiTruong, ...(coVan ? { map: tv.van, roughnessMap: tv.nham } : dirty ? { map: son } : {}) });
    if (!coVan && metalness >= 0.3 && !dirty) { M[k].roughnessMap = van; M[k].bumpMap = van; M[k].bumpScale = 0.006; }
    M[k].userData.vai = k; M[k].userData.anhVan = coVan ? tv.van.userData.thuVien : null; /* cho __kiemChatLieu (E17, E18) */
  });
  M.vo = M.son2.clone(); M.vo.side = T.DoubleSide; M.vo.userData = { ...M.son2.userData }; // vỏ mở được (nửa vỏ tháp): thấy được cả mặt trong
  return M;
}
