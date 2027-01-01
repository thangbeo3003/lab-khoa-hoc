// BỘ MÁY VẬT MẪU · nén tệp GLB của vật mẫu cho web: bước CUỐI, sau khi đã nướng vân và có hình đích.
//   node tools/vat_mau_nen.cjs <vào.glb> <ra.glb>
// Việc làm: xếp lại đỉnh cho dễ nén, pháp tuyến và UV về số nguyên (KHR_mesh_quantization), toạ độ và độ dời hình đích làm tròn về lưới 1/16384 và 1/65536
// (vẫn là số thực, nút không thêm phép dời nên mã đặt vị trí mảnh không đổi), rồi nén cả tệp bằng meshopt (EXT_meshopt_compression).
// Web phải nạp bằng GLTFLoader().setMeshoptDecoder(MeshoptDecoder) (vendor/meshoptimizer). Giữ nguyên tên mảnh, vật liệu, tên hình đích. Bản chưa nén giữ ở SSD.
// Bài nhiều vật cần nhẹ hơn: đặt VAT_MAU_LUOI="lưới,lưới hình đích,bit pháp tuyến,bit UV" (mặc định 16384,65536,10,14); vat_mau_dong_goi.py lấy từ T.LUOI_NEN.
// Thư viện: @gltf-transform + meshoptimizer đã cài sẵn trên SSD (biến môi trường VAT_MAU_NM để trỏ chỗ khác).
const NM = process.env.VAT_MAU_NM || '/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/ben_bao_tri_1812/node_modules';
const fs = require('node:fs'); if (!fs.existsSync(NM + '/@gltf-transform/core')) { console.error('Không thấy @gltf-transform ở ' + NM + ' (SSD chưa gắn, hoặc đặt VAT_MAU_NM)'); process.exit(3); }
const req = require('node:module').createRequire(NM + '/x.js');
const { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS, EXTMeshoptCompression } = req('@gltf-transform/extensions'), { reorder, quantize, prune } = req('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const [LP, LD, BN, BU] = (process.env.VAT_MAU_LUOI || '16384,65536,10,14').split(',').map(Number);
(async () => {
  const [vao, ra] = process.argv.slice(2); if (!vao || !ra) { console.error('node tools/vat_mau_nen.cjs <vào.glb> <ra.glb>'); process.exit(2); }
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.read(vao), tron = (a, k, bo) => { const x = a.getArray(); for (let i = 0; i < x.length; i++) x[i] = Math.abs(x[i]) < bo ? 0 : Math.round(x[i] * k) / k; a.setArray(x); };
  let dinh = 0, tam = 0;
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION'); if (P) { tron(P, LP, 0); dinh += P.getCount(); } tam += (p.getIndices()?.getCount() ?? 0) / 3;
    for (const t of p.listTargets()) { const d = t.getAttribute('POSITION'); if (d) { tron(d, LD, 1e-5); d.setSparse(false); /* độ dời phủ gần hết đỉnh: kiểu thưa chỉ làm tệp to thêm */ } }
  }
  await doc.transform(prune({ keepAttributes: true, keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), quantize({ pattern: /^(NORMAL|TEXCOORD_\d+)$/, patternTargets: /^$/, quantizeNormal: BN, quantizeTexcoord: BU }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await io.write(ra, doc); const a = fs.statSync(vao).size, b = fs.statSync(ra).size;
  const kt = await io.read(ra), ten = (d) => d.getRoot().listNodes().filter((n) => n.getMesh()).map((n) => n.getName()).sort().join(','), dich = (d) => d.getRoot().listMeshes().map((m) => (m.getExtras().targetNames || []).join('+')).sort().join(',');
  const ok = ten(kt) === ten(doc) && dich(kt) === dich(doc);
  console.log(`${ok ? 'ĐẠT' : 'TRƯỢT'} · ${require('node:path').basename(vao)} · ${dinh} đỉnh, ${tam} tam giác · ${(a / 1024).toFixed(0)} KB → ${(b / 1024).toFixed(0)} KB (${(100 * b / a).toFixed(0)} %) · ${doc.getRoot().listNodes().filter((n) => n.getMesh()).length} mảnh, tên và hình đích giữ nguyên`); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
