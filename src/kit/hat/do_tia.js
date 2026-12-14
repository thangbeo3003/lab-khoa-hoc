// BỘ MÁY DẠNG MÔ HÌNH HẠT · DÒ TIA KHI ĐỨNG YÊN (B), cho &chat=thuy_tinh|gom (CHEM10-02 bật thử bằng &do_tia=1).
// Vì sao tự viết: brief chọn three-gpu-pathtracer 0.0.2x + three-mesh-bvh, nhưng phiên TK3 không được phép tải npm (lệnh mạng bị chặn quyền).
//   Cảnh hạt chỉ có cầu và que (trụ), nên dò tia giải tích trên GPU (không cần BVH) là đủ: ≤ 128 cầu, ≤ 256 que, duyệt hết mỗi tia.
// Cách làm (lai, hội tụ nhanh): tia sơ cấp + phản xạ/khúc xạ thật (thuỷ tinh: Fresnel, khúc xạ ior 1,5, phản xạ toàn phần, hấp thụ Beer theo màu ion;
//   gốm: lớp phủ phản xạ nhám nhẹ; que kim loại: phản xạ nhám 0,25 nhuộm màu kim loại). Tia thoát ra lấy đúng ảnh studio.hdr (cùng thế giới Blender).
//   Phần khuếch tán = màu × chiếu sáng SH của studio.hdr (kit/hat/hdr.js) × độ che (một tia AO hướng cosin + một tia bóng về hộp sáng chính có rung).
//   Sàn: mặt hứng bóng vô hình ở đáy khối: tia sơ cấp chạm sàn trả màu nền × độ che (bóng mềm tiếp xúc), ngoài vùng bóng đúng màu nền #e7ebee.
//   Không tone mapping (như A và Blender 'Standard'): mỗi mẫu cộng dồn tuyến tính, hiển thị mã hoá sRGB.
// Dùng: const dt = taoDoTia(renderer, { nen, env, sh, chinh }); mỗi khung: dt.datCanh(du_lieu) (trả true nếu đổi), dt.buoc(camera, n), dt.hien().
// Máy không có WebGL2 hoặc không vẽ được vào RT float (EXT_color_buffer_float) thì trả null: bộ vẽ giữ A, không lỗi.
import * as T from 'three';

const MAX_C = 128, MAX_Q = 256;
export const NAY_MAX = 24; /* lượt nảy tối đa mỗi tia (sửa đốm đen 12/12: trước 10) */

const VERT = /* glsl */`out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const TRACE = /* glsl */`
precision highp float; precision highp int;
in vec2 vUv; out vec4 ra;
uniform sampler2D uCau, uQue, uEnv, uTruoc;
uniform int uNCau, uNQue, uChat, uMau;
uniform vec2 uRes; uniform mat4 uCamW, uProjInv; uniform vec3 uCamPos;
uniform vec3 uNen, uSH[9], uChinh, uQueMau; uniform float uDayY, uDayR, uEnvOn, uIor, uNham, uNhamQue, uHapThu, uSeed;
uniform vec3 uDayTam;
uint st;
uint pcg(uint v){ uint s = v * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
float rnd(){ st = pcg(st); return float(st) / 4294967295.0; }
const float PI = 3.14159265;
vec3 env(vec3 d){
  vec2 uv = vec2(atan(d.z, d.x) / (2.0 * PI) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
  return texture(uEnv, uv).rgb;
}
vec3 sh(vec3 n){
  float x = n.x, y = n.y, z = n.z;
  return max(vec3(0.0), uSH[0] * 0.282095 + uSH[1] * 0.488603 * y + uSH[2] * 0.488603 * z + uSH[3] * 0.488603 * x + uSH[4] * 1.092548 * x * y
    + uSH[5] * 1.092548 * y * z + uSH[6] * 0.315392 * (3.0 * z * z - 1.0) + uSH[7] * 1.092548 * x * z + uSH[8] * 0.546274 * (x * x - y * y));
}
vec3 cosin(vec3 n){ float a = 2.0 * PI * rnd(), r = sqrt(rnd()); vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0))), b = cross(n, t);
  return normalize(t * cos(a) * r + b * sin(a) * r + n * sqrt(max(0.0, 1.0 - r * r))); }
