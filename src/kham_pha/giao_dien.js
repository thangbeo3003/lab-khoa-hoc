/* Giao diện Lab khám phá: đọc vat.json, dựng năm vùng (trên, trái, sân khấu, phải, dưới), nối với bộ máy. Không chứa kiến thức riêng của vật nào. */
import { taoMay, CHANG } from './may_kham_pha.js';
import { taoKiem } from './kiem.js';

const svg = (d, c = 18) => `<svg width="${c}" height="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HINH = {
  tich: svg('<path d="M20 6 9 17l-5-5" stroke-width="3.5"/>', 10), tim: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>', 16),
  phat: svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', 22), dung: svg('<path d="M8 5v14M16 5v14" stroke-width="4"/>', 22),
  lui: svg('<path d="M18 6v12l-8-6zM6 6v12" />', 20), toi: svg('<path d="M6 6v12l8-6zM18 6v12"/>', 20),
  ve: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', 18), lop: svg('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', 16),
  tin: svg('<path d="M4 6h16M4 12h16M4 18h10"/>', 16), do: svg('<path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7"/>', 16),
};
const CHANG_TEN = {
  tong_quan: ['Tổng quan', 'Vật nguyên vẹn, đang chạy'], soi_xuyen: ['Soi xuyên', 'Vỏ mờ đi, ruột vẫn chạy'],
  boc_tach: ['Bóc tách', 'Kéo thanh Tách rời để tháo'], chi_tiet: ['Chi tiết', 'Bấm một bộ phận để xem riêng'],
};
const NGUON = { khoa_hoc: 'công thức', bai_tu_dat: 'số của động cơ mẫu', sach: 'sách giáo khoa', stemlabs: 'STEMLabs' };
const so = (x, le = 0) => (Math.abs(x) < 0.5 * 10 ** -le ? 0 : x).toLocaleString('vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le });
const khongDau = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').replace(/[-\s]+/g, ' ').toLowerCase(); /* "xu pap" tìm ra "Xu-páp" */
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

export async function moTrang(goc0) {
  const q = new URLSearchParams(location.search);
  const id = (q.get('vat') || 'dong_co_xe_may').replace(/[^a-z0-9_]/g, '');
  const goc = `./assets/models/kham_pha/${id}/`;
  const r = await fetch(goc + 'vat.json');
  if (!r.ok) { goc0.innerHTML = '<p style="padding:24px">Chưa có vật này trong Lab khám phá.</p>'; return; }
  const vat = await r.json();
  const hoat = vat.hoat_dong, kyDs = hoat?.giai_doan ?? [], chuKy = hoat?.chu_ky ?? 0;
  document.title = `${vat.ten} · Lab khám phá 3D`;

  goc0.innerHTML = `
  <header class="kp-tren">
    <button class="nut-ngan" data-ngan="trai" aria-expanded="false">${HINH.tin}Thông tin</button>
    <div class="boc-lop"><button class="nut-lop" aria-expanded="false">${HINH.lop}Lớp</button>
      <div class="lop" role="group" aria-label="Bật tắt lớp">${[...vat.lop, ...(vat.lop_hieu_ung ? [vat.lop_hieu_ung] : [])].map((l) => `<button class="chip" data-lop="${l.id}" aria-pressed="true"><i>${HINH.tich}</i>${l.ten}</button>`).join('')}</div></div>
    <label class="keo">Tách rời<b data-so="tach">0 %</b><input type="range" min="0" max="100" value="0" data-keo="tach" aria-label="Tách rời"></label>
    ${vat.mat_cat ? `<label class="keo">${vat.mat_cat.ten}<b data-so="cat">0 %</b><input type="range" min="0" max="100" value="0" data-keo="cat" aria-label="Mặt cắt"></label>` : ''}
    <div class="tim">${HINH.tim}<input type="text" role="combobox" aria-expanded="false" aria-controls="tim-ds" autocomplete="off" placeholder="Tìm bộ phận" aria-label="Tìm bộ phận"><ul id="tim-ds" role="listbox" hidden></ul></div>
    <button class="nut-ngan" data-ngan="phai" aria-expanded="false">${HINH.do}Số đo</button>
  </header>
  <aside class="kp-trai">
    <h1>${vat.ten}</h1><p class="phu">${vat.phu_de ?? ''}</p><p class="cau">${vat.cau_mot_dong}</p>
    <nav class="chang" aria-label="Bốn chặng">${CHANG.map((c) => `<button data-chang="${c}">${CHANG_TEN[c][0]}<small>${CHANG_TEN[c][1]}</small></button>`).join('')}</nav>
    ${kyDs.length ? '<section class="ky" aria-live="off"><div class="ky-so"><b></b><span></span></div><p></p></section>' : ''}
  </aside>
  <main class="kp-san">
    <div class="nhan"><svg></svg></div><div class="re" hidden></div>
    <div class="goi">Kéo để xoay, cuộn để phóng, bấm một bộ phận để xem riêng</div>
    <button class="ve-goc" aria-label="Về góc nhìn đầu" title="Về góc nhìn đầu">${HINH.ve}</button>
    <div class="nap"><div>Đang lắp ${vat.manh.length} bộ phận<i></i></div></div>
  </main>
  <aside class="kp-phai">
    <section class="the" hidden></section>
    <section><h2 class="muc">Số đo lúc này</h2><dl class="so" data-song>${vat.so_do.map((s) => `<div data-id="${s.id}" title="Nguồn: ${NGUON[s.nguon] ?? s.nguon}"><dt>${s.ten}</dt><dd></dd></div>`).join('')}</dl></section>
    ${vat.do_thi ? `<section class="dt"><h2 class="muc">${vat.do_thi.ten}</h2><svg viewBox="0 0 264 172" role="img" aria-label="${vat.do_thi.ten}"></svg><div class="dt-meo" hidden></div></section>` : ''}
    <p class="nguon">${vat.do_thi?.ghi_chu ? vat.do_thi.ghi_chu + '. ' : ''}${vat.ghi_chu_mau ?? ''}</p>
  </aside>
  <footer class="kp-duoi" ${chuKy ? '' : 'hidden'}>
    <div class="dk"><button class="tron" data-dk="lui" aria-label="Lùi một kỳ" title="Lùi một kỳ">${HINH.lui}</button><button class="tron chinh" data-dk="phat" aria-label="Dừng"></button><button class="tron" data-dk="toi" aria-label="Tới kỳ sau" title="Tới kỳ sau">${HINH.toi}</button>
      <div class="toc" role="radiogroup" aria-label="Tốc độ">${(hoat?.toc_do ?? []).map((t) => `<button role="radio" data-toc="${t.ti_le}" aria-checked="${!!t.mac_dinh}">${t.ten}</button>`).join('')}</div></div>
    <div class="dai" role="slider" tabindex="0" aria-label="${hoat?.u ?? ''}" aria-valuemin="0" aria-valuemax="${chuKy}">
      <div class="dai-ky">${kyDs.map((k, i) => `<div style="--mau:${k.mau};flex:${k.den - k.tu}"><b class="chu-ky">0${i + 1}</b><span class="chu-ky">${k.ten}</span></div>`).join('')}</div><div class="dai-sk"></div><div class="kim"></div></div>
  </footer>`;

  const $ = (s) => goc0.querySelector(s), $$ = (s) => [...goc0.querySelectorAll(s)];
  const san = $('.kp-san'), nav = $('.chang'), the = $('.the'), nhan = $('.nhan'), nhanSvg = $('.nhan svg'), re = $('.re'), goi = $('.goi');
  const theoId = new Map(vat.manh.map((m) => [m.id, m]));
  const lopTen = new Map(vat.lop.map((l) => [l.id, l.ten]));
  let may = null;

  /* ---- khung hẹp: lộ trình lên thành một hàng, hai bảng thành ngăn ---- */
  const hep = matchMedia('(max-width:1100px)');
  const moNgan = (n) => { if (n) goc0.dataset.ngan = n; else delete goc0.dataset.ngan; $$('.nut-ngan').forEach((b) => b.setAttribute('aria-expanded', b.dataset.ngan === n)); };
  const xepHep = () => { if (hep.matches) goc0.insertBefore(nav, $('.kp-trai')); else { $('.cau').after(nav); moNgan(null); } };
  hep.addEventListener('change', xepHep); xepHep();
  $$('.nut-ngan').forEach((b) => b.addEventListener('click', () => moNgan(goc0.dataset.ngan === b.dataset.ngan ? null : b.dataset.ngan)));
  const bocLop = $('.boc-lop'), moLop = (b) => { bocLop.toggleAttribute('data-mo', b); $('.nut-lop').setAttribute('aria-expanded', b); };
  $('.nut-lop').addEventListener('click', () => moLop(!bocLop.hasAttribute('data-mo')));
  document.addEventListener('pointerdown', (e) => { if (!bocLop.contains(e.target)) moLop(false); if (!$('.tim').contains(e.target)) dongTim(); });

  /* ---- thẻ mảnh ---- */
  function veThe(idM) {
    const m = theoId.get(idM); the.hidden = !m; if (!m) return;
    the.innerHTML = `<span class="nhom">${lopTen.get(m.nhom)}</span><h2>${m.ten}</h2><p>${m.viec}</p>
      ${m.so_do ? `<dl class="so">${m.so_do.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
      <h3 class="muc">Nối với</h3><div class="noi">${m.noi_voi.map((n) => `<button data-noi="${n}">${theoId.get(n).ten}</button>`).join('')}</div>`;
    $('.kp-phai').scrollTop = 0;
  }
  the.addEventListener('click', (e) => { const b = e.target.closest('[data-noi]'); if (b) may.chon(b.dataset.noi); });

  /* ---- tìm mảnh ---- */
  const timO = $('.tim input'), timDs = $('.tim ul'); let timI = 0;
  const dongTim = () => { timDs.hidden = true; timO.setAttribute('aria-expanded', false); };
  const dauTen = (m, k) => (k && khongDau(m.ten).startsWith(k) ? 1 : 0);
  function loc() {
    const k = khongDau(timO.value.trim());
    const ds = vat.manh.filter((m) => !k || khongDau(m.ten).includes(k)).sort((a, b) => dauTen(b, k) - dauTen(a, k) || a.ten.localeCompare(b.ten, 'vi')); /* tên bắt đầu bằng chữ đang gõ đứng trước */
    timI = 0; timDs.innerHTML = ds.map((m, i) => `<li role="option" data-id="${m.id}" aria-selected="${!i}">${m.ten}<small>${lopTen.get(m.nhom)}</small></li>`).join('') || '<li aria-disabled="true">Không có bộ phận này</li>';
    timDs.hidden = false; timO.setAttribute('aria-expanded', true);
  }
  const chonTim = (li) => { if (li?.dataset.id) { may.chon(li.dataset.id); timO.value = ''; timO.blur(); dongTim(); } };
  timO.addEventListener('focus', loc); timO.addEventListener('input', loc);
  timO.addEventListener('keydown', (e) => {
    const ds = [...timDs.querySelectorAll('[data-id]')];
    if (e.key === 'Escape') { timO.blur(); dongTim(); } else if (e.key === 'Enter') chonTim(ds[timI]);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); timI = (timI + (e.key === 'ArrowDown' ? 1 : ds.length - 1)) % Math.max(1, ds.length); ds.forEach((l, i) => l.setAttribute('aria-selected', i === timI)); ds[timI]?.scrollIntoView({ block: 'nearest' }); }
    e.stopPropagation();
  });
  timDs.addEventListener('pointerdown', (e) => { e.preventDefault(); chonTim(e.target.closest('li')); });

  /* ---- đồ thị ---- */
  let dt = null;
  function dungDoThi() {
    if (!vat.do_thi || !may.hd.duongDoThi) return;
    const { x, y } = vat.do_thi, s = $('.dt svg'), T = 30, P = 258, Tr = 14, D = 142;
    const X = (v) => T + (v - x.tu) / (x.den - x.tu) * (P - T), Y = (v) => D - (v - y.tu) / (y.den - y.tu) * (D - Tr);
    const doan = may.hd.duongDoThi();
    s.innerHTML = `${y.vach.map((v) => `<line x1="${T}" x2="${P}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#eceaf3' : '#8b89a1'}"/><text class="so-truc" x="${T - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${x.vach.map((v) => `<text class="so-truc" x="${X(v)}" y="${D + 14}" text-anchor="middle">${v}</text>`).join('')}
      <text x="${P}" y="${D + 28}" text-anchor="end">${x.ten} (${x.don_vi})</text><text x="${T + 4}" y="${Tr - 4}">${y.don_vi}</text>
      ${doan.map((d) => `<path data-ky="${d.ky}" d="M${d.diem.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}" fill="none" stroke="${kyDs[d.ky].mau}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
      ${vat.do_thi.nhan.map((n) => `${n.ky.map((k, i) => `<rect x="${X(n.x) + i * 11}" y="${Y(n.y) - 7}" width="9" height="4" rx="1.5" fill="${kyDs[k].mau}"/>`).join('')}<text class="ten-ky" x="${X(n.x) + n.ky.length * 11 + 3}" y="${Y(n.y)}">${n.ten}</text>`).join('')}
      <circle r="6" fill="#090a2b" stroke="#fff" stroke-width="2"/>`;
    const cham = s.querySelector('circle'), duong = [...s.querySelectorAll('path')], meo = $('.dt-meo');
    dt = (t) => { cham.setAttribute('cx', X(t.so[x.id])); cham.setAttribute('cy', Y(t.so[y.id])); duong.forEach((p) => p.setAttribute('stroke-width', +p.dataset.ky === t.ky ? 3.5 : 2)); };
    const moi = doan.flatMap((d) => d.diem.map((p) => ({ p, ky: d.ky })));
    s.addEventListener('pointermove', (e) => {
      const b = s.getBoundingClientRect(), k = 264 / b.width, mx = (e.clientX - b.left) * k, my = (e.clientY - b.top) * k;
      const g = moi.reduce((a, m) => { const d = Math.hypot(X(m.p[0]) - mx, Y(m.p[1]) - my); return d < a.d ? { d, m } : a; }, { d: 40 }).m;
      meo.hidden = !g; if (g) { meo.textContent = `${kyDs[g.ky].ten}: ${so(g.p[0])} ${x.don_vi}, ${so(g.p[1], 1)} ${y.don_vi}`; meo.style.left = `${Math.min(b.width - 80, Math.max(80, X(g.p[0]) / k))}px`; meo.style.top = `${s.offsetTop + Y(g.p[1]) / k}px`; }
    });
    s.addEventListener('pointerleave', () => { meo.hidden = true; });
  }

  /* ---- dải giai đoạn ---- */
  const dai = $('.dai'), kim = $('.kim');
  function dungDai() {
    const p = (u) => u / chuKy * 100;
    $('.dai-sk').innerHTML = (may.hd.suKien ?? []).map((s, i) => {
      if (s.tai !== undefined) return `<em style="left:${p(s.tai)}%">${s.ten}</em>`;
      const mau = kyDs[s.ky].mau, d = [];
      for (const n of [-chuKy, 0, chuKy]) { const a = Math.max(0, s.tu + n), b = Math.min(chuKy, s.den + n); if (b > a) d.push([a, b]); }
      return d.map(([a, b]) => `<span style="--mau:${mau};top:0;left:${p(a)}%;width:${p(b - a)}%">${b - a > 40 ? s.ten : ''}</span>`).join('');
    }).join('');
  }
  const keoDai = (e) => { const b = dai.getBoundingClientRect(); may.datU(Math.max(0, Math.min(chuKy - 0.01, (e.clientX - b.left) / b.width * chuKy))); };
  dai.addEventListener('pointerdown', (e) => { dai.setPointerCapture(e.pointerId); keoDai(e); });
  dai.addEventListener('pointermove', (e) => { if (dai.hasPointerCapture(e.pointerId)) keoDai(e); });
  dai.addEventListener('keydown', (e) => { const b = { ArrowLeft: -5, ArrowRight: 5, PageDown: -45, PageUp: 45 }[e.key]; if (b) { e.preventDefault(); may.datU(may.trangThai.u + b); } });
  /* lùi, tới: nhảy tới khoảnh khắc đáng xem của kỳ trước, kỳ sau */
  const nhayKy = (d) => {
    const k = (may.song.ky + d + kyDs.length) % kyDs.length, g = kyDs[k];
    may.datU(hoat.khoanh_khac?.find((x) => x.u >= g.tu && x.u < g.den)?.u ?? (g.tu + g.den) / 2);
  };

  /* ---- nhãn lớn ở chặng Tổng quan: đứng ngoài hình, nối vào vật bằng nét ---- */
  const nhanO = (vat.nhan_tong_quan ?? []).map((n) => {
    const b = el(`<button class="${n.ben}">${n.ten}${n.phu ? `<small>${n.phu}</small>` : ''}</button>`); nhan.appendChild(b);
    b.addEventListener('click', () => may.chon(n.manh));
    const ns = 'http://www.w3.org/2000/svg', d = document.createElementNS(ns, 'line'), c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 3); nhanSvg.append(d, c);
    return { n, b, d, c, cao: 44 };
  });
  function datNhan() {
    const hien = may.trangThai.chang === 'tong_quan' && may.trangThai.tach < 0.01; nhan.style.opacity = hien ? 1 : 0; nhan.style.visibility = hien ? '' : 'hidden';
    if (!hien) return;
    const W = san.clientWidth, H = san.clientHeight, leN = hep.matches ? 138 : 146;
    for (const ben of ['trai', 'phai']) {
      const ds = nhanO.filter((o) => o.n.ben === ben).map((o) => ({ o, p: may.chieuMoc(o.n.manh, o.n.moc) })).sort((a, b) => a.p.y - b.p.y);
      let duoi = 26; const x = ben === 'trai' ? leN - 8 : W - leN + 8;
      ds.forEach(({ o, p }, i) => {
        const conLai = ds.length - i - 1, y = Math.max(duoi, Math.min(H - 60 - conLai * 58, p.y)); duoi = y + 58;
        o.b.style.left = `${x}px`; o.b.style.top = `${y - 14}px`;
        const dx = ben === 'trai' ? x + 7 : x - 7;
        o.d.setAttribute('x1', dx); o.d.setAttribute('y1', y); o.d.setAttribute('x2', p.x); o.d.setAttribute('y2', p.y); o.c.setAttribute('cx', p.x); o.c.setAttribute('cy', p.y);
        const tat = may.trangThai.lop[theoId.get(o.n.manh).nhom] === false; for (const e of [o.b, o.d, o.c]) e.style.display = tat ? 'none' : '';
      });
    }
  }

  /* ---- cập nhật theo khung hình ---- */
  const soO = new Map($$('[data-song] [data-id]').map((d) => [d.dataset.id, d]));
  let kyCu = -1, lucSo = 0, uCu = -1;
  function khungHinh(t) {
    datNhan();
    if (chuKy) { kim.style.left = `${t.u / chuKy * 100}%`; }
    if (t.ky !== kyCu && kyDs.length) {
      kyCu = t.ky; const k = kyDs[t.ky], o = $('.ky');
      o.style.setProperty('--mau', k.mau); o.style.setProperty('--mau-chu', k.mau_chu ?? k.mau);
      $('.ky-so b').textContent = `0${t.ky + 1}`; $('.ky-so span').textContent = k.ten; $('.ky p').textContent = k.cau.join(' ');
      $$('.dai-ky div').forEach((d, i) => d.classList.toggle('dang', i === t.ky));
    }
    dt?.(t);
    const bay = performance.now();
    if (t.u !== uCu && (!may.trangThai.chay || bay - lucSo > 90)) {
      lucSo = bay; uCu = t.u; dai.setAttribute('aria-valuenow', Math.round(t.u));
      for (const s of vat.so_do) {
        const v = t.so[s.id], o = soO.get(s.id), chu = typeof v === 'number' ? so(v, s.le ?? 0) : v;
        o.lastElementChild.innerHTML = `${chu}${s.don_vi ? (s.don_vi === '°' ? '°' : `<small>${s.don_vi}</small>`) : ''}`;
        o.classList.toggle('loe', v === 'Đánh lửa');
      }
    }
  }
  const datKeo = (ten, v) => { const i = $(`[data-keo="${ten}"]`); if (!i) return; const p = Math.round(v * 100); i.value = p; i.style.setProperty('--p', `${p}%`); $(`[data-so="${ten}"]`).textContent = `${p} %`; };

  function khiDoi(loai, v) {
    if (loai === 'khung') return may && khungHinh(v);
    if (loai === 'chay') { const b = $('[data-dk="phat"]'); b.innerHTML = v ? HINH.dung : HINH.phat; b.setAttribute('aria-label', v ? 'Dừng' : 'Phát'); b.title = v ? 'Dừng' : 'Phát'; }
    if (loai === 'tach') datKeo('tach', v);
    if (loai === 'cat') datKeo('cat', v);
    if (loai === 'toc_do') $$('[data-toc]').forEach((b) => b.setAttribute('aria-checked', Math.abs(+b.dataset.toc - v) < 1e-9));
    if (loai === 'lop') $(`[data-lop="${v.id}"]`)?.setAttribute('aria-pressed', v.b);
    if (loai === 're') { re.hidden = !v.id; if (v.id) { const b = san.getBoundingClientRect(); re.textContent = theoId.get(v.id).ten; const x = v.x - b.left; re.style.left = `${Math.min(x, b.width - re.offsetWidth - 22)}px`; re.style.top = `${v.y - b.top}px`; } }
    if (loai === 'chang') {
      $$('[data-chang]').forEach((b) => (b.dataset.chang === v ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      veThe(v === 'chi_tiet' ? may.trangThai.chon : null);
      if (hep.matches && v === 'chi_tiet') moNgan('phai');
      datLe();
    }
  }
  const datLe = () => { const c = may.trangThai.chang, n = hep.matches ? 138 : 146; may.datLe(c === 'tong_quan' ? { trai: n, phai: n, tren: 22, duoi: 38 } : { trai: 26, phai: 26, tren: 24, duoi: 40 }); };

  /* ---- nạp bộ máy ---- */
  try {
    may = await taoMay({
      khung: san, goc, vat, khiDoi, tienDo: (p) => $('.nap i').style.setProperty('--p', `${Math.round(p * 100)}%`),
      taiHoatDong: async () => (hoat ? (await import(`./${hoat.mo_dun}`)).taoHoatDong : null),
      taiHieuUng: async () => (hoat?.hieu_ung ? (await import(`./${hoat.hieu_ung}`)).taoHieuUng : null),
    });
  } catch (e) { $('.nap').firstElementChild.textContent = 'Không mở được mô hình 3D. Tải lại trang để thử lại.'; throw e; }
  san.prepend(may.renderer.domElement);
  dungDoThi(); if (chuKy) dungDai();

  $$('[data-chang]').forEach((b) => b.addEventListener('click', () => may.datChang(b.dataset.chang)));
  $$('[data-lop]').forEach((b) => b.addEventListener('click', () => may.datLop(b.dataset.lop, b.getAttribute('aria-pressed') !== 'true')));
  $$('[data-keo]').forEach((i) => i.addEventListener('input', () => (i.dataset.keo === 'tach' ? may.datTach(i.value / 100) : may.datCat(i.value / 100))));
  $$('[data-toc]').forEach((b) => b.addEventListener('click', () => { may.datTocDo(+b.dataset.toc); may.phat(true); }));
  $('[data-dk="phat"]').addEventListener('click', () => may.phat());
  $('[data-dk="lui"]').addEventListener('click', () => nhayKy(-1));
  $('[data-dk="toi"]').addEventListener('click', () => nhayKy(1));
  $('.ve-goc').addEventListener('click', () => may.veLaiGoc());
  may.renderer.domElement.addEventListener('pointerdown', () => { goi.style.opacity = 0; }, { once: true });
  document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('button,input')) { e.preventDefault(); may.phat(); } });

  /* ---- trạng thái theo đường dẫn ---- */
  khiDoi('chay', true);
  if (q.has('u')) may.datU(+q.get('u'));
  const chang = CHANG.includes(q.get('chang')) ? q.get('chang') : 'tong_quan';
  if (q.has('chon') && theoId.has(q.get('chon'))) may.chon(q.get('chon')); else may.datChang(chang);
  if (q.has('tach')) may.datTach(q.get('tach') / 100);
  if (q.has('cat')) may.datCat(q.get('cat') / 100);
  if ([...q.keys()].some((k) => k !== 'vat')) may.toiDich();
  $('.nap').style.opacity = 0; setTimeout(() => $('.nap').remove(), 450);

  window.__khamPha = may;
  window.__kiemKhamPha = taoKiem({ may, vat, goc0, san });
}
