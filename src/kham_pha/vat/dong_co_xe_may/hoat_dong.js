/* Hoạt động của động cơ 4 kỳ: mọi thứ tính từ MỘT số u = góc trục khuỷu (0–720°).
   Hàm thuần: cùng u luôn cho cùng kết quả, không dùng thời gian, không nhớ trạng thái trước. Không phụ thuộc Three.js (node --test chạy được).
   Khung vật (mm): Y dọc trục xi-lanh, X dọc trục khuỷu, Z hướng cổ hút. Số đo lấy từ vat.json (thong_so), cùng nguồn với tập lệnh Blender. */

const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const cong = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const nhan = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const gocChuan = (u) => ((u % 720) + 720) % 720;

export function taoHoatDong(vat) {
  const K = vat.thong_so;
  const r = K.hanh_trinh / 2, L = K.dai_thanh_truyen, R = K.duong_kinh / 2;
  const dienTich = Math.PI * R * R;

  /* ---- buồng đốt hình vòm, xu-páp ---- */
  const matXiLanh = r + L + K.chot_den_dinh_pit_tong + K.khe_dinh;
  const h = K.vom_buong_dot;
  const Rs = (R * R + h * h) / (2 * h);
  const tamVom = [0, matXiLanh + h - Rs, 0];
  const truCam = [0, K.truc_cam_y, 0];

  function taoVan(k) {
    const f = k.nghieng_do * RAD, dau = Math.sign(f);
    const d = [0, Math.cos(f), Math.sin(f)];
    const Df = Math.sqrt(Rs * Rs - k.ban_kinh ** 2);
    const P = [0, K.co_mo.truc_y, K.co_mo.truc_z * dau];
    const T = cong(tamVom, nhan(d, K.dau_than_xu_pap + K.co_mo.dau_an));
    const v = cong(T, nhan(P, -1));
    const rho = Math.hypot(...v);
    let w0 = Math.atan2(v[2], v[1]) - Math.atan2(d[2], d[1]);
    w0 = ((w0 + Math.PI) % TAU + TAU) % TAU - Math.PI;
    const doc = cham(cong(P, nhan(tamVom, -1)), d);
    /* độ nâng theo góc mở, góc đóng; sin² để vận tốc bằng 0 ở hai đầu */
    const nang = (u) => {
      const x = gocChuan(u - k.mo_do) / (k.dong_do - k.mo_do);
      return x > 0 && x < 1 ? K.nang_xu_pap * Math.sin(Math.PI * x) ** 2 : 0;
    };
    /* góc cò mổ để đầu ấn luôn chạm đuôi xu-páp */
    const gocCoMo = (s) => {
      const c = (K.dau_than_xu_pap - s + K.co_mo.dau_an - doc) / rho;
      return Math.sign(w0) * Math.acos(Math.max(-1, Math.min(1, c))) - w0;
    };
    return { k, f, d, dau, Df, P, nang, gocCoMo };
  }
  const hut = taoVan(K.xu_pap_hut), xa = taoVan(K.xu_pap_xa);

  /* ---- tay quay con trượt ---- */
  const chotPitTong = (u) => { const a = u * RAD, z = r * Math.sin(a); return r * Math.cos(a) + Math.sqrt(L * L - z * z); };
  const cachDinh = (u) => r + L - chotPitTong(u);

  /* ---- thể tích, áp suất (Otto lí tưởng) ---- */
  const quet = dienTich * K.hanh_trinh;
  const chom = (a, b) => Math.PI * a * (3 * b * b + a * a) / 6;
  /* thể tích buồng đốt đo từ HÌNH: chỏm vòm + khe đỉnh − phần nấm xu-páp phẳng che mất */
  const buongDotHinh = chom(h, R) + dienTich * K.khe_dinh - [hut, xa].reduce((t, v) => t + chom(Rs - v.Df, v.k.ban_kinh), 0);
  const buongDot = quet / (K.ti_so_nen - 1);
  const theTich = (u) => buongDot + dienTich * cachDinh(u);
  const p0 = K.ap_suat_nap_bar, g = K.so_mu_doan_nhiet, Vmax = quet + buongDot;
  const pNen = p0 * K.ti_so_nen ** g;
  const pNo = pNen * K.ti_so_tang_ap;
  const apSuat = (u) => {
    const w = gocChuan(u);
    if (w < 180) return p0;
    if (w < 360) return p0 * (Vmax / theTich(w)) ** g;
    if (w < 540) return pNo * (buongDot / theTich(w)) ** g;
    return p0;
  };

  /* ---- đường xích: qua đỉnh đĩa cam → nhánh −Z → đĩa trục khuỷu → nhánh +Z ---- */
  const X = K.xich;
  const R1 = X.buoc / (2 * Math.sin(Math.PI / X.rang_truc_khuyu)), R2 = X.buoc / (2 * Math.sin(Math.PI / X.rang_cam));
  const A1 = X.buoc * X.rang_truc_khuyu / TAU, A2 = X.buoc * X.rang_cam / TAU;
  const psi = Math.asin((R2 - R1) / truCam[1]);
  const Lcam = A2 * (Math.PI + 2 * psi), Lth = Math.sqrt(truCam[1] ** 2 - (R2 - R1) ** 2), Lkh = A1 * (Math.PI - 2 * psi);
  const daiXich = X.buoc * X.so_mat;
  const at = Math.PI / 2 + psi;
  const cung = (c, rr, a) => [c + rr * Math.cos(a), rr * Math.sin(a)];
  const giua = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function diemXich(s) {
    s = ((s % daiXich) + daiXich) % daiXich;
    if (s < Lcam) return cung(truCam[1], R2, at - s / A2);
    s -= Lcam;
    if (s < Lth) return giua(cung(truCam[1], R2, -at), cung(0, R1, -at), s / Lth);
    s -= Lth;
    if (s < Lkh) return cung(0, R1, -at - s / A1);
    return giua(cung(0, R1, at), cung(truCam[1], R2, at), (s - Lkh) / Lth);
  }

  /* ---- đường khí: họng ga → cổ hút → sau nấm xu-páp hút; sau nấm xu-páp xả → ống xả ---- */
  const bez = (p, n) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), q = 1 - t;
    return [0, 1, 2].map((c) => q ** 3 * p[0][c] + 3 * q * q * t * p[1][c] + 3 * q * t * t * p[2][c] + t ** 3 * p[3][c]);
  });
  const congKhi = (v) => bez([cong(tamVom, nhan(v.d, v.Df + 5)), cong(tamVom, nhan(v.d, v.Df + 13)), [0, 169, 32 * v.dau], [0, 170, 54 * v.dau]], 12);
  const vong = (y, z, rr, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [0, y + rr * Math.cos(a), z + rr * Math.sin(a)]; });
  const duongHut = [[0, 72, 98], [0, 110, 98], ...vong(142, 70, 28, Math.PI / 2, 0, 8), [0, 170, 62], ...congKhi(hut).reverse()];
  const duongXa = [...congKhi(xa), [0, 170, -62], ...vong(134, -66, 36, 0, -Math.PI / 2, 8), [0, 80, -103], [0, 20, -105.5], [0, -14, -108]];

  const truBugi = [Math.sin(K.bugi.nghieng_do * RAD), Math.cos(K.bugi.nghieng_do * RAD), 0];
  const dauBugi = cong(tamVom, nhan(truBugi, 27));
  const gocDanhLua = 360 - K.bugi.danh_lua_truoc_dct_do;
  const cacKy = vat.hoat_dong.giai_doan;
  const muot = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* ống xả ấm dần từ lúc xu-páp xả mở, nguội dần sang kỳ hút sau; hết vòng thì về đúng mức đầu */
  const amOng = (u) => { const d = gocChuan(u - xa.k.mo_do); return muot(0, 140, d) * (1 - muot(200, 320, d)); };

  function trangThai(uVao) {
    const u = gocChuan(uVao), a = u * RAD;
    const y = chotPitTong(u), x = r + L - y;
    const sHut = hut.nang(u), sXa = xa.nang(u);
    const lac = Math.asin(r * Math.sin(a) / L);
    const caoLo = K.dau_lo_xo - K.chan_lo_xo;
    const pit = { dich: [0, y - r - L, 0] };
    const quayKhuyu = { quay: -a }, quayCam = { quay: -a / 2 };
    const ky = cacKy.findIndex((k) => u >= k.tu && u < k.den);
    const p = apSuat(u);
    const qua = u - gocDanhLua;
    return {
      u, ky,
      /* mỗi mảnh: dich (mm, khung vật), quay (rad quanh trục X qua gốc mảnh), co (tỉ lệ dọc trục riêng) — so với tư thế trong GLB */
      manh: {
        truc_khuyu: quayKhuyu, banh_da: quayKhuyu, banh_rang_so_cap: quayKhuyu, dia_xich_truc_khuyu: quayKhuyu,
        truc_cam: quayCam, dia_xich_cam: quayCam,
        thanh_truyen: { dich: [0, r * Math.cos(a) - r, -r * Math.sin(a)], quay: lac },
        pit_tong: pit, xec_mang: pit, chot_pit_tong: pit,
        xu_pap_hut: { dich: nhan(hut.d, -sHut) }, xu_pap_xa: { dich: nhan(xa.d, -sXa) },
        lo_xo_hut: { co: (caoLo - sHut) / caoLo }, lo_xo_xa: { co: (caoLo - sXa) / caoLo },
        co_mo_hut: { quay: hut.gocCoMo(sHut) }, co_mo_xa: { quay: xa.gocCoMo(sXa) },
        ong_xa: { am: amOng(u) }, /* am: độ nóng 0–1, bộ máy chung tô màu */
      },
      so: {
        goc: u, pit_tong_mm: x, hut_mm: sHut, xa_mm: sXa,
        bugi: qua >= 0 && qua < 15 ? 'Đánh lửa' : 'Nghỉ',
        ap_suat_bar: p, vong_phut: K.vong_phut, the_tich_cm3: theTich(u) / 1000,
      },
      khi: {
        mat_pit_tong: y + K.chot_den_dinh_pit_tong,
        /* tia lửa loé rồi tắt trong 15°; ngọn lửa lan ra từ bugi tới hết buồng đốt trong 45° */
        tia_lua: qua >= 0 && qua < 15 ? 1 - qua / 15 : 0,
        lua: u >= 540 || qua < 0 ? 0 : Math.min(1, qua / 45),
        ap: p / pNo,
        /* lực khí đẩy pít-tông (phần áp suất hơn khí trời, so với lúc lớn nhất); chỉ kỳ nổ mới sinh công */
        luc: u >= 360 && u < 540 ? Math.max(0, p - p0) / (pNo - p0) : 0,
        goc_khuyu: a, lac,
        quet_hut: u < 210 ? theTich(Math.min(u, 180)) / Vmax : 1,
        quet_xa: Math.max(0, Math.min(1, (gocChuan(u - xa.k.mo_do)) / (xa.k.dong_do - xa.k.mo_do))),
      },
      xich_mm: A1 * a,
    };
  }

  /* đồ thị áp suất – thể tích: bốn đoạn, mỗi kỳ một đoạn */
  function duongDoThi() {
    const doan = cacKy.map((k, i) => {
      const d = [];
      for (let u = k.tu; u <= k.den; u += 6) { const w = Math.min(u, k.den - 1e-6); d.push([theTich(w) / 1000, apSuat(w)]); }
      return { ky: i, diem: d };
    });
    doan[2].diem.unshift([buongDot / 1000, pNen]);
    doan[3].diem.unshift(doan[2].diem[doan[2].diem.length - 1]);
    return doan;
  }

  return {
    trangThai, duongDoThi, diemXich, daiXich, theTich, apSuat, chotPitTong, cachDinh, buongDot, buongDotHinh, quet, duongHut, duongXa, dauBugi,
    hut, xa, matXiLanh, tamVom, Rs, R, L, r, gocDanhLua,
    /* khoảng mở của từng xu-páp và lúc đánh lửa, để vẽ lên dải 720° */
    suKien: [
      { ten: 'Xu-páp hút mở', tu: K.xu_pap_hut.mo_do, den: K.xu_pap_hut.dong_do, ky: 0 },
      { ten: 'Xu-páp xả mở', tu: K.xu_pap_xa.mo_do, den: K.xu_pap_xa.dong_do, ky: 3 },
      { ten: 'Đánh lửa', tai: gocDanhLua },
    ],
  };
}
