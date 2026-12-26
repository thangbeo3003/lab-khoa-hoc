// SÂN KHẤU 2D của bài BIO11-23: bộ máy Vật mẫu (kit/vat_mau/san_2d.js) + ba nét riêng của bài: khoang cơ thể côn trùng, máu pha ở động mạch chủ, lỗ ở vách tim. Cùng giao kèo với san_3d.js.
import { napHinh2D, taoSan2D } from '../../kit/vat_mau/san_2d.js';
import { K } from './khai_san.js';
import { TUYEN_LO, LO, KHOANG } from './duong_mau.js';
import { boHoa, mauO2, css } from './mo_hinh.js';
const ve2d = {
  truoc({ g, v, x, y, c, mot }) { if (mot && v === 'tim_con_trung') { g.beginPath(); g.ellipse(x + KHOANG.u * c, y + KHOANG.v * c, KHOANG.ru * c, KHOANG.rv * c, 0, 0, 7); g.fillStyle = 'rgba(201,215,154,.35)'; g.fill(); g.setLineDash([7, 7]); g.lineWidth = 1.5; g.strokeStyle = '#8d9c4c'; g.stroke(); g.setLineDash([]); } },
  phu({ g, v, x, y, c, q, S, hinh, veManh }) { if (S.lo > 0) for (const id of ['dong_mach_chu']) { const m = hinh[v].manh[id], n = (m.n ||= Object.assign(document.createElement('canvas'), { width: m.c.width, height: m.c.height })), k2 = n.getContext('2d'); if (m.pt !== S.lo) { m.pt = S.lo; k2.globalCompositeOperation = 'copy'; k2.drawImage(m.s, 0, 0); k2.globalCompositeOperation = 'source-in'; k2.fillStyle = css(mauO2(boHoa('P', S.k, S.lo))); k2.fillRect(0, 0, n.width, n.height); } g.globalAlpha = 0.6; veManh(v, id, n, m, x, y, c, q); g.globalAlpha = 1; } },
  tren({ g, x, y, c, S }) { if (S.lo > 0) { const r = (0.007 + 0.018 * Math.sqrt(S.lo / 50)) * c; g.fillStyle = '#3a1230'; g.beginPath(); g.ellipse(x + LO.u * c, y + LO.v * c, r * 1.7, r, 0, 0, 7); g.fill(); } },
};
const K2 = { ...K, ve2d };
export const napHinh = () => napHinh2D(K2);
export function taoSan(host, hinh) {
  const san = taoSan2D(host, hinh, K2), { S } = san.noiBo;
  san.moLo = (pt) => { S.lo = pt; S.may?.themLo(TUYEN_LO, pt); };
  return san;
}
