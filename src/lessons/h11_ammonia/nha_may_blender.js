// NHÀ MÁY AMMONIA DỰNG BẰNG BLENDER (03/12/2026). Chủ: "điều chỉnh" = làm đúng cách 12-38: giữ giáo án, logic, mô hình, 2D; dựng lại thiết bị và cảnh bằng Blender.
// Cùng mẫu với 12-38 (h12_nhiet_luyen/vo_lo_blender.js + boi_canh_lo_cao.js): nạp GLB một lần (promise nhớ đệm), thiếu phần có tên thì ném lỗi để bài rơi về bản mã.
// Hai tệp: thân thiết bị (mỗi món một nút Mon_<món> ở chỗ AT của bài, tỉ lệ 1/8 vì Blender dựng theo mét) và bối cảnh (đất, đồi xa, sân, đường, cây, kho).
// Nguồn dựng: tools/dung_nha_may_ammonia.py --chi-tiet; nguồn từng tài sản: assets/models/h11_ammonia/NGUON.md. Phần chuyển động và điều khiển vẫn do sa_ban.js vẽ.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ANH_SANG } from '../../kit/chat_lieu.js';

const ASSETS = new URL('../../../assets/models/h11_ammonia/', import.meta.url);
/* phần tách riêng do web điều khiển (gốc toạ độ đặt đúng chỗ xoay) và mốc mà sa_ban.js đọc */
export const PHAN = ['Feed_Van', 'Comp_Dongho', 'Comp_Puli', 'Tower_VoTruoc', 'Tower_VoSau', 'Tower_LongVo', 'Tower_TangXucTac1', 'Tower_TangXucTac2', 'Tower_TangXucTac3',
  'Tower_Dongho', 'CatBox_DongHat', 'Sep_CuaKinh', 'Loop_Van', 'Panel_MatBang', 'Moc_Feed_BienN2', 'Moc_Feed_BienH2', 'Moc_Catbox_Bien'];
export const MON = ['feed', 'comp', 'tower', 'catbox', 'cool', 'sep', 'loop', 'panel', 'pipes'];
const CANH = ['Terrain', 'San', 'Road', 'Rao', 'TreesNear'];
const CAY = /^(TreesNear|TreesDistant|Kho|Kho_Cua|XeBon|Nguoi|CotDen|HopKT|Bui|Rao)/; /* bối cảnh có bóng đổ (đất, sân, đường chỉ nhận bóng) */

let dangTai;
export function taiNhaMayBlender() {
  const ld = new GLTFLoader();
  return dangTai ??= Promise.all([ld.loadAsync(new URL('nha_may_ammonia.glb', ASSETS).href), ld.loadAsync(new URL('boi_canh_ammonia.glb', ASSETS).href)]).then(([than, canh]) => {
    const thieu = [...MON.map((m) => 'Mon_' + m), ...PHAN].filter((t) => !than.scene.getObjectByName(t));
    const thieuCanh = CANH.filter((t) => !canh.scene.getObjectByName(t));
    if (thieu.length || thieuCanh.length) throw new Error('GLB nhà máy ammonia thiếu phần có tên: ' + [...thieu, ...thieuCanh].join(', '));
    const mon = Object.fromEntries(MON.map((m) => [m, than.scene.getObjectByName('Mon_' + m)]));
    for (const o of Object.values(mon)) o.traverse((x) => {
      if (!x.isMesh) return;
      x.castShadow = x.receiveShadow = true;
      if (x.material?.isMeshStandardMaterial) x.material.envMapIntensity = ANH_SANG.moiTruong; /* cùng mức phản chiếu môi trường với thư viện chất liệu chung (kit/chat_lieu.js) */
    });
    canh.scene.name = 'BoiCanhAmmonia';
    const goc = canh.scene.getObjectByName('Goc_BoiCanh') || canh.scene; /* gốc tỉ lệ 1/8 của bối cảnh */
    for (const part of goc.children) part.traverse((x) => { if (x.isMesh) { x.receiveShadow = true; x.castShadow = CAY.test(part.name); } });
    return { mon, canh: canh.scene };
  }).catch((error) => { dangTai = undefined; throw error; });
}
