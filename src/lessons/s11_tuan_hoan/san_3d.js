// SÂN KHẤU 3D của bài BIO11-23: bộ máy Vật mẫu (kit/vat_mau/san_3d.js) + ba thứ riêng của bài: lỗ ở vách tim, khoang cơ thể côn trùng, mở lỗ. Cùng giao kèo với san_2d.js.
import { napHinh3D, taoSan3D } from '../../kit/vat_mau/san_3d.js';
import { K } from './khai_san.js';
import { TUYEN_LO, LO, KHOANG, KHUNG, toaDo } from './duong_mau.js';
export const napHinh = () => napHinh3D(K);
export function taoSan(host, hinh) {
  const san = taoSan3D(host, hinh, K), { S, tim, to, THREE } = san.noiBo;
  const lo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0x3a1230, roughness: 0.7 }));
  { const p = toaDo('tim_nguoi', LO.u, LO.v, LO.y); lo.position.set(...p); lo.visible = false; tim.tim_nguoi.goc.add(lo); }
  const khoang = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: 0xc9d79a, transparent: true, opacity: 0.2, roughness: 0.6, side: THREE.BackSide, depthWrite: false }));
  khoang.position.set(...toaDo('tim_con_trung', KHOANG.u, KHOANG.v)); khoang.scale.set(KHOANG.ru * KHUNG, KHOANG.rv * KHUNG, 0.22); tim.tim_con_trung.goc.add(khoang);
  const dat = san.dat; san.dat = function (vats, k) { dat.call(this, vats, k); lo.visible = false; khoang.visible = vats.length === 1; };
  san.moLo = (pt) => { S.lo = pt; lo.visible = pt > 0; const r = 0.008 + 0.02 * Math.sqrt(pt / 50); lo.scale.set(r * 1.7, r, 0.006); S.hien.forEach(to); S.may?.themLo(TUYEN_LO, pt); };
  return san;
}
