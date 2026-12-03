// KỆ HOÁ CHẤT 3D ở mép sau bàn (03/12/2026, DEFINE_SAP_XEP_BAN mục 8, luật 8.3.7: kệ là khối thật). Cùng món với ảnh 2D reagent_shelf (LAB-018, phương án A chủ chọn 03/12):
// kệ thép sơn men trắng hai tầng, BA trụ vuông (hai đầu + một trụ giữa), tấm kệ dưới có cạnh trước bo tròn, dưới cạnh là tấm ổ điện (công tắc + dãy ổ cắm mỗi nhịp),
// tấm kệ trên phẳng, chân trụ có đế xám. Đơn vị bàn: 1 = 10 cm. Gốc ở giữa chân kệ, mặt trước quay +z.
// Chất liệu lấy từ vai của thư viện chung (kit/chat_lieu.js vatLieu): son = thép sơn trắng ngà (trụ, tấm kệ, tấm ổ điện), son2 = mặt ổ cắm, toi = đế chân, mặt công tắc.
// Không tô màu riêng, không dán ảnh chụp.
// userData.dung(w, gap, tru): dựng lại theo bề ngang w (theo số chai và dải trạm, kit/bo_cuc_ban.js xepLop), khoảng gap từ mặt kệ dưới tới tấm trên,
// tru = tâm trụ giữa so với tâm kệ (trụ giữa đứng ở khe giữa hai trạm, hai nhịp có thể dài khác nhau). userData.seat = độ cao mặt kệ dưới.
import * as THREE from 'three';
import { KE_CAO } from './bo_cuc_ban.js';

// mặt kệ dưới cao KE_CAO (chung với 2D), sâu 15 cm, trụ 3 cm; tấm kệ dày 2,5 cm (trên 3 cm); tấm ổ điện cao 7 cm; đế chân 1 cm
export const KE3 = { seat: KE_CAO / 10, sau: 1.5, tru: 0.3, day: 0.25, dayTren: 0.3, oDien: 0.7, de: 0.1 };

export function makeKeHoaChat({ M } = {}) {
  const g = new THREE.Group();
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const ong = (r, len, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m); o.rotation.z = Math.PI / 2; o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  g.userData = {
    seat: KE3.seat,
    dung(w = 6, gap = 1.6, tru = 0) {
      g.clear();
      const S = M.son, S2 = M.son2, T = M.toi, { seat, sau, tru: tw, day, dayTren, oDien, de } = KE3, top = seat + gap;
      const xs = [-w / 2 + tw / 2, tru, w / 2 - tw / 2], zs = [-sau / 2 + tw / 2, sau / 2 - tw / 2];
      // ba cặp trụ (trước + sau), đế chân xám
      xs.forEach((x) => zs.forEach((z) => { box(tw, top + dayTren - de, tw, S, x, de + (top + dayTren - de) / 2, z); box(tw * 1.25, de, tw * 1.25, T, x, de / 2, z); }));
      // tấm kệ dưới: mặt trên ở độ cao seat, cạnh trước bo tròn
      box(w - 0.02, day, sau - day / 2, S, 0, seat - day / 2, -day / 4);
      ong(day / 2, w - 0.02, S, 0, seat - day / 2, sau / 2 - day / 2);
      // tấm ổ điện ngay dưới cạnh trước tấm kệ dưới, mỗi nhịp: một công tắc tối bên trái + dãy ổ cắm
      const yO = seat - day - oDien / 2, zO = sau / 2 - day / 2;
      box(w - 2 * tw, oDien, 0.06, S, 0, yO, zO);
      [[-w / 2 + tw, tru - tw / 2], [tru + tw / 2, w / 2 - tw]].forEach(([a, b]) => {
        const L = b - a; if (L < 0.9) return;
        box(0.42, 0.3, 0.03, T, a + 0.35, yO, zO + 0.04);
        const n = Math.max(1, Math.min(6, Math.floor((L - 0.8) / 0.42))), buoc = (L - 0.8) / n;
        for (let i = 0; i < n; i++) { const x = a + 0.7 + buoc * (i + 0.5); box(0.3, 0.3, 0.04, S2, x, yO, zO + 0.05); box(0.03, 0.09, 0.02, T, x - 0.05, yO, zO + 0.075); box(0.03, 0.09, 0.02, T, x + 0.05, yO, zO + 0.075); } /* mặt ổ cắm + hai khe cắm tối */
      });
      // tấm kệ trên
      box(w + 0.06, dayTren, sau + 0.06, S, 0, top + dayTren / 2, 0);
      g.userData.w = w; g.userData.top = top + dayTren; g.userData.tru = tru;
    },
  };
  return g;
}
