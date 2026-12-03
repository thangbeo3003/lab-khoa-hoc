/* THÀNH PHỐ MƯA ACID DỰNG BẰNG BLENDER (03/12/2026). Cùng mẫu với Ammonia (h11_ammonia/nha_may_blender.js) và 12-38:
   nạp hai GLB một lần (promise nhớ đệm), thiếu phần có tên thì ném lỗi để bài rơi về bản dựng bằng mã (canh_3d.js).
   thanh_pho_mua_acid.glb: các món có thẻ tên (nhà máy, tháp xử lí, trạm hứng, xe) + bia đá + mốc; mỗi món là nút Mon_<món> ở chỗ đặt của bài, tỉ lệ 1/8 (Blender dựng theo mét).
   boi_canh_mua_acid.glb: đất, đồi xa, sân, đường, hồ, nhà phố, phố xa, cây, rào, người (đã qua bước chỉnh màu vai nền tools/chinh_mau_glb.py --bai 11-16).
   Nguồn dựng: tools/dung_thanh_pho_mua_acid.py --chi-tiet; nguồn từng tài sản: assets/models/h11_mua_acid/NGUON.md. Phần sống (khói, mây, mưa, van, số pH) do sa_ban_3d.js vẽ. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ANH_SANG } from '../../kit/chat_lieu.js';

const ASSETS = new URL('../../../assets/models/h11_mua_acid/', import.meta.url);
export const MON = ['nha_may', 'thap', 'tram', 'bia_da', 'xe', 'moc'];
export const PHAN = ['Stack_Mieng', 'Scrub_Van', 'Scrub_Than', 'Gauge_Pheu', 'Gauge_ManHinh', 'Xe_1', 'Xe_2', 'Xe_3',
  'Moc_Stack_Mieng', 'Moc_Xe_1_OngXa', 'Moc_VungMay', 'Moc_VungMua', 'Moc_Scrub_Van', 'Moc_Gauge_Pheu', 'Moc_Gauge_ManHinh',
  'Moc_Ten_NhaMay', 'Moc_Ten_Thap', 'Moc_Ten_Tram', 'Moc_Ten_GiaoThong'];
const CANH = ['Terrain', 'San', 'Road', 'Ho_Nuoc', 'NhaPho', 'TreesNear'];
const BONG = /^(TreesNear|TreesDistant|NhaPho|Rao|CotDen|Nguoi|Ghe|Bui|CauGo)/; /* bối cảnh có bóng đổ; đất, sân, đường, hồ chỉ nhận bóng */

let dangTai;
export function taiThanhPhoBlender() {
  const ld = new GLTFLoader();
  return dangTai ??= Promise.all([ld.loadAsync(new URL('thanh_pho_mua_acid.glb', ASSETS).href), ld.loadAsync(new URL('boi_canh_mua_acid.glb', ASSETS).href)]).then(([than, canh]) => {
    const thieu = [...MON.map((m) => 'Mon_' + m), ...PHAN].filter((t) => !than.scene.getObjectByName(t)).concat(CANH.filter((t) => !canh.scene.getObjectByName(t)));
    if (thieu.length) throw new Error('GLB thành phố mưa acid thiếu phần có tên: ' + thieu.join(', '));
    than.scene.traverse((x) => {
      if (!x.isMesh) return;
      x.castShadow = x.receiveShadow = true;
      if (x.material?.isMeshStandardMaterial) x.material.envMapIntensity = ANH_SANG.moiTruong; /* cùng mức phản chiếu với thư viện chất liệu chung */
    });
    const goc = canh.scene.getObjectByName('Goc_BoiCanh') || canh.scene; /* gốc tỉ lệ 1/8 của bối cảnh */
    for (const part of goc.children) part.traverse((x) => { if (x.isMesh) { x.receiveShadow = true; x.castShadow = BONG.test(part.name); x.raycast = () => {}; } });
    canh.scene.name = 'BoiCanhMuaAcid';
    return { than: than.scene, canh: canh.scene };
  }).catch((error) => { dangTai = undefined; throw error; });
}
