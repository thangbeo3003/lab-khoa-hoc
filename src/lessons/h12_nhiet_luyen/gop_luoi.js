// GỘP LƯỚI ĐỨNG YÊN của một món trên sa bàn lò cao, để giảm số lượt vẽ mỗi khung (GUIDE_SA_BAN mục 3a.4).
// Hình KHÔNG đổi: mỗi hình học được nhân ma trận thế của chính lưới đó rồi mới gộp, nên vị trí, cỡ và hướng giữ nguyên.
// Chỉ gộp lưới đứng yên suốt bài. Thứ "sống" (vỏ lò mở ra, lớp liệu trôi, khí, gang, đèn báo, chấm chạy, viền chọn)
// được loại nhờ một trong các dấu sau: có tên, có userData riêng, đang ẩn, tắt raycast, đổi thứ tự vẽ,
// là InstancedMesh, hoặc nằm trong nhóm đánh dấu `userData.song`.
// Lưới gộp xong mang tên TEN_GOP nên lần gộp sau bỏ qua: gọi cho nhóm con trước rồi cho nhóm cha vẫn đúng.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TEN_GOP = 'LuoiGop';
const RAYCAST_GOC = T.Mesh.prototype.raycast;
const GIU = ['position', 'normal', 'uv'];

/* Lưới đứng yên: không tên, không userData, đang hiện, một chất liệu, raycast và thứ tự vẽ mặc định, không có con */
function dungYen(o) {
  return !!o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible && !o.name
    && !!o.material && !Array.isArray(o.material) && !!o.geometry
    && o.children.length === 0 && Object.keys(o.userData).length === 0
    && o.raycast === RAYCAST_GOC && o.renderOrder === 0
    && !o.geometry.morphAttributes?.position;
}

function thu(node, ra) {
  for (const con of node.children) {
    if (con.userData?.song) continue; /* cả nhánh "sống": không đụng tới */
    if (dungYen(con)) ra.push(con); else thu(con, ra);
  }
}

/* Mọi hình học đem gộp phải cùng bộ thuộc tính và cùng kiểu chỉ số, nếu không mergeGeometries từ chối */
function chuanHoa(hinh) {
  for (const ten of Object.keys(hinh.attributes)) if (!GIU.includes(ten)) hinh.deleteAttribute(ten);
  if (!hinh.attributes.position) return null;
  if (!hinh.attributes.normal) hinh.computeVertexNormals();
  if (!hinh.attributes.uv) hinh.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(hinh.attributes.position.count * 2), 2));
  return hinh;
}

/**
 * Gộp các lưới đứng yên nằm trong `goc` (kể cả nhóm con) thành một lưới cho mỗi
 * (chất liệu × đổ bóng × nhận bóng). Trả về số lượt vẽ đã bớt được.
 */
export function gopLuoiTinh(goc) {
  goc.updateMatrixWorld(true);
  const dsach = [];
  thu(goc, dsach);
  const nhom = new Map();
  for (const m of dsach) {
    const khoa = `${m.material.uuid}|${m.castShadow ? 1 : 0}|${m.receiveShadow ? 1 : 0}`;
    if (!nhom.has(khoa)) nhom.set(khoa, []);
    nhom.get(khoa).push(m);
  }
  const nghich = new T.Matrix4().copy(goc.matrixWorld).invert(), ve = new T.Matrix4();
  let bot = 0;
  for (const ds of nhom.values()) {
    if (ds.length < 2) continue; /* một mình thì gộp cũng không bớt lượt vẽ nào */
    const hinhs = [];
    for (const m of ds) {
      const h = chuanHoa(m.geometry.clone().applyMatrix4(ve.copy(nghich).multiply(m.matrixWorld)).toNonIndexed());
      if (h) hinhs.push(h);
    }
    if (hinhs.length < 2) { hinhs.forEach((h) => h.dispose()); continue; }
    const gop = mergeGeometries(hinhs, false);
    hinhs.forEach((h) => h.dispose());
    if (!gop) continue;
    const moi = new T.Mesh(gop, ds[0].material);
    moi.name = TEN_GOP;
    moi.castShadow = ds[0].castShadow;
    moi.receiveShadow = ds[0].receiveShadow;
    goc.add(moi);
    for (const m of ds) { m.removeFromParent(); m.geometry.dispose(); }
    bot += ds.length - 1;
  }
  return bot;
}

/* Đánh dấu một nhánh là "sống" để gopLuoiTinh không đụng tới */
export function danhDauSong(...nodes) {
  for (const n of nodes) if (n) n.userData.song = true;
  return nodes[0];
}