vec3 rung(vec3 d, float nham){ if (nham <= 0.0) return d; vec3 p = vec3(rnd(), rnd(), rnd()) * 2.0 - 1.0; return normalize(d + p * nham * nham * 1.6); }
/* giao: t, pháp tuyến, loại (0 cầu, 1 que), chỉ số */
struct Giao { float t; vec3 n; int loai; int i; };
Giao giao(vec3 o, vec3 d, float tmin){
  Giao g; g.t = 1e9; g.loai = -1; g.i = -1;
  for (int i = 0; i < ${MAX_C}; i++){ if (i >= uNCau) break;
    vec4 c = texelFetch(uCau, ivec2(i * 2, 0), 0); vec3 oc = o - c.xyz; float b = dot(oc, d), cc = dot(oc, oc) - c.w * c.w, h = b * b - cc;
    if (h < 0.0) continue; h = sqrt(h); float t = -b - h; if (t < tmin) t = -b + h; if (t < tmin || t >= g.t) continue;
    g.t = t; g.n = normalize(oc + d * t); g.loai = 0; g.i = i; }
  for (int i = 0; i < ${MAX_Q}; i++){ if (i >= uNQue) break;
    vec4 A = texelFetch(uQue, ivec2(i * 2, 0), 0); vec3 B = texelFetch(uQue, ivec2(i * 2 + 1, 0), 0).xyz;
    vec3 ba = B - A.xyz, oa = o - A.xyz; float bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oa);
    float a = bb - bd * bd, b = bb * dot(oa, d) - bo * bd, c = bb * dot(oa, oa) - bo * bo - A.w * A.w * bb, h = b * b - a * c;
    if (h < 0.0 || a < 1e-9) continue; h = sqrt(h);
    for (int k = 0; k < 2; k++){ float t = (-b + (k == 0 ? -h : h)) / a; float y = bo + t * bd;
      if (t < tmin || t >= g.t || y < 0.0 || y > bb) continue;
      g.t = t; g.n = normalize(oa + t * d - ba * y / bb); g.loai = 1; g.i = i; break; }
  }
  return g;
}
bool che(vec3 o, vec3 d, float tmax){ Giao g = giao(o, d, 1e-3); return g.loai >= 0 && g.t < tmax; }
float schlick(float c, float f0){ return f0 + (1.0 - f0) * pow(clamp(1.0 - c, 0.0, 1.0), 5.0); } /* kẹp: c hơi > 1 làm pow(âm) = NaN */
/* độ che của một điểm khuếch tán: AO một tia cosin (xa 3 đơn vị) và một tia bóng về hộp sáng chính (rung trong nón ~ 10°) */
float doChe(vec3 p, vec3 n){
  float ao = che(p + n * 1e-3, cosin(n), 3.0) ? 0.0 : 1.0;
  vec3 l = normalize(uChinh + (vec3(rnd(), rnd(), rnd()) - 0.5) * 0.35); float k = dot(n, l) > 0.0 && !che(p + n * 1e-3, l, 1e3) ? 1.0 : 0.0;
  return mix(1.0, mix(ao, k, 0.5), 0.65); /* Cycles còn ánh nảy giữa các hạt: che bớt 35 % cho khớp ảnh đích */
}
/* môi trường cho tia thoát: ảnh studio.hdr; chưa có HDR thì màu nền (không trả đen) */
vec3 troi(vec3 d){ return uEnvOn > 0.5 ? max(env(d),vec3(0.52)) : uNen; }
vec3 vet(vec3 o, vec3 d){
  vec3 L = vec3(0.0), tp = vec3(1.0); bool soCap = true; int vao = 0;
  /* sửa đốm đen 12/12: 10 lượt nảy hết giữa nhiều cầu thuỷ tinh chồng nhau (mỗi cầu 2 mặt, phản xạ toàn phần thêm lượt) thì trả đen.
     Nay NAY_MAX lượt (đủ 3 lớp cầu chồng × 2 mặt × phản xạ trong), hết lượt thì lấy màu môi trường theo hướng tia (như Cycles nhìn ra trời) */
  for (int nay = 0; nay < ${NAY_MAX}; nay++){
    Giao g = giao(o, d, 1e-4);
    /* sàn (chỉ tia sơ cấp): mặt hứng bóng */
    float tSan = d.y < 0.0 ? (uDayY - o.y) / d.y : 1e9;
    if (soCap && tSan > 0.0 && tSan < g.t){
      vec3 p = o + d * tSan; float r = length(p.xz - uDayTam.xz) / uDayR;
      float vis = 1.0; if (r < 1.6){ vec3 n = vec3(0, 1, 0); float ao = che(p + n * 1e-3, cosin(n), 6.0) ? 0.0 : 1.0; vec3 l = normalize(uChinh + (vec3(rnd(), rnd(), rnd()) - 0.5) * 0.35); float k = che(p + n * 1e-3, l, 1e3) ? 0.0 : 1.0; vis = mix(ao, k, 0.5); }
      return uNen * mix(1.0, vis, 0.55);
    }
    if (g.loai < 0) return soCap ? uNen : L + tp * troi(d);
    vec3 p = o + d * g.t, n = g.n; bool ngoai = dot(d, n) < 0.0; vec3 nn = ngoai ? n : -n;
    if (g.loai == 1){ /* que kim loại */
      vec3 f0 = uQueMau, F = f0 + (1.0 - f0) * pow(clamp(1.0 - dot(-d, nn), 0.0, 1.0), 5.0);
      tp *= F; d = rung(reflect(d, nn), uNhamQue); if (dot(d, nn) < 0.0) d = reflect(d, nn); o = p + nn * 1e-3; soCap = false; continue;
    }
    vec3 mau = texelFetch(uCau, ivec2(g.i * 2 + 1, 0), 0).rgb; float kieu = texelFetch(uCau, ivec2(g.i * 2 + 1, 0), 0).a;
    if (uChat == 0 && kieu < 0.5){ /* thuỷ tinh */
      float eta = ngoai ? 1.0 / uIor : uIor, c = dot(-d, nn), F = schlick(c, 0.04);
      vec3 rf = refract(d, nn, eta);
      /* sửa Na⁺ ngả lam (TK3 12/12): hấp thụ Beer tính theo quãng đi trong cầu chia BÁN KÍNH cầu (trước theo đơn vị thế giới: cầu to trong bong bóng
         khoảnh khắc thì màu bị áp thêm ~0,4 lần nữa, tím lệch sang lam). Màu đã áp khi vào cầu. Hấp thụ theo chiều dày chỉ giảm cường độ để tránh nhuộm lần hai */
      if (!ngoai) tp *= exp(-uHapThu * g.t / max(texelFetch(uCau, ivec2(g.i * 2, 0), 0).w, 1e-3));
      /* nhám rất nhẹ (uNham) làm mềm ảnh khúc xạ rối mắt */
      if (dot(rf, rf) < 1e-6 || rnd() < F){ d = rung(reflect(d, nn), uNham); o = p + nn * 1e-4; }
      /* sửa đốm khúc xạ (TK3 12/12): cầu thứ hai trở đi trên cùng tia nhuộm căn bậc hai màu (nhạt hơn): ion phía sau nhìn qua nhiều lớp không thành vết thẫm
         (tím × lục ≈ đen); cầu đầu tiên vẫn đủ màu (H10) */
      else { if (ngoai){ tp *= vao == 0 ? mau : sqrt(mau); vao++; } d = rung(rf, uNham); o = p - nn * 1e-4; }
      soCap = false; continue;
    }
    /* gốm (và chấm electron): lớp phủ phản xạ + khuếch tán SH × độ che */
    float c = max(0.0, dot(-d, nn)), F = schlick(c, 0.04);
    if (rnd() < F){ d = rung(reflect(d, nn), uNham); if (dot(d, nn) < 0.0) d = reflect(d, nn); o = p + nn * 1e-3; soCap = false; continue; }
    L += tp * mau * sh(nn) * doChe(p, nn);
    return L;
  }
  return L + tp * troi(d); /* hết lượt nảy: lấy môi trường, không trả đen */
}
void main(){
  st = pcg(uint(gl_FragCoord.x) + 4096u * uint(gl_FragCoord.y)) ^ pcg(uint(uMau) * 9781u + uint(uSeed));
  vec2 px = gl_FragCoord.xy + vec2(rnd(), rnd()) - 0.5; vec2 ndc = px / uRes * 2.0 - 1.0;
  vec4 q = uProjInv * vec4(ndc, 1.0, 1.0); vec3 d = normalize((uCamW * vec4(q.xyz / q.w, 0.0)).xyz);
  vec3 c = vet(uCamPos, d);
  if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0); /* một mẫu NaN làm hỏng điểm ảnh vĩnh viễn: bỏ */
  c = min(c, vec3(8.0)); /* chặn đốm sáng hiếm */
  vec4 cu = texelFetch(uTruoc, ivec2(gl_FragCoord.xy), 0);
  ra = uMau == 0 ? vec4(c, 1.0) : cu + vec4(c, 1.0);
}`;

const HIEN = /* glsl */`
precision highp float; in vec2 vUv; out vec4 ra; uniform sampler2D uTong; uniform float uTron;
vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){ vec4 s = texelFetch(uTong, ivec2(gl_FragCoord.xy), 0); ra = vec4(srgb(s.rgb / max(1.0, s.a)), uTron); }`;

export function taoDoTia(renderer, { nen, env, sh, chinh, chat, que, ior = 1.5, nham = 0.05, nhamQue = 0.25, hapThu = 0.04 }) {
  if (!renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float')) return null;
  const mk = () => new T.WebGLRenderTarget(1, 1, { type: T.FloatType, format: T.RGBAFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, stencilBuffer: false });
  let A = mk(), B = mk();
  const cauD = new Float32Array(MAX_C * 2 * 4), queD = new Float32Array(MAX_Q * 2 * 4);
  const tex = (d, n) => { const t = new T.DataTexture(d, n * 2, 1, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t; };
  const cauT = tex(cauD, MAX_C), queT = tex(queD, MAX_Q);
  const lin = (hex) => new T.Color(hex); /* T.Color(hex) đã đổi sRGB → tuyến tính (ColorManagement bật) */
  const U = {
    uCau: { value: cauT }, uQue: { value: queT }, uEnv: { value: env }, uTruoc: { value: null }, uNCau: { value: 0 }, uNQue: { value: 0 }, uChat: { value: chat === 'thuy_tinh' ? 0 : 1 }, uMau: { value: 0 },
    uRes: { value: new T.Vector2() }, uCamW: { value: new T.Matrix4() }, uProjInv: { value: new T.Matrix4() }, uCamPos: { value: new T.Vector3() },
    uNen: { value: lin(nen) }, uSH: { value: sh.map((c) => new T.Vector3(...c)) }, uChinh: { value: new T.Vector3(...chinh).normalize() }, uQueMau: { value: lin(que) },
    uDayY: { value: -1e3 }, uDayR: { value: 1 }, uDayTam: { value: new T.Vector3() }, uEnvOn: { value: env ? 1 : 0 }, uIor: { value: ior }, uNham: { value: nham }, uNhamQue: { value: nhamQue }, uHapThu: { value: hapThu }, uSeed: { value: Math.random() * 1e6 },
  };
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  const mTrace = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: TRACE, uniforms: U, depthTest: false, depthWrite: false });
  const mHien = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: HIEN, uniforms: { uTong: { value: null }, uTron: {value:1} }, transparent:true, depthTest: false, depthWrite: false, toneMapped: false });
  const sc = new T.Scene(); sc.add(quad); const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let mau = 0, khoaCanh = '', khoaMay = '';
  const hs = new T.Vector2();
  const api = {
    get mau() { return mau; },
    /* du_lieu = { cau: [[x, y, z, r, mauHex, kieu]], que: [[ax, ay, az, r, bx, by, bz]], day: { y, R, tam } | null } (kieu 0 thuỷ tinh/gốm, 1 khuếch tán) */
    datCanh(dl) {
      const k = JSON.stringify(dl); if (k === khoaCanh) return false; khoaCanh = k; mau = 0;
      const nc = Math.min(MAX_C, dl.cau.length), nq = Math.min(MAX_Q, dl.que.length), c = new T.Color();
      cauD.fill(0); queD.fill(0);
      for (let i = 0; i < nc; i++) { const [x, y, z, r, hex, kieu] = dl.cau[i]; c.set(hex); cauD.set([x, y, z, r, c.r, c.g, c.b, kieu || 0], i * 8); }
      for (let i = 0; i < nq; i++) { const [ax, ay, az, r, bx, by, bz] = dl.que[i]; queD.set([ax, ay, az, r, bx, by, bz, 0], i * 8); }
      cauT.needsUpdate = queT.needsUpdate = true; U.uNCau.value = nc; U.uNQue.value = nq;
      if (dl.day) { U.uDayY.value = dl.day.y; U.uDayR.value = dl.day.R; U.uDayTam.value.set(...dl.day.tam); } else U.uDayY.value = -1e3;
      return true;
    },
    /* máy quay đổi (xoay, cỡ khung) thì làm lại từ mẫu 0. Trả true nếu vừa đổi */
    datMay(camera) {
      renderer.getDrawingBufferSize(hs); camera.updateMatrixWorld();
      const k = hs.x + 'x' + hs.y + camera.matrixWorld.elements.map((v) => v.toFixed(5)).join(',') + camera.projectionMatrix.elements.map((v) => v.toFixed(5)).join(',');
      if (k === khoaMay) return false; khoaMay = k; mau = 0;
      if (A.width !== hs.x || A.height !== hs.y) { A.setSize(hs.x, hs.y); B.setSize(hs.x, hs.y); }
      U.uRes.value.copy(hs); U.uCamW.value.copy(camera.matrixWorld); U.uProjInv.value.copy(camera.projectionMatrixInverse); U.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
      return true;
    },
    lamLai() { mau = 0; },
    /* n mẫu mỗi điểm ảnh, cộng dồn vào RT */
    buoc(n = 1) {
      const cu = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; quad.material = mTrace;
      for (let k = 0; k < n; k++) { U.uTruoc.value = A.texture; U.uMau.value = mau; renderer.setRenderTarget(B); renderer.render(sc, cam); [A, B] = [B, A]; mau++; }
      renderer.setRenderTarget(cu); renderer.toneMapping = tm;
    },
    /* vẽ ảnh trung bình ra khung (đè lên A) */
    hien(tron=1) {
      mHien.uniforms.uTron.value=tron;
      if (!mau) return false; const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; quad.material = mHien; mHien.uniforms.uTong.value = A.texture;
      renderer.setRenderTarget(null); renderer.render(sc, cam); renderer.toneMapping = tm; return true; /* mHien tự mã hoá sRGB, không qua colorspace của three */
    },
    huy() { A.dispose(); B.dispose(); cauT.dispose(); queT.dispose(); mTrace.dispose(); mHien.dispose(); },
  };
  return api;
}
