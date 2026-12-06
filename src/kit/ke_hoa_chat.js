// KỆ HOÁ CHẤT 3D ở mép sau bàn (03/12/2026, DEFINE_SAP_XEP_BAN mục 8, luật 8.3.7: kệ là khối thật). Cùng món với ảnh 2D reagent_shelf (LAB-018, phương án A chủ chọn 03/12):
// kệ thép sơn men trắng hai tầng, BA trụ vuông (hai đầu + một trụ giữa), tấm kệ dưới có cạnh trước bo tròn, dưới cạnh là tấm ổ điện (công tắc + dãy ổ cắm mỗi nhịp),
// tấm kệ trên phẳng, chân trụ có đế xám. Đơn vị bàn: 1 = 10 cm. Gốc ở giữa chân kệ, mặt trước quay +z.
// Chất liệu lấy từ vai của thư viện chung (kit/chat_lieu.js vatLieu): son = thép sơn trắng ngà (trụ, tấm kệ, tấm ổ điện), son2 = mặt ổ cắm, toi = đế chân, mặt công tắc.
// Không tô màu riêng, không dán ảnh chụp.
// userData.dung(w, gap, tru): dựng lại theo bề ngang w (theo số chai và dải trạm, kit/bo_cuc_ban.js xepLop), khoảng gap từ mặt kệ dưới tới tấm trên,
// tru = tâm trụ giữa so với tâm kệ (trụ giữa đứng ở khe giữa hai trạm, hai nhịp có thể dài khác nhau). userData.seat = độ cao mặt kệ dưới.
import * as THREE from 'three';
import { vanGo } from './materials.js';
import { KE_CAO, KE_DAI } from './bo_cuc_ban.js';
import { PHONG_MOI } from './phong_cach_moi.js';

// mặt kệ dưới cao KE_CAO (chung với 2D), sâu 15 cm, trụ 3 cm; tấm kệ dày 2,5 cm (trên 3 cm); tấm ổ điện cao 7 cm; đế chân 1 cm
export const KE3 = { seat: KE_CAO / 10, sau: 1.5, tru: 0.3, day: 0.25, dayTren: 0.3, oDien: 0.7, de: 0.1 };

