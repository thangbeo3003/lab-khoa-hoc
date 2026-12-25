/* Chất liệu và cảnh dùng chung của Lab khám phá: soi xuyên kiểu phim X-quang, nền, phòng đèn, nắp mặt cắt. */
import * as THREE from 'three';

/* Lớp mờ có viền sáng ở mép: chỗ mặt nghiêng khỏi mắt thì đậm, chỗ đối diện mắt gần như trong. Pha kiểu màn chiếu (chỗ đã sáng thì cộng ít) nên ruột kim loại không bị cháy trắng và không cần xếp thứ tự. */
export function vatLieuSoi(mau = 0x8fb6ff) {
  return new THREE.ShaderMaterial({
    uniforms: { uMau: { value: new THREE.Color(mau) }, uDo: { value: 0 }, uMep: { value: 2.4 }, uNen: { value: 0.014 } },
    vertexShader: `
      #include <clipping_planes_pars_vertex>
      varying vec3 vN; varying vec3 vP;
      void main() {
        vN = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vP = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `
      #include <clipping_planes_pars_fragment>
      uniform vec3 uMau; uniform float uDo, uMep, uNen;
      varying vec3 vN; varying vec3 vP;
      void main() {
        #include <clipping_planes_fragment>
        float f = 1.0 - abs(dot(normalize(vN), normalize(vP)));
        float a = uNen + pow(f, uMep) * 0.36;
        gl_FragColor = vec4(uMau * a * uDo, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor,
    side: THREE.DoubleSide, clipping: true, toneMapped: false,
  });
}

/* Lớp sáng phủ lên mảnh đang được trỏ trong danh sách: vẽ đè qua vỏ, nên mảnh nằm trong lòng máy cũng thấy ở mọi chặng */
export function vatLieuTro(mau = 0xb4a8ff) {
  return new THREE.ShaderMaterial({
    uniforms: { uMau: { value: new THREE.Color(mau) }, uDo: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main() { vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `
      uniform vec3 uMau; uniform float uDo; varying vec3 vN; varying vec3 vP;
      void main() { float c = abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(uMau * (0.62 + 0.5 * (1.0 - c)), (0.34 + 0.5 * pow(1.0 - c, 2.0)) * uDo); }`,
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
  });
}

/* Nền sân khấu: xanh than có vầng sáng sau vật; uToi 0 → 1 chuyển sang nền phim X-quang */
export function taoNen() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uToi: { value: 0 }, uTi: { value: 1.5 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `
      varying vec2 vU; uniform float uToi, uTi;
      float nhieu(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 p = vec2(vU.x * uTi, vU.y - 0.08);
        float d = smoothstep(0.0, 1.75, length(p));
        vec3 a = mix(vec3(0.335,0.362,0.425), vec3(0.092,0.098,0.145), d);
        vec3 b = mix(vec3(0.062,0.088,0.165), vec3(0.020,0.024,0.055), d);
        vec3 c = mix(a, b, uToi) + (nhieu(gl_FragCoord.xy) - 0.5) / 255.0;
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false, toneMapped: false,
  }));
  m.frustumCulled = false; m.renderOrder = -1000;
  return m;
}

/* Phòng đèn: hộp tối với các tấm sáng lớn, cho vệt sáng dài trên kim loại. Dựng bằng mã, không dùng ảnh. */
export function taoMoiTruong(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.13, 0.14, 0.165), side: THREE.BackSide })));
  const tam = (w, h, x, y, z, k, mau = [1, 1, 1]) => {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau[0] * k, mau[1] * k, mau[2] * k), side: THREE.DoubleSide }));
    t.position.set(x, y, z); t.lookAt(0, 0, 0); s.add(t);
  };
  tam(9, 5, 1, 5.8, 2, 7.5);
  tam(2.2, 8, -9, 1.5, 4, 8, [0.9, 0.95, 1.06]);
  tam(3, 6, 9.2, 1, 3, 4.2, [1.05, 0.98, 0.9]);
  tam(7, 1.6, 0, 2.2, -9.4, 9, [0.9, 0.96, 1.1]);
  tam(10, 4, 0, 0.6, 9.6, 1.5);
  tam(12, 12, 0, -5.8, 0, 0.32);
  const p = new THREE.PMREMGenerator(renderer);
  const rt = p.fromScene(s, 0.025);
  p.dispose();
  s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt.texture;
}

/* Vân gạch chéo cho mặt cắt (quy ước bản vẽ: chỗ kim loại bị cắt có gạch chéo). Tím nhạt: thứ người xem đang tự chỉnh. */
export function vatLieuMatCat() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#cbc6f2'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#857bd0'; g.lineWidth = 5;
  for (let i = -64; i <= 64; i += 32) { g.beginPath(); g.moveTo(i - 4, 68); g.lineTo(i + 68, -4); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshBasicMaterial({
    map: t, toneMapped: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp,
  });
}
