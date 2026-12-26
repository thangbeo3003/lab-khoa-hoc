/* Hiệu ứng riêng của động cơ: khí trong buồng đốt, hạt khí theo đường hút, xả, tia lửa, xích chạy.
   Mọi thứ tính từ trangThai(u): kéo tới cùng u là cùng một hình. Chỉ hiện ở chỗ vỏ đã mờ hoặc bị cắt (mo.vo: lòng máy, mo.hut_xa: cổ hút, ống xả). */
import * as THREE from 'three';

const lan = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; /* số giả ngẫu nhiên cố định theo thứ tự hạt */
const muot = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function taoHieuUng({ goc, vat, hd, manh, dv }) {
  const nhom = new THREE.Group(); nhom.name = 'hieu_ung'; goc.add(nhom);
  const mm = (p) => [p[0] / dv, p[1] / dv, p[2] / dv];
  const mau = vat.hoat_dong.giai_doan.map((k) => new THREE.Color(k.mau));

  /* ---- khối khí: vòm buồng đốt + ống; đỉnh có uDay = 1 bám theo mặt pít-tông ---- */
  const N = 48, V = [], D = [], F = [];
  const R = hd.R - 0.25, soVong = 9;
  for (let i = 0; i <= soVong; i++) {
    const a = Math.asin(Math.min(1, R / hd.Rs)) * i / soVong, rr = (hd.Rs - 0.4) * Math.sin(a), y = hd.tamVom[1] + (hd.Rs - 0.4) * Math.cos(a);
    for (let j = 0; j < N; j++) { const g = j / N * Math.PI * 2; V.push(rr * Math.cos(g) / dv, y / dv, rr * Math.sin(g) / dv); D.push(0); }
  }
  for (const rr of [R, 0]) for (let j = 0; j < N; j++) { const g = j / N * Math.PI * 2; V.push(rr * Math.cos(g) / dv, 0, rr * Math.sin(g) / dv); D.push(1); }
  for (let i = 0; i < soVong + 2; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; F.push(a, a + N, b, b, a + N, b + N); }
  const hinh = new THREE.BufferGeometry();
  hinh.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
  hinh.setAttribute('aDay', new THREE.Float32BufferAttribute(D, 1));
  hinh.setIndex(F);
  const khi = new THREE.Mesh(hinh, new THREE.ShaderMaterial({
    uniforms: { uDay: { value: 0 }, uMau: { value: new THREE.Color() }, uLua: { value: new THREE.Color() }, uTam: { value: new THREE.Vector3(...mm(hd.dauBugi)) }, uR: { value: 0 }, uDam: { value: 0.3 }, uSang: { value: 0 } },
    vertexShader: 'attribute float aDay; uniform float uDay; varying vec3 vL; varying vec3 vP; void main(){ vec3 p = position; if (aDay > 0.5) p.y = uDay; vL = p; vec4 m = modelViewMatrix * vec4(p, 1.0); vP = m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: `
      uniform vec3 uMau, uLua, uTam; uniform float uR, uDam, uSang; varying vec3 vL; varying vec3 vP;
      void main(){
        float t = uR <= 0.0 ? 0.0 : 1.0 - smoothstep(uR * 0.72, uR, distance(vL, uTam));
        vec3 c = mix(uMau, uLua, t);
        float loi = exp(-distance(vL, uTam) * 3.2) * uSang * t;
        gl_FragColor = vec4(c * (1.0 + 0.55 * uSang * t) + vec3(1.0, 0.55, 0.16) * loi * 0.7, clamp(uDam + 0.34 * t * (0.4 + uSang) + loi * 0.4, 0.0, 0.92));
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  }));
  khi.renderOrder = 200; khi.frustumCulled = false;
  nhom.add(khi);

  /* ---- hạt khí ---- */
  const SO = { trong: 170, hut: 150, xa: 150 };
  const tong = SO.trong + SO.hut + SO.xa;
  const viTri = new Float32Array(tong * 3), mauHat = new Float32Array(tong * 4);
  const hatHinh = new THREE.BufferGeometry();
  hatHinh.setAttribute('position', new THREE.BufferAttribute(viTri, 3));
  hatHinh.setAttribute('aMau', new THREE.BufferAttribute(mauHat, 4));
  const hat = new THREE.Points(hatHinh, new THREE.ShaderMaterial({
    uniforms: { uCo: { value: 1 } },
    vertexShader: 'attribute vec4 aMau; uniform float uCo; varying vec4 vM; void main(){ vM = aMau; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uCo * 0.030 / -m.z * projectionMatrix[1][1]; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec4 vM; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.55, 1.0, d)) * vM.a; if (a < 0.01) discard; gl_FragColor = vec4(vM.rgb * (1.12 - 0.35 * d), a); }',
    transparent: true, depthWrite: false, toneMapped: false,
  }));
  hat.renderOrder = 210; hat.frustumCulled = false; nhom.add(hat);

  /* đường tâm có bảng quãng dài để chia đều */
  const taoDuong = (p) => {
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
    const dai = s[s.length - 1];
    return (w) => {
      const q = w * dai; let i = 1; while (i < s.length - 1 && s[i] < q) i++;
      const t = Math.max(0, Math.min(1, (q - s[i - 1]) / Math.max(1e-6, s[i] - s[i - 1]))), a = p[i - 1], b = p[i];
      const d = [b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1;
      return { p: [0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ngang: [-d[1] / n, d[0] / n] };
    };
  };
  const dHut = taoDuong(hd.duongHut), dXa = taoDuong(hd.duongXa);
  const mXa = new THREE.Color('#c3cad6'), tam = new THREE.Color(), mLua = new THREE.Color(), trang = new THREE.Color(1, 1, 1), lua = mau[2].clone().lerp(trang, 0.12);
  const datHat = (k, x, y, z, c, a) => { viTri[k * 3] = x / dv; viTri[k * 3 + 1] = y / dv; viTri[k * 3 + 2] = z / dv; mauHat.set([c.r, c.g, c.b, a], k * 4); };

  /* ---- tia lửa ---- */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128;
  const g2 = c2.getContext('2d');
  const gr = g2.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(220,235,255,.95)'); gr.addColorStop(0.4, 'rgba(120,170,255,.35)'); gr.addColorStop(1, 'rgba(80,120,255,0)');
  g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  g2.strokeStyle = 'rgba(255,255,255,.9)'; g2.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, r1 = i % 2 ? 34 : 56; g2.beginPath(); g2.moveTo(64, 64); g2.lineTo(64 + r1 * 0.5 * Math.cos(a + 0.12), 64 + r1 * 0.5 * Math.sin(a + 0.12)); g2.lineTo(64 + r1 * Math.cos(a), 64 + r1 * Math.sin(a)); g2.stroke(); }
  const tia = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c2), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
  tia.position.set(...mm(hd.dauBugi)); tia.renderOrder = 220; nhom.add(tia);
  const den = new THREE.PointLight(0xff7a3c, 0, 1.6, 1.6); den.position.set(0, (hd.matXiLanh - 2) / dv, 0); goc.add(den); /* đèn luôn có mặt (cường độ 0 khi tắt): số đèn đổi thì mọi chất liệu phải dựng lại, gây khựng */

  /* ---- mũi tên lực: thân + đầu nhọn dọc −Y, dài 1; độ dài theo áp suất mô hình. Chỉ hiện ở cảnh có khai `luc` trong vat.json ---- */
  const nhomLuc = new THREE.Group(); nhom.add(nhomLuc);
  const matLuc = new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  const DAU = 9, than = new THREE.CylinderGeometry(1, 1, 1, 14); than.translate(0, -0.5, 0);
  const dauNhon = new THREE.ConeGeometry(1, 1, 18); dauNhon.rotateX(Math.PI); dauNhon.translate(0, -0.5, 0);
  const taoTen = () => { const g = new THREE.Group(), a = new THREE.Mesh(than, matLuc), b = new THREE.Mesh(dauNhon, matLuc); a.renderOrder = b.renderOrder = 230; g.add(a, b); nhomLuc.add(g); return { g, a, b }; };
  const tenKhi = [-13, 0, 13].map((z) => ({ z, t: taoTen() })), tenBien = taoTen(), tenKhuyu = taoTen();
  const doc = new THREE.Vector3(0, -1, 0), huongTen = new THREE.Vector3();
  /* từ điểm (y, z) theo hướng (hy, hz), dài mm, nửa bề dày mm */
  function datTen({ g, a, b }, y, z, hy, hz, dai, day, x = 0) {
    const dn = Math.min(DAU * day / 2.2, dai * 0.6);
    g.position.set(x / dv, y / dv, z / dv); g.quaternion.setFromUnitVectors(doc, huongTen.set(0, hy, hz).normalize());
    a.scale.set(day / dv, Math.max(0.01, dai - dn) / dv, day / dv); b.position.y = -(dai - dn) / dv; b.scale.set(day * 2.3 / dv, dn / dv, day * 2.3 / dv);
  }

  /* ---- xích: mỗi mắt là một khối cứng chạy trên đường xích ---- */
  const luoiXich = []; const X = vat.thong_so.xich;
  const gocMat = (s) => { const p = hd.diemXich(s), q = hd.diemXich(s + X.buoc); return [p, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
  manh.get('xich_cam').khop.traverse((o) => {
    if (!o.isMesh || !o.userData.chinh) return;
    const P = o.geometry.attributes.position, Nn = o.geometry.attributes.normal, U = o.geometry.attributes.uv1, n = P.count;
    const s = o.scale.x, so = new Uint8Array(n), cuc = new Float32Array(n * 6);
    const nghi = Array.from({ length: X.so_mat }, (_, i) => gocMat(i * X.buoc));
    for (let i = 0; i < n; i++) {
      const k = Math.min(X.so_mat - 1, Math.floor(U.getX(i) * X.so_mat)); so[i] = k;
      const [p, a] = nghi[k], c = Math.cos(a), t = Math.sin(a);
      const y = P.getY(i) * s * dv - p[0], z = P.getZ(i) * s * dv - p[1], ny = Nn.getY(i), nz = Nn.getZ(i);
      cuc.set([P.getX(i) * s, c * y + t * z, -t * y + c * z, Nn.getX(i), c * ny + t * nz, -t * ny + c * nz], i * 6);
    }
    /* bộ đệm riêng: float, không lượng tử, để viết lại mỗi khung hình */
    const pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    pos.setUsage(THREE.DynamicDrawUsage); nor.setUsage(THREE.DynamicDrawUsage);
    o.geometry.setAttribute('position', pos); o.geometry.setAttribute('normal', nor); 
    luoiXich.push({ n, so, cuc, pos, nor, o });
  });
  manh.get('xich_cam').khop.traverse((o) => { if (o.isMesh) o.scale.setScalar(1); }); /* bản soi xuyên dùng chung hình với bản chính */
  let xichCu = null;
  function chayXich(mmDi) {
    if (mmDi === xichCu) return; xichCu = mmDi;
    const tt = Array.from({ length: X.so_mat }, (_, i) => { const [p, a] = gocMat(i * X.buoc + mmDi); return [p[0], p[1], Math.cos(a), Math.sin(a)]; });
    for (const { n, so, cuc, pos, nor, o } of luoiXich) {
      const A = pos.array, B = nor.array;
      for (let i = 0; i < n; i++) {
        const [py, pz, c, t] = tt[so[i]], y = cuc[i * 6 + 1], z = cuc[i * 6 + 2], ny = cuc[i * 6 + 4], nz = cuc[i * 6 + 5];
        A[i * 3] = cuc[i * 6]; A[i * 3 + 1] = (py + c * y - t * z) / dv; A[i * 3 + 2] = (pz + t * y + c * z) / dv;
        B[i * 3] = cuc[i * 6 + 3]; B[i * 3 + 1] = c * ny - t * nz; B[i * 3 + 2] = t * ny + c * nz;
      }
      pos.needsUpdate = nor.needsUpdate = true;
    }
  }
  chayXich(0);
  for (const { o } of luoiXich) { o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); }

  /* hien: 0 → 1 (tắt dần khi tách rời hoặc tắt lớp Dòng khí); coDiem: tỉ lệ điểm ảnh để hạt giữ cỡ; canh: các cảnh đang góp vào góc máy; toiNoi: máy quay đã tới cảnh chưa */
  function capNhat(tt, { hien: lop, mo = {}, coDiem, canh = null, toiNoi = 1 }) {
    chayXich(tt.xich_mm);
    const hien = lop * (mo.vo ?? 1), ngoai = lop * (mo.hut_xa ?? 1);
    nhom.visible = Math.max(hien, ngoai) > 0.01;
    den.intensity = 0;
    if (!nhom.visible) return;
    const K = tt.khi, u = tt.u, day = K.mat_pit_tong + 0.35, dinh = hd.matXiLanh;
    const um = khi.material.uniforms; khi.visible = hien > 0.01;
    /* lực đi pít-tông → thanh truyền → chốt khuỷu; càng nhạt dần khi áp suất về gần khí trời */
    const luc = K.luc * 55, oCanh = (canh ?? []).reduce((t, c) => t + (c.canh.luc ? c.k : 0), 0);
    const hienLuc = hien * toiNoi * muot(0.6, 1, oCanh) * muot(1.5, 4, luc); matLuc.opacity = 0.96 * hienLuc;
    nhomLuc.visible = hienLuc > 0.01;
    if (nhomLuc.visible) {
      const g = K.goc_khuyu, l = K.lac, chot = [hd.r * Math.cos(g), -hd.r * Math.sin(g)], yp = K.mat_pit_tong - vat.thong_so.chot_den_dinh_pit_tong;
      /* khí đẩy: mũi tên nằm trong lòng khí, ở mép gần người xem, đầu nhọn chạm vành mặt pít-tông nên không che pít-tông */
      for (const { z, t } of tenKhi) { const dai = Math.min(luc * 0.62, Math.sqrt(hd.Rs ** 2 - z * z) + hd.tamVom[1] - K.mat_pit_tong - 2); datTen(t, K.mat_pit_tong + 0.6 + dai, z, -1, 0, dai, 1.05, Math.sqrt(hd.R ** 2 - z * z)); }
      /* dọc thanh truyền: F / cos(lắc), bắt đầu dưới chân pít-tông; tiếp tuyến ở chốt khuỷu: phần lực làm trục quay */
      const duoi = vat.thong_so.chot_den_day_pit_tong + 5;
      datTen(tenBien, yp - duoi * Math.cos(l), -duoi * Math.sin(l), -Math.cos(l), -Math.sin(l), luc / Math.cos(l), 1.5);
      datTen(tenKhuyu, chot[0], chot[1], -Math.sin(g), -Math.cos(g), luc * Math.abs(Math.sin(g + l)) / Math.cos(l), 1.6);
    }
    /* màu theo kỳ; ngọn lửa lan từ bugi: phần chưa cháy còn màu nén */
    const dangChay = K.lua > 0 && K.lua < 1;
    um.uMau.value.copy(mau[dangChay ? 1 : tt.ky]); um.uLua.value.copy(mau[2]);
    um.uR.value = K.lua > 0 ? (0.06 + K.lua * 0.75) : 0;
    um.uDay.value = day / dv;
    um.uSang.value = tt.ky === 2 || dangChay ? Math.min(1, K.ap * 1.5) : 0;
    um.uDam.value = hien * (tt.ky === 1 ? 0.20 + 0.36 * muot(180, 360, u) : tt.ky === 2 ? 0.34 + 0.22 * K.ap : 0.22);
    den.intensity = tt.ky === 2 ? 1.6 * Math.min(1, K.ap * 1.3) * hien : 0;
    tia.material.opacity = K.tia_lua * hien; tia.visible = K.tia_lua > 0; tia.scale.setScalar(0.34 + 0.12 * K.tia_lua);

    let k = 0;
    const cao = dinh - day;
    /* hạt trong xi-lanh: chia đều theo thể tích nên bị ép sát lại khi nén */
    const coHat = tt.ky === 0 ? K.quet_hut : tt.ky === 3 ? 1 - 0.86 * muot(540, 716, u) : 1;
    tam.copy(mau[dangChay ? 1 : tt.ky]).lerp(trang, 0.42); /* phần chưa cháy còn màu nén; hạt lọt vào mặt lửa thì đổi màu lửa */
    const rLua = um.uR.value * dv, [bx, by, bz] = hd.dauBugi;
    for (let i = 0; i < SO.trong; i++, k++) {
      const rr = 23.2 * Math.sqrt(lan(i, 1)), a = lan(i, 2) * 6.2832 + Math.sin(u * 0.0174533 * 2 + i) * 0.05, w = lan(i, 3);
      const vom = Math.sqrt(Math.max(0, hd.Rs ** 2 - rr * rr)) + hd.tamVom[1] - dinh - 1.2;
      const x = rr * Math.cos(a), y = day + 1 + w * Math.max(0.4, cao + vom - 1), z = rr * Math.sin(a), chay = dangChay ? 1 - muot(0.75, 1, Math.hypot(x - bx, y - by, z - bz) / rLua) : 0;
      datHat(k, x, y, z, chay ? mLua.copy(tam).lerp(lua, chay) : tam, i / SO.trong < coHat ? 0.85 * hien : 0);
    }
    /* hạt hút: chạy theo thể tích đã hút, chỉ hiện khi xu-páp hút mở */
    const mHut = tt.so.hut_mm, aHut = muot(0.05, 1.4, mHut), fHut = K.quet_hut * 1.5 + (u < 180 ? 0 : (u - 180) / 260);
    tam.copy(mau[0]).lerp(trang, 0.35);
    for (let i = 0; i < SO.hut; i++, k++) {
      const w = (lan(i, 4) + fHut) % 1, t = w / 0.86, g = lan(i, 5) * 6.2832, rr = 8 * Math.sqrt(lan(i, 6));
      const q = dHut(Math.min(1, t));
      let x = rr * Math.cos(g), y = q.p[1] + rr * Math.sin(g) * q.ngang[0], z = q.p[2] + rr * Math.sin(g) * q.ngang[1];
      if (t > 1) { /* qua khe quanh nấm rồi toả xuống xi-lanh */
        const v = hd.hut, e = (t - 1) / 0.163, b = (v.k.ban_kinh + 1) * Math.min(1, 0.7 + e), c0 = hd.tamVom[1] + v.d[1] * (v.Df + 2), z0 = v.d[2] * (v.Df + 2);
        x = b * Math.cos(g); z = z0 + b * Math.sin(g) * v.d[1] - e * z0 * 0.5; y = c0 - b * Math.sin(g) * v.d[2] - e * Math.min(20, Math.max(2, cao));
      }
      datHat(k, x, y, z, tam, (z > 54 ? aHut * ngoai : aHut * hien) * Math.min(1, w * 9) * 0.95);
    }
    const mXaMm = tt.so.xa_mm, aXa = muot(0.05, 1.4, mXaMm), fXa = K.quet_xa * 2.1;
    tam.copy(mXa);
    for (let i = 0; i < SO.xa; i++, k++) {
      const w = (lan(i, 7) + fXa) % 1, g = lan(i, 8) * 6.2832, rr = 8 * Math.sqrt(lan(i, 9));
      const q = dXa(w);
      datHat(k, rr * Math.cos(g), q.p[1] + rr * Math.sin(g) * q.ngang[0], q.p[2] + rr * Math.sin(g) * q.ngang[1], tam, aXa * (q.p[2] < -54 ? ngoai : hien) * Math.min(1, (1 - w) * 7) * 0.9);
    }
    hatHinh.attributes.position.needsUpdate = hatHinh.attributes.aMau.needsUpdate = true;
    hat.material.uniforms.uCo.value = coDiem;
  }
  return { nhom, den, capNhat, get coLuc() { return nhom.visible && nhomLuc.visible; } };
}