/* E39 (06/12, chủ "backround 3d đang sáng quá"): tấm gỗ có vân sồi như ảnh LAB-018 (trước là màu trơn, dưới đèn thành vàng nhạt bệt); màu gốc dò theo ảnh 2D (gỗ ~ #d2a573, khung ~ #a7adb1) */
const KHUNG = new THREE.MeshStandardMaterial({ color: 0x8f969c, roughness: 0.55, metalness: 0.15 }), VAN = new THREE.MeshStandardMaterial({ color: 0xaa7442, /* E40: kho đồ đo thân kệ 3D [218,176,140] sáng hơn 2D [170–212,155–182,130–170] */ roughness: 0.62, map: typeof document !== 'undefined' ? vanGo() : null }) /* 04/12 chủ: "cái kệ kiểu kệ gỗ hôm nay cũng đc thay": tấm gỗ sồi mật ong, khung xám nhạt (như ảnh LAB-023) */, CHAN = new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.8 });
export function makeKeHoaChat({ M } = {}) {
  const g = new THREE.Group();
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const ong = (r, len, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m); o.rotation.z = Math.PI / 2; o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  g.userData = {
    seat: KE3.seat,
    dung(w = 6, gap = 1.6, tru = 0) {
      g.clear();
      const { seat, sau, tru: tw, day, dayTren, oDien, de } = KE3, top = seat + gap;
      /* phong cách mới (chủ 04/12 "kệ hơi chán"): theo chuẩn #plant đồ có màu riêng + chi tiết nhỏ: khung thép sơn xanh xám tông giữa, tấm kệ kem sáng,
         thanh chắn chai phía trước tầng dưới, chân cao su tối. Bản cũ giữ nguyên vật liệu son/son2/toi */
      const S = PHONG_MOI || KE_DAI ? KHUNG : M.son, SV = PHONG_MOI || KE_DAI ? VAN : M.son, /* kệ dài (moi | thuc) là kệ gỗ LAB-018 */ S2 = M.son2, T = PHONG_MOI ? CHAN : M.toi;
      if (KE_DAI) { /* KỆ DÀI kiểu kệ gỗ LAB-018 (làm thử 04/12, chủ "để đúng kiểu này xem-và k cần gom n về 1 góc nữa"): hai TẤM HÔNG thép ở hai đầu (mỏng ngang, sâu hết kệ),
           hai tấm gỗ cạnh trước bo tròn, ke tam giác dưới mỗi tấm sát tấm hông, chân cao su; KHÔNG trụ giữa */
        const pt = 0.12, H = top + dayTren, zs2 = [-sau / 2 + 0.15, sau / 2 - 0.15], S2M = S.clone(); S2M.side = THREE.DoubleSide; /* ke tam giác phẳng: thấy cả hai mặt */
        [-1, 1].forEach((d) => { const x = d * (w / 2 - pt / 2);
          box(pt, H - de, sau, S, x, de + (H - de) / 2, 0);
          zs2.forEach((z) => box(0.22, de, 0.22, T, x, de / 2, z));
          [seat - day, top].forEach((y) => { const k = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-d * 0.32, 0, 0), new THREE.Vector3(0, -0.3, 0)]), S); k.geometry.setIndex(d > 0 ? [0, 1, 2] : [0, 2, 1]); k.geometry.computeVertexNormals(); k.material = S2M; k.position.set(x - d * pt / 2, y, sau / 2 - 0.05); g.add(k); });
        });
        box(w - 2 * pt, day, sau - day / 2, SV, 0, seat - day / 2, -day / 4); ong(day / 2, w - 2 * pt, SV, 0, seat - day / 2, sau / 2 - day / 2);
        box(w - 2 * pt, dayTren, sau - dayTren / 2, SV, 0, top + dayTren / 2, -dayTren / 4); ong(dayTren / 2, w - 2 * pt, SV, 0, top + dayTren / 2, sau / 2 - dayTren / 2);
        g.userData.w = w; g.userData.top = H; g.userData.tru = 0; return;
      }
      const xs = [-w / 2 + tw / 2, tru, w / 2 - tw / 2], zs = [-sau / 2 + tw / 2, sau / 2 - tw / 2];
      // ba cặp trụ (trước + sau), đế chân xám
      xs.forEach((x) => zs.forEach((z) => { box(tw, top + dayTren - de, tw, S, x, de + (top + dayTren - de) / 2, z); box(tw * 1.25, de, tw * 1.25, T, x, de / 2, z); }));
      // tấm kệ dưới: mặt trên ở độ cao seat, cạnh trước bo tròn
      box(w - 0.02, day, sau - day / 2, SV, 0, seat - day / 2, -day / 4);
      ong(day / 2, w - 0.02, SV, 0, seat - day / 2, sau / 2 - day / 2);
      // tấm ổ điện ngay dưới cạnh trước tấm kệ dưới, mỗi nhịp: một công tắc tối bên trái + dãy ổ cắm
      const yO = seat - day - oDien / 2, zO = sau / 2 - day / 2;
      if (!PHONG_MOI) box(w - 2 * tw, oDien, 0.06, S, 0, yO, zO); /* phong cách mới (làm thử 04/12, chủ: "k chỉ đơn thuần là 1 cái kệ thôi"): kệ trơn, không tấm ổ điện */
      if (!PHONG_MOI) [[-w / 2 + tw, tru - tw / 2], [tru + tw / 2, w / 2 - tw]].forEach(([a, b]) => {
        const L = b - a; if (L < 0.9) return;
        box(0.42, 0.3, 0.03, T, a + 0.35, yO, zO + 0.04);
        const n = Math.max(1, Math.min(6, Math.floor((L - 0.8) / 0.42))), buoc = (L - 0.8) / n;
        for (let i = 0; i < n; i++) { const x = a + 0.7 + buoc * (i + 0.5); box(0.3, 0.3, 0.04, S2, x, yO, zO + 0.05); box(0.03, 0.09, 0.02, T, x - 0.05, yO, zO + 0.075); box(0.03, 0.09, 0.02, T, x + 0.05, yO, zO + 0.075); } /* mặt ổ cắm + hai khe cắm tối */
      });
      // tấm kệ trên
      box(w + 0.06, dayTren, sau + 0.06, SV, 0, top + dayTren / 2, 0);
      g.userData.w = w; g.userData.top = top + dayTren; g.userData.tru = tru;
    },
  };
  return g;
}
