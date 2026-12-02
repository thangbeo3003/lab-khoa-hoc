// TRỜI, NẮNG, BÓNG NGOÀI TRỜI DÙNG CHUNG CHO MỌI SA BÀN (02/12/2026 · DEFINE_SA_BAN 14.6, 15.3 · việc A1 của flow GUIDE_SA_BAN mục 2).
// Tách nguyên văn từ bài 12-38 (h12_nhiet_luyen/boi_canh_lo_cao.js) — bài mốc của cảnh ngoài trời, chủ đã nghiệm thu.
// Bài chỉ gọi: const troi = await taiTroiNgoai(); datTroiNgoai(stage, [x, z], troi). Không tự đặt đèn, độ sáng, ảnh trời.
import * as T from 'three';

const ASSETS = new URL('../../assets/models/chung/', import.meta.url);
let dangTai;

// Một ảnh trời 360° cho mọi bài ngoài trời (14.6). Nguồn: assets/models/chung/NGUON.md
export function taiTroiNgoai() {
  return dangTai ??= new T.TextureLoader().loadAsync(new URL('troi_kloofendal.webp', ASSETS).href).then((texture) => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = T.RepeatWrapping;
    return texture;
  }).catch((error) => { dangTai = undefined; throw error; });
}

const vertexShader = `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    // Giữ trời ở xa vô cực khi xoay, lia hoặc thu phóng.
    gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 vDirection;
  uniform sampler2D panorama;
  uniform float drift;

  void main() {
    vec3 d = normalize(vDirection);
    float u = atan(d.z, d.x) * .159154943 + .435 + drift;
    float v = .5 + max(-.02, asin(d.y)) * .318309886 + .064;
    gl_FragColor = vec4(texture2D(panorama, vec2(u, v)).rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

// Nắng một nguồn, chếch về phía sau bên phải so với khung vào bài; trời trôi rất chậm (tắt khi người dùng chọn giảm chuyển động).
// [x, z]: tâm khu của bài trên mặt đất — nắng chiếu vào đó.
export function datTroiNgoai(stage, [x, z], panorama) {
  const drift = { value: 0 };
  const sky = new T.Mesh(new T.SphereGeometry(80, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { panorama: { value: panorama }, drift }, vertexShader, fragmentShader,
  }));
  sky.name = 'TroiMay';
  sky.renderOrder = -1000;
  sky.frustumCulled = false;
  sky.raycast = () => {};
  stage.scene.add(sky);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.onFrame((dt) => { drift.value = (drift.value + dt * .00025) % 1; });
  }
  const sunlight = stage.scene.children.find((item) => item.isDirectionalLight);
  const ambient = stage.scene.children.find((item) => item.isHemisphereLight);
  if (sunlight) {
    // Góc chiếu theo vị trí mặt trời trong ảnh trời đã xoay cho sa bàn.
    sunlight.position.set(x + 9, 12, z + 14);
    sunlight.target.position.set(x, 0, z);
    stage.scene.add(sunlight.target);
    sunlight.intensity = 3.15;
    sunlight.color.set('#fff3df');
  }
  if (ambient) {
    ambient.intensity = 1.03;
    ambient.color.set('#eef7ff');
    ambient.groundColor.set('#b6b7a1');
  }
  stage.scene.fog = null; /* cảnh ngoài trời không sương (SA_BAN 10.3) */
}

// MẶT CỎ DÙNG CHUNG cho bài dựng bằng mã (chưa có địa hình Blender riêng). Vân cỏ là đúng ảnh của 12-38 sau bước chỉnh màu mức D,
// nên cỏ ở mọi bài cùng một màu (SA_BAN 14.5: một vai một bộ bản đồ). Nguồn: assets/models/chung/NGUON.md
let dangTaiCo;
export function taiMatCo() {
  return dangTaiCo ??= new T.TextureLoader().loadAsync(new URL('co_mat_D.jpg', ASSETS).href).then((texture) => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  }).catch((error) => { dangTaiCo = undefined; throw error; });
}

// y: cao độ mặt đất (đặt sát dưới mặt sân của bài để sân thành tấm bê tông nằm trên cỏ, không phải đế nổi) · r: bán kính · o: cỡ một ô vân (đơn vị, 1 = 8 m).
export function datMatCo(stage, map, { y = 0, r = 70, o = 2.5 } = {}) {
  const tex = map.clone();
  tex.needsUpdate = true;
  tex.repeat.set((2 * r) / o, (2 * r) / o);
  const mat = new T.Mesh(new T.CircleGeometry(r, 96), new T.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = y;
  mat.receiveShadow = true;
  mat.name = 'MatCo';
  mat.userData.noFit = true;
  mat.raycast = () => {};
  stage.scene.add(mat);
  return mat;
}
