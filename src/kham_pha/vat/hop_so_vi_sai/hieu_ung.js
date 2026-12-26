/* Hiệu ứng riêng của hệ truyền lực: mũi tên chạy theo đường lực từ li hợp tới hai bánh; ở cảnh Vào cua là mũi tên cong cho biết bánh nào quay nhanh hơn và vệ tinh tự quay.
   Mọi thứ tính từ trangThai(u, thamSo): cùng đầu vào là cùng một hình. Chỉ hiện ở chỗ vỏ đã mờ hoặc bị cắt (mo.vo_hop: hộp số, mo.vo_cau: cầu sau). */
import * as THREE from 'three';

const muot = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SO_TEN = 30, BUOC = 46; /* mm giữa hai mũi tên */

export function taoHieuUng({ goc, vat, hd, dv }) {
  const nhom = new THREE.Group(); nhom.name = 'hieu_ung'; goc.add(nhom);
  const T = vat.thong_so, X = T.x, A = T.khoang_cach_truc, cau = T.tam_cau, R = T.rang;
  const mau = new THREE.Color('#ffe9a8'), chatLieu = (them = {}) => new THREE.MeshBasicMaterial({ color: mau, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, ...them });

  /* ---- đường lực: các đoạn thẳng nối tâm trục, tính từ số trong vat.json ---- */
  const giua = (k) => (X[k][0] + X[k][1]) / 2, xVao = giua('vao');
  const d1 = T.mo_dun * (R.so_lui[0] + R.so_lui[1]) / 2, d2 = T.mo_dun * (R.so_lui[2] + R.so_lui[1]) / 2, yl = (d2 * d2 - d1 * d1 - A * A) / (2 * A), zl = Math.sqrt(d1 * d1 - yl * yl);
  const duoi = (s) => [[cau[0] - 52, 0, 0], [cau[0] - 30, 0, 24], [cau[0], 0, 30], [cau[0], 0, 30 * s], [cau[0], 0, 204 * s]];
  const KHOA = { 1: 'so_1', 2: 'so_2', 3: 'so_3', 5: 'so_5', R: 'so_lui' };
  const taoDuong = (so, s) => {
    const p = [[-56, 0, 0]];
    if (KHOA[so]) { const x = giua(KHOA[so]); p.push([xVao, 0, 0], [xVao, -A, 0], [x, -A, 0]); if (so === 'R') p.push([x, yl, zl]); p.push([x, 0, 0]); }
    p.push(...duoi(s));
    const q = [0]; for (let i = 1; i < p.length; i++) q.push(q[i - 1] + Math.hypot(...p[i].map((v, k) => v - p[i - 1][k])));
    return { p, q, dai: q.at(-1) };
  };
  const duong = Object.fromEntries(['1', '2', '3', '4', '5', 'R'].map((s) => [s, [taoDuong(s, 1), taoDuong(s, -1)]]));
  /* mũi tên phẳng luôn xoay mặt về người xem quanh hướng đi của nó; viền tối để nổi trên mảnh sáng */
  const matTen = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uMau: { value: mau }, uVien: { value: new THREE.Color('#3a1400') }, uMo: { value: 1 } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy * 1.15; mat4 mv = modelViewMatrix * instanceMatrix; vec3 c = mv[3].xyz, d = mv[1].xyz; float s = length(d); vec3 n = normalize(-c);
      vec3 dp = d / max(s, 1e-6); vec3 ngang = cross(dp, n); float l = length(ngang); ngang = l > 0.05 ? ngang / l : vec3(1.0, 0.0, 0.0);
      gl_Position = projectionMatrix * vec4(c + dp * vP.y * s + ngang * vP.x * s, 1.0); }`,
    /* khoảng cách tới hình mũi tên có khấc ở đuôi: hai nửa đối xứng, mỗi nửa là giao của hai cạnh */
    fragmentShader: `uniform vec3 uMau, uVien; uniform float uMo; varying vec2 vP;
      void main(){ vec2 p = vec2(abs(vP.x), vP.y);
        float a = dot(p - vec2(0.0, 0.95), normalize(vec2(1.65, 0.78))), b = dot(p - vec2(0.0, -0.32), normalize(vec2(-0.38, -0.78))); float d = max(a, b);
        float w = fwidth(d) + 1e-4, o = 1.0 - smoothstep(-w, w, d); if (o < 0.01) discard;
        gl_FragColor = vec4(mix(uMau, uVien, smoothstep(-0.13 - w, -0.13 + w, d)), o * uMo); }`,
  });
  const hinhTen = new THREE.PlaneGeometry(2, 2), ten = new THREE.InstancedMesh(hinhTen, matTen, SO_TEN * 2); ten.renderOrder = 232; ten.frustumCulled = false; nhom.add(ten);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), doc = new THREE.Vector3(0, 1, 0), H = new THREE.Vector3();
  const datTen = (i, p, huong, co) => {
    Q.setFromUnitVectors(doc, H.fromArray(huong)); P.set(p[0] / dv, p[1] / dv, p[2] / dv);
    ten.setMatrixAt(i, M.compose(P, Q, S.setScalar(9 * co / dv)));
  };

  /* ---- mũi tên cong: độ dài theo tốc độ quay ---- */
  class Cung extends THREE.Curve { constructor(r) { super(); this.r = r; } getPoint(t, v = new THREE.Vector3()) { const g = t * Math.PI * 2; return v.set(this.r * Math.cos(g), this.r * Math.sin(g), 0); } }
  const DOAN = 96, CANH = 12;
  const taoCong = (r, day, mauO) => {
    const g = new THREE.Group(), than = new THREE.Mesh(new THREE.TubeGeometry(new Cung(r / dv), DOAN, day / dv, CANH), chatLieu({ color: mauO })), dau = new THREE.Mesh(new THREE.ConeGeometry(day * 3 / dv, day * 7 / dv, 24), than.material);
    than.renderOrder = dau.renderOrder = 233; g.add(than, dau); nhom.add(g);
    /* cung từ góc `tu`, dài `cung` rad (dấu là chiều quay quanh +Z của nhóm) */
    const dat = (tu, cung, mo) => {
      g.visible = mo > 0.01 && Math.abs(cung) > 0.05; if (!g.visible) return;
      than.material.opacity = mo; than.geometry.setDrawRange(0, Math.max(1, Math.round(Math.abs(cung) / (Math.PI * 2) * DOAN)) * CANH * 6);
      than.rotation.set(cung < 0 ? Math.PI : 0, 0, tu, 'ZYX');
      const e = tu + cung; dau.position.set(r / dv * Math.cos(e), r / dv * Math.sin(e), 0); dau.rotation.z = cung < 0 ? e + Math.PI : e;
    };
    return { g, dat };
  };
  const banh = [['trai', 1], ['phai', -1]].map(([b, s]) => { const c = taoCong(24, 1.5, '#ffb35c'); c.g.position.set(cau[0] / dv, 0, s * 80 / dv); return { b, s, ...c }; });
  const vt = [1, -1].map((s) => { const c = taoCong(17, 1, '#8fe3ff'); return { s, ...c }; });

  /* hien: 0 → 1 (tắt dần khi tách rời hoặc tắt lớp Đường lực); canh: các cảnh đang góp vào góc máy; toiNoi: máy quay đã tới cảnh chưa */
  function capNhat(t, { hien, mo = {}, canh = null, toiNoi = 1 }) {
    const hop = hien * (mo.vo_hop ?? 1), cauMo = hien * (mo.vo_cau ?? 1);
    nhom.visible = Math.max(hop, cauMo) > 0.01;
    if (!nhom.visible) return;
    const oCua = (canh ?? []).reduce((a, c) => a + (c.canh.vi_sai ? c.k : 0), 0);
    /* mũi tên thẳng chạy theo góc quay trục vào nên dừng hình thì mũi tên cũng dừng */
    const ds = duong[t.gai], luc = t.truyen * (1 - oCua);
    ten.visible = !!ds && luc > 0.01;
    if (ten.visible) {
      
      const chay = (((t.u * 0.32) % BUOC) + BUOC) % BUOC; let n = 0;
      ds.forEach((D, nhanh) => {
        for (let i = 0; i < SO_TEN; i++) {
          const s = i * BUOC + chay; let co = s < D.dai && s < D.dai * luc * 1.02 ? 1 : 0, k = 1; while (k < D.q.length - 1 && D.q[k] < s) k++;
          const a = D.p[k - 1], b = D.p[k], L = D.q[k] - D.q[k - 1] || 1, w = Math.min(1, (s - D.q[k - 1]) / L), p = a.map((v, j) => v + (b[j] - v) * w);
          if (nhanh && s < D.dai - 204) co = 0; /* hai nhánh chỉ khác nhau từ bộ vi sai trở đi */
          co *= p[0] < 330 ? muot(0.2, 0.8, hop) : p[0] < 590 ? muot(0.2, 0.8, Math.max(hop, cauMo)) : muot(0.2, 0.8, cauMo);
          co *= muot(0, 9, s) * muot(0, 9, D.dai - s);
          datTen(n++, p, b.map((v, j) => (v - a[j]) / L), Math.max(1e-4, co));
        }
      });
      ten.instanceMatrix.needsUpdate = true;
    }
    /* cảnh Vào cua: cung dài theo đúng tỉ lệ tốc độ hai bên; vệ tinh có mũi tên khi tự quay */
    const moC = cauMo * toiNoi * muot(0.6, 1, oCua), xe = t.so.vo_vi_sai, k = xe ? (t.so.banh_trai - t.so.banh_phai) / (2 * xe) : 0;
    for (const c of banh) c.dat(-2.9 * Math.sign(xe), Math.sign(xe) * 3.1 * (1 + c.s * k), moC); /* đầu mũi tên dừng ở phía người xem */
    for (const c of vt) {
      const q = t.manh.vo_vi_sai.q; Q.set(q[0], q[1], q[2], q[3]);
      c.g.quaternion.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(H.set(1, 0, 0), -Math.PI / 2)); c.g.position.set(0, c.s * 38 / dv, 0).applyQuaternion(Q); c.g.position.x += cau[0] / dv; c.g.position.y += cau[1] / dv;
      c.dat(0.4, -c.s * Math.sign(k * xe) * (Math.abs(k) > 0.004 ? 4.2 : 0), moC);
    }
  }
  return { nhom, capNhat };
}
