/* Giao diện Lab khám phá: đọc vat.json, dựng năm vùng (trên, trái, sân khấu, phải, dưới), nối với bộ máy. Không chứa kiến thức riêng của vật nào.
   Bố cục và mười vai của nút: DEFINE_LAB_KHAM_PHA_3D mục 6, 6a. Mỗi nút mang data-vai (n1 n2 n3 c1 c2 c3 c4 d1 d2 t1); data-dang tách hai hình của cùng một vai. */
import { taoMay, CHANG } from './may_kham_pha.js';
import { taoKiem } from './kiem.js';

/* icon Lucide, nét 2, vẽ thẳng trong mã */
const svg = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const HINH = {
  tich: svg('<path d="M20 6 9 17l-5-5"/>'), tim: svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'), dong: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  phat: svg('<path d="M6 3v18l14-9Z"/>'), dung: svg('<path d="M8 5v14M16 5v14"/>'),
  lui: svg('<path d="M19 20 9 12l10-8ZM5 19V5"/>'), toi: svg('<path d="m5 4 10 8-10 8ZM19 5v14"/>'),
  ve: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'), ngam: svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  phai: svg('<path d="m9 18 6-6-6-6"/>'), trai: svg('<path d="m15 18-6-6 6-6"/>'),
  mat: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  mat_an: svg('<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/>'),
  cay: svg('<path d="M21 12h-8M21 6H8M21 18h-8M3 6v4c0 1.1.9 2 2 2h3M3 10v6c0 1.1.9 2 2 2h3"/>'), tin: svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
  chinh: svg('<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>'),
};
/* hai khuôn điều khiển dùng lại nhiều lần */
const congTac = (ten, thuoc, bat = true) => `<button class="cong-tac" data-vai="c3" role="switch" aria-checked="${bat}" ${thuoc}><i></i>${ten}</button>`;
const keo = (ten, id) => `<label class="keo">${ten}<b data-so="${id}">0 %</b><input type="range" min="0" max="100" value="0" data-keo="${id}" data-vai="c4" aria-label="${ten}"></label>`;
const keoTham = (t) => `<label class="keo">${t.ten}<b data-tham-so="${t.id}"></b><input type="range" min="${t.tu}" max="${t.den}" step="${t.buoc}" value="${t.mac_dinh}" data-tham="${t.id}" data-vai="c4" aria-label="${t.ten}"></label>`; /* tham số của vật, khai ở vat.tham_so */
const CHANG_TEN = {
  tong_quan: ['Tổng quan', 'Vật nguyên vẹn, đang chạy'], soi_xuyen: ['Soi xuyên', 'Vỏ mờ đi, ruột vẫn chạy'],
  boc_tach: ['Bóc tách', 'Kéo thanh Tách rời để tháo'], chi_tiet: ['Chi tiết', 'Xem riêng một bộ phận'],
};
const NGUON_CHUNG = { khoa_hoc: 'công thức', bai_tu_dat: 'số của vật mẫu', sach: 'sách giáo khoa', stemlabs: 'STEMLabs' }; /* vật gọi khác thì khai `goi_nguon` */
const DT = { rong: 284, cao: 150 }; /* khung vẽ đồ thị, bằng bề ngang bảng phải ở 1440 để chữ giữ cỡ thật */
const so = (x, le = 0) => (Math.abs(x) < 0.5 * 10 ** -le ? 0 : x).toLocaleString('vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le }).replace('-', '−');
const khongDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[-\s]+/g, ' ').toLowerCase(); /* "xu pap" tìm ra "Xu-páp" */
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

export async function moTrang(goc0) {
  const q = new URLSearchParams(location.search);
  const id = (q.get('vat') || 'dong_co_xe_may').replace(/[^a-z0-9_]/g, '');
  const goc = `./assets/models/kham_pha/${id}/`;
  const r = await fetch(goc + 'vat.json');
  if (!r.ok) { goc0.innerHTML = '<p style="padding:24px">Chưa có vật này trong Lab khám phá.</p>'; return; }
  const vat = await r.json();
  const NGUON = { ...NGUON_CHUNG, ...vat.goi_nguon };
  const hoat = vat.hoat_dong, kyDs = hoat?.giai_doan ?? [], chuKy = hoat?.chu_ky ?? 0;
  const theoCanh = hoat?.loai === 'canh', thamKeo = (vat.tham_so ?? []).filter((t) => t.kieu === 'keo'); /* tham số kiểu chọn đã nằm ở dải dưới (mỗi mốc đặt giá trị qua `dat`) nên không vẽ thêm nút */
  const soKy = (i) => kyDs[i].ky_hieu ?? `0${i + 1}`;
  goc0.toggleAttribute('data-canh', theoCanh);
  document.title = `${vat.ten} · Lab khám phá 3D`;
  const goi_ky = hoat?.goi_giai_doan ?? 'giai đoạn'; /* động cơ gọi là "kỳ", vật khác gọi theo hồ sơ của nó */
  const coTieuDiem = kyDs.length > 0 && kyDs.every((k) => k.tieu_diem);
  const nhomManh = vat.lop.map((l) => ({ ...l, ds: vat.manh.filter((m) => m.nhom === l.id) })).filter((l) => l.ds.length);
  /* gọi lúc nào cũng được: đợi trang sẵn sàng rồi mới chấm */
  let xongNap; const sanSang = new Promise((ok) => { xongNap = ok; });
  window.__kiemKhamPha = async (o) => (await sanSang)(o);

  const dongSo = (ds) => `<dl class="so">${ds.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  goc0.innerHTML = `
  <header class="tren">
    <button class="n2" data-vai="n2" data-ngan="trai" aria-expanded="false" aria-controls="kp-trai">${HINH.cay}Bộ phận</button>
    <div class="ten"><h1>${vat.ten}</h1><small>${vat.phu_de ?? ''}</small></div>
    <button class="n2" data-vai="n2" data-ngan="phai" aria-expanded="false" aria-controls="kp-phai">${HINH.tin}Thông tin</button>
    <nav class="buoc-ds" aria-label="Bốn chặng">${CHANG.map((c, i) => `${i ? '<s></s>' : ''}<button class="buoc" data-vai="c1" data-chang="${c}" title="${CHANG_TEN[c][1]}"><i data-so-buoc="${i + 1}">${i + 1}</i>${CHANG_TEN[c][0]}</button>`).join('')}</nav>
  </header>
  <aside class="trai" id="kp-trai" aria-label="Bộ phận">
    <div class="dau-bang"><h2 id="bp-ten">Bộ phận</h2><small data-bp="so">${vat.manh.length}</small><button class="n3" data-vai="n3" data-bp="gap">Thu gọn hết</button></div>
    <div class="tim">${HINH.tim}<input type="text" autocomplete="off" spellcheck="false" placeholder="Tìm bộ phận" aria-label="Tìm bộ phận" aria-controls="kp-cay"><button class="n3 icon" data-vai="n3" data-bp="xoa" aria-label="Xoá chữ tìm" title="Xoá chữ tìm" hidden>${HINH.dong}</button></div>
    <ul class="cay" id="kp-cay" role="tree" aria-labelledby="bp-ten">${nhomManh.map((l) => `<li role="treeitem" aria-level="1" aria-expanded="true" data-nhom="${l.id}" aria-label="${l.ten}, ${l.ds.length} bộ phận" tabindex="-1"><div class="nhom" data-vai="d1" data-dang="nhóm">${HINH.phai}<span>${l.ten}</span><small>${l.ds.length}</small><button class="n3 icon" data-vai="n3" data-lop="${l.id}" aria-label="Ẩn nhóm ${l.ten}" title="Ẩn nhóm ${l.ten}">${HINH.mat}</button></div>
      <ul role="group">${l.ds.map((m) => `<li class="dong" data-vai="d1" data-dang="dòng" id="bp-${m.id}" role="treeitem" aria-level="2" aria-selected="false" data-manh="${m.id}" tabindex="-1">${m.ten}</li>`).join('')}</ul></li>`).join('')}</ul>
    <p class="khong-co" hidden>Không có bộ phận này</p>
  </aside>
  <main class="san toi">
    <div class="nhan"><svg></svg></div><div class="re" hidden></div>
    <div class="chu-thich" aria-hidden="true"><svg></svg></div>
    <div class="dau">
      <button class="n2" data-vai="n2" data-xem="toan" hidden>${HINH.trai}Toàn cảnh</button>
      <button class="n2 mo-xem" data-vai="n2" aria-expanded="false" aria-controls="kp-xem">${HINH.chinh}Xem</button>
      <div class="xem" id="kp-xem" role="group" aria-label="Xem">
        ${keo('Tách rời', 'tach')}${vat.mat_cat ? keo(vat.mat_cat.ten, 'cat') : ''}
        ${vat.lop_hieu_ung ? congTac(vat.lop_hieu_ung.ten, `data-lop="${vat.lop_hieu_ung.id}"`) : ''}${congTac('Nhãn', 'data-nhan')}
      </div>
    </div>
    <div class="day">
      ${coTieuDiem ? `<button class="n1" data-vai="n1" data-xem="tung">${HINH.phat}Xem từng ${goi_ky}</button>${chuKy ? congTac(`Máy quay theo ${goi_ky}`, 'data-xem="theo"', false) : ''}` : ''}
      <button class="n2" data-vai="n2" data-xem="ve" hidden>${HINH.ngam}Về tiêu điểm</button>
      <button class="n2 tron" data-vai="n2" data-xem="goc" aria-label="Về góc đầu" title="Về góc đầu">${HINH.ve}</button>
    </div>
    <div class="luot" role="group" aria-label="Xem từng ${goi_ky}" hidden><ol>${['Toàn cảnh', ...kyDs.map((k) => k.ten)].map((t, i) => (kyDs[i - 1]?.tieu_diem?.bo_qua_luot ? '' : `<li data-buoc="${i - 1}">${t}</li>`)).join('')}</ol>
      ${congTac('Tự chạy', 'data-xem="tu_chay"')}<button class="n1" data-vai="n1" data-xem="tiep">Tiếp${HINH.phai}</button><button class="n3 icon" data-vai="n3" data-xem="thoat" aria-label="Thoát" title="Thoát">${HINH.dong}</button></div>
    <div class="nap"><div>Đang lắp ${vat.manh.length} bộ phận<i></i></div></div>
  </main>
  <aside class="phai" id="kp-phai" aria-label="Thông tin">
    <section class="the"></section>
    <section class="so-do"><h3>Số đo lúc này</h3><dl class="so" data-song>${vat.so_do.map((s) => `<div data-id="${s.id}" ${s.chi_manh ? 'hidden' : ''} title="Nguồn: ${NGUON[s.nguon] ?? s.nguon}"><dt>${s.ten}</dt><dd></dd></div>`).join('')}</dl></section>
    ${vat.do_thi ? `<section class="dt"><h3>${vat.do_thi.ten}</h3><svg viewBox="0 0 ${DT.rong} ${DT.cao}" role="img" aria-label="${vat.do_thi.ten}"></svg><div class="dt-meo" hidden></div></section>` : ''}
    <p class="nguon">${vat.do_thi?.ghi_chu ? vat.do_thi.ghi_chu + '. ' : ''}${vat.ghi_chu_mau ?? ''}</p>
  </aside>
  <footer class="duoi" ${kyDs.length ? '' : 'hidden'}>
    <div class="loi"><b></b><strong></strong><span></span></div>
    <div class="chay">
      <div class="dk"><button class="n2 tron" data-vai="n2" data-dk="lui" aria-label="Lùi một ${goi_ky}" title="Lùi một ${goi_ky}">${HINH.lui}</button><button class="n1 tron" data-vai="n1" data-dk="phat" aria-label="Dừng"></button><button class="n2 tron" data-vai="n2" data-dk="toi" aria-label="Tới ${goi_ky} sau" title="Tới ${goi_ky} sau">${HINH.toi}</button></div>
      <div class="ranh" role="radiogroup" aria-label="Chậm lại so với thật"><span>Chậm</span>${(hoat?.toc_do ?? []).map((t) => `<button role="radio" data-vai="c2" data-toc="${t.ti_le}" aria-checked="${!!t.mac_dinh}">${t.ten}</button>`).join('')}</div>
      ${thamKeo.length ? `<div class="tham" role="group" aria-label="Điều kiện chạy">${thamKeo.map(keoTham).join('')}</div>` : ''}
      <div class="dai"><div class="moc-ds">${kyDs.map((k, i) => `<button class="moc" data-vai="t1" data-dang="mốc" data-ky="${i}" style="--mau:${k.mau};flex:${theoCanh ? 1 : k.den - k.tu}" title="${theoCanh ? `Xem gần: ${k.ten}` : `${coTieuDiem ? 'Xem gần' : 'Tới'} ${goi_ky} ${k.ten}. Kéo để tua.`}">${theoCanh ? '' : `<b>${soKy(i)}</b>`}<span>${k.ten}</span></button>`).join('')}</div>${theoCanh ? '' : `<div class="dai-sk" aria-hidden="true"></div>
        <div class="kim" data-vai="t1" data-dang="kim" role="slider" tabindex="0" aria-label="${hoat?.u ?? ''}" aria-valuemin="0" aria-valuemax="${chuKy}"></div>`}</div>
    </div>
  </footer>`;

  const $ = (s) => goc0.querySelector(s), $$ = (s) => [...goc0.querySelectorAll(s)];
  const san = $('.san'), the = $('.the'), nhan = $('.nhan'), nhanSvg = $('.nhan svg'), re = $('.re'), loi = $('.loi'), dau = $('.dau');
  const theoId = new Map(vat.manh.map((m) => [m.id, m]));
  const lopTen = new Map(vat.lop.map((l) => [l.id, l.ten]));
  let may = null;
  /* trạng thái riêng của giao diện (bộ máy không biết): chặng đã mở, chặng trước khi vào Chi tiết, nhãn đang bật */
  const ui = { daMo: new Set(), changTruoc: 'tong_quan', nhan: true };

  /* ---- khung hẹp: hai bảng thành ngăn, mỗi lúc một ngăn ---- */
  const hep = matchMedia('(max-width:1100px)');
  const nutNgan = $$('.tren [data-ngan]');
  const moNgan = (n) => { if (n) goc0.dataset.ngan = n; else delete goc0.dataset.ngan; nutNgan.forEach((b) => b.setAttribute('aria-expanded', b.dataset.ngan === n)); };
  hep.addEventListener('change', () => { if (!hep.matches) moNgan(null); });
  nutNgan.forEach((b) => b.addEventListener('click', () => moNgan(goc0.dataset.ngan === b.dataset.ngan ? null : b.dataset.ngan)));
  /* sân khấu hẹp hơn 700: cụm Xem thu vào nút "Xem", mở ra thành bảng nổi */
  const nutXem = $('.mo-xem'), moXem = (b) => { dau.toggleAttribute('data-mo', b); nutXem.setAttribute('aria-expanded', b); };
  nutXem.addEventListener('click', () => moXem(!dau.hasAttribute('data-mo')));
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.xem, .mo-xem')) moXem(false); });

  /* ---- cây bộ phận hai bậc: một điểm dừng khi bấm Tab, mũi tên để đi ---- */
  const cay = $('.cay'), bpGap = $('[data-bp="gap"]');
  const dongNhom = (li, b) => li.setAttribute('aria-expanded', b);
  const hangHien = () => [...cay.querySelectorAll('[role="treeitem"]:not([hidden])')].filter((li) => li.dataset.nhom || li.parentElement.parentElement.getAttribute('aria-expanded') === 'true');
  const datDung = (li) => { cay.querySelectorAll('[tabindex="0"]').forEach((x) => { x.tabIndex = -1; }); li.tabIndex = 0; };
  const capNhatGap = () => { bpGap.textContent = cay.querySelector('[data-nhom][aria-expanded="true"]') ? 'Thu gọn hết' : 'Mở hết'; };
  datDung(cay.querySelector('[data-nhom]'));
  /* cuộn trong khung cây, chừa dòng nhóm đang ghim ở trên */
  const cuonToi = (li) => {
    const a = cay.getBoundingClientRect(), b = (li.dataset.nhom ? li.firstElementChild : li).getBoundingClientRect(), tren = a.top + (li.dataset.manh ? cay.querySelector('.nhom').offsetHeight : 0);
    if (li.dataset.nhom) { li.scrollIntoView({ block: 'nearest' }); return; }
    if (b.top < tren) cay.scrollTop += b.top - tren - 4; else if (b.bottom > a.bottom) cay.scrollTop += b.bottom - a.bottom + 4;
  };
  function danhDau(idM) {
    cay.querySelectorAll('[aria-selected="true"]').forEach((x) => x.setAttribute('aria-selected', false));
    const li = idM && cay.querySelector(`[data-manh="${idM}"]`); if (!li) return;
    if (timO.value) boLoc(); /* đã chọn được mảnh thì thôi lọc: thấy mảnh nằm ở đâu trong cây, các nhóm khác không biến mất */
    li.setAttribute('aria-selected', true); dongNhom(li.parentElement.parentElement, true); capNhatGap(); datDung(li); cuonToi(li);
  }
  const moHet = (b) => { cay.querySelectorAll('[data-nhom]').forEach((li) => dongNhom(li, b)); capNhatGap(); };
  bpGap.addEventListener('click', () => { const mo = !cay.querySelector('[data-nhom][aria-expanded="true"]'); moHet(mo); if (!mo) datDung(cay.querySelector('[data-nhom]')); });
  const bamHang = (li) => { if (li.dataset.manh) may.chon(li.dataset.manh); else { dongNhom(li, li.getAttribute('aria-expanded') !== 'true'); capNhatGap(); } };
  const hangTai = (e) => (e.target.closest('[data-lop]') ? null : e.target.closest('[role="treeitem"]')); /* nút mắt nằm trên dòng nhóm nhưng là việc khác */
  cay.addEventListener('click', (e) => { const li = hangTai(e); if (li) { datDung(li); bamHang(li); } });
  cay.addEventListener('pointerover', (e) => may?.tro(hangTai(e)?.dataset.manh ?? null));
  cay.addEventListener('pointerleave', () => may?.tro(null));
  cay.addEventListener('focusin', (e) => { const li = hangTai(e); if (li?.matches(':focus-visible')) may?.tro(li.dataset.manh ?? null); });
  cay.addEventListener('focusout', () => may?.tro(null));
  cay.addEventListener('keydown', (e) => {
    const li = hangTai(e); if (!li) return;
    const ds = hangHien(), i = ds.indexOf(li), toiHang = (x) => { if (x) { datDung(x); x.focus({ preventScroll: true }); cuonToi(x); } }, mo = li.getAttribute('aria-expanded') === 'true';
    const lam = {
      ArrowDown: () => toiHang(ds[i + 1]), ArrowUp: () => toiHang(ds[i - 1]), Home: () => toiHang(ds[0]), End: () => toiHang(ds[ds.length - 1]),
      ArrowRight: () => { if (!li.dataset.nhom) return; if (mo) toiHang(ds[i + 1]); else bamHang(li); },
      ArrowLeft: () => { if (li.dataset.manh) toiHang(li.parentElement.parentElement); else if (mo) bamHang(li); },
      Enter: () => { bamHang(li); if (li.dataset.manh && !li.offsetParent) the.querySelector('h2')?.focus(); }, /* khung hẹp: ngăn đổi sang thẻ thì chỗ đang đứng theo sang thẻ */
    }; lam[' '] = lam.Enter;
    if (lam[e.key]) { e.preventDefault(); e.stopPropagation(); lam[e.key](); }
  });

  /* ---- bảng phải: thẻ vật hoặc thẻ mảnh ---- */
  const soO = new Map($$('[data-song] [data-id]').map((d) => [d.dataset.id, d]));
  /* thẻ vật: lời giới thiệu và vài thông số chính, ghi rõ số nào lấy từ đâu */
  const theVat = () => {
    const ds = vat.thong_so_chinh ?? [], nguon = [...new Set(ds.map((s) => s.nguon))].map((n, i, a) => (NGUON[n] ?? n) + (a.length > 1 ? ` (${ds.filter((s) => s.nguon === n).map((s) => s.ten.toLowerCase()).join(', ')})` : ''));
    return `<div class="loai">Vật đang xem</div><h2 tabindex="-1">${vat.ten}</h2><p>${vat.cau_mot_dong}</p>${ds.length ? `${dongSo(ds.map((s) => [s.ten, s.gia_tri]))}<p class="nguon">Nguồn: ${nguon.join('; ')}.</p>` : ''}`;
  };
  function veThe(idM) {
    const m = theoId.get(idM);
    /* ở chặng Chi tiết chỉ giữ số đo liên quan tới mảnh đang xem; mảnh không có số riêng thì giữ số đầu tiên (biến hoạt động của vật) */
    const lq = m && (m.so_song?.length ? m.so_song : [vat.so_do[0]?.id]); soO.forEach((o, k) => { o.hidden = lq ? !lq.includes(k) : !!vat.so_do.find((s) => s.id === k).chi_manh; });
    the.innerHTML = m ? `<div class="loai">${lopTen.get(m.nhom)}</div><h2 tabindex="-1">${m.ten}</h2><p>${m.viec}</p>${m.so_do ? dongSo(m.so_do) : ''}
      <h3 class="noi-ten">Nối với</h3><div class="noi-ds">${m.noi_voi.map((n) => `<button class="noi" data-vai="d2" data-noi="${n}">${theoId.get(n).ten}${HINH.phai}</button>`).join('')}</div>` : theVat();
    $('.phai').scrollTop = 0;
  }
  the.addEventListener('click', (e) => { const b = e.target.closest('[data-noi]'); if (b) may.chon(b.dataset.noi); });

  /* ---- tìm: gõ là lọc cây; lên, xuống chọn dòng, Enter mở, Esc bỏ lọc ---- */
  const timO = $('.tim input'), nutXoa = $('[data-bp="xoa"]'); let timI = -1, moTruoc = null;
  const hangLoc = () => [...cay.querySelectorAll('[data-manh]:not([hidden])')];
  function datTim(i) {
    const ds = hangLoc(); cay.querySelectorAll('.re-phim').forEach((x) => x.classList.remove('re-phim'));
    timI = ds.length && i >= 0 ? i % ds.length : -1; const li = ds[timI];
    if (li) { li.classList.add('re-phim'); timO.setAttribute('aria-activedescendant', li.id); dongNhom(li.parentElement.parentElement, true); cuonToi(li); } else timO.removeAttribute('aria-activedescendant');
    may?.tro(li?.dataset.manh ?? null);
  }
  function loc() {
    const k = khongDau(timO.value.trim()), nhomDs = [...cay.querySelectorAll('[data-nhom]')];
    if (k && !moTruoc) moTruoc = nhomDs.map((n) => n.getAttribute('aria-expanded') === 'true'); /* nhớ nhóm nào đang mở để trả lại khi bỏ lọc */
    let n = 0;
    nhomDs.forEach((g, i) => {
      let co = 0; g.querySelectorAll('[data-manh]').forEach((li) => { li.hidden = !!k && !khongDau(theoId.get(li.dataset.manh).ten).includes(k); co += !li.hidden; });
      g.hidden = !co; n += co; if (k) dongNhom(g, true); else if (moTruoc) dongNhom(g, moTruoc[i]);
    });
    if (!k) moTruoc = null; else cay.scrollTop = 0;
    $('[data-bp="so"]').textContent = k ? `${n} / ${vat.manh.length}` : vat.manh.length; $('.khong-co').hidden = n > 0; nutXoa.hidden = !timO.value; bpGap.disabled = !!k; capNhatGap();
    const ds = hangLoc(), dauTen = ds.findIndex((li) => khongDau(theoId.get(li.dataset.manh).ten).startsWith(k)); datTim(k ? Math.max(0, dauTen) : -1); /* tên bắt đầu bằng chữ đang gõ được chọn sẵn */
    const dung = cay.querySelector('[tabindex="0"]'); if (dung.hidden || dung.closest('[data-nhom]').hidden) { const li = hangHien()[0]; if (li) datDung(li); }
  }
  const boLoc = () => { timO.value = ''; loc(); };
  timO.addEventListener('input', loc);
  timO.addEventListener('blur', () => datTim(-1));
  nutXoa.addEventListener('click', () => { boLoc(); timO.focus(); });
  timO.addEventListener('keydown', (e) => {
    const n = hangLoc().length;
    if (e.key === 'Escape') { if (timO.value) boLoc(); else timO.blur(); }
    else if (e.key === 'Enter') { const li = hangLoc()[timI]; if (li) { may.chon(li.dataset.manh); if (!li.offsetParent) the.querySelector('h2')?.focus(); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); datTim(timI + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); datTim(timI < 0 ? n - 1 : timI + n - 1); }
    e.stopPropagation();
  });

  /* ---- đồ thị ---- */
  let dt = null;
  /* đồ thị so các mức của một tham số: mỗi mức một hàng, mỗi đại lượng một cột thanh ngang, chấm ở mức đang chọn. Số lấy từ hd.hangDoThi(tham) */
  function dungThanhDoi() {
    const { hang, cot, theo } = vat.do_thi, s = $('.dt svg'), T = 40, Tr = 20, buoc = (DT.cao - Tr - 2) / hang.length, rongCot = (DT.rong - T) / cot.length, chuaSo = 40, vach = rongCot - chuaSo - 10;
    const dinhCua = (c) => Math.max(...hang.flatMap((h, i) => (vat.tham_so ?? []).filter((t) => t.kieu === 'keo').map((t) => may.hd.hangDoThi({ ...may.trangThai.tham, [t.id]: t.den })[i][c.id]))); /* thang chia cố định theo mức lớn nhất, kéo tham số thì thanh dài ngắn theo */
    const dinh = cot.map(dinhCua), X = (j) => T + j * rongCot, Y = (i) => Tr + i * buoc;
    s.innerHTML = `<rect class="hang-chon" x="0" width="${DT.rong}" height="${buoc}" rx="5" fill="#eeecff"/>
      ${cot.map((c, j) => `<text x="${X(j)}" y="12">${c.ten} (${c.don_vi})</text>`).join('')}
      ${hang.map((h, i) => `<g data-hang="${h.id}"><text class="ten-hang" x="4" y="${Y(i) + buoc / 2 + 4}">${h.ten}</text>${cot.map((c, j) => `<rect data-cot="${j}" x="${X(j)}" y="${Y(i) + buoc / 2 - 5}" height="10" rx="2" fill="${h.mau}"/><text class="so-truc" data-cot="${j}" y="${Y(i) + buoc / 2 + 4}"></text>`).join('')}</g>`).join('')}
      ${cot.map((_, j) => `<circle data-cot="${j}" r="5" fill="#090a2b" stroke="#fff" stroke-width="2"/>`).join('')}`;
    const g = hang.map((h) => s.querySelector(`[data-hang="${h.id}"]`)), nen = s.querySelector('.hang-chon'), cham = [...s.querySelectorAll('circle')]; let cu = -1, chonCu = null;
    dt = (t) => {
      const chon = t.so[theo]; if (may.phienTham === cu && chon === chonCu) return; cu = may.phienTham; chonCu = chon;
      const v = may.hd.hangDoThi(may.trangThai.tham), k = hang.findIndex((h) => h.id === chon);
      hang.forEach((h, i) => { g[i].classList.toggle('dang', i === k); cot.forEach((c, j) => { const w = v[i][c.id] / dinh[j] * vach, o = g[i].querySelectorAll(`[data-cot="${j}"]`); o[0].setAttribute('width', Math.max(1, w)); o[1].setAttribute('x', X(j) + w + 9); o[1].textContent = so(v[i][c.id]); if (i === k) { cham[j].setAttribute('cx', X(j) + w); cham[j].setAttribute('cy', Y(i) + buoc / 2); } }); });
      nen.style.display = k < 0 ? 'none' : ''; cham.forEach((c) => { c.style.display = k < 0 ? 'none' : ''; }); if (k >= 0) nen.setAttribute('y', Y(k));
    };
  }
  function dungDoThi() {
    if (vat.do_thi?.loai === 'thanh_doi') { dungThanhDoi(); return; }
    if (!vat.do_thi || !may.hd.duongDoThi) return;
    const { x, y } = vat.do_thi, s = $('.dt svg'), T = 30, P = DT.rong - 6, Tr = 14, D = DT.cao - 32;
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
      const b = s.getBoundingClientRect(), k = DT.rong / b.width, mx = (e.clientX - b.left) * k, my = (e.clientY - b.top) * k;
      const g = moi.reduce((a, m) => { const d = Math.hypot(X(m.p[0]) - mx, Y(m.p[1]) - my); return d < a.d ? { d, m } : a; }, { d: 40 }).m;
      meo.hidden = !g; if (g) { meo.textContent = `${kyDs[g.ky].ten}: ${so(g.p[0])} ${x.don_vi}, ${so(g.p[1], 1)} ${y.don_vi}`; meo.style.left = `${Math.min(b.width - 80, Math.max(80, X(g.p[0]) / k))}px`; meo.style.top = `${s.offsetTop + Y(g.p[1]) / k}px`; }
    });
    s.addEventListener('pointerleave', () => { meo.hidden = true; });
  }

  /* ---- dải giai đoạn: nơi duy nhất chọn giai đoạn ---- */
  const dai = $('.dai'), kim = $('.kim');
  function dungDai() {
    const p = (u) => u / chuKy * 100;
    $('.dai-sk').innerHTML = (may.hd.suKien ?? []).map((s, i) => {
      if (s.tai !== undefined) return `<em style="left:${p(s.tai)}%">${s.ten}</em>`;
      const mau = kyDs[s.ky].mau, d = [];
      for (const n of [-chuKy, 0, chuKy]) { const a = Math.max(0, s.tu + n), b = Math.min(chuKy, s.den + n); if (b > a) d.push([a, b]); }
      return d.map(([a, b]) => `<span style="--mau:${mau};left:${p(a)}%;width:${p(b - a)}%">${b - a > 40 ? s.ten : ''}</span>`).join('');
    }).join('');
  }
  /* di chuột từ 5 px là kéo để tua; ít hơn là bấm: tới khoảnh khắc của giai đoạn đó, máy quay vào gần. Enter, phím cách trên mốc cũng là bấm */
  const uTai = (e) => { const b = dai.getBoundingClientRect(); return Math.max(0, Math.min(chuKy - 0.01, (e.clientX - b.left) / b.width * chuKy)); };
  const kyTai = (u) => kyDs.findIndex((k) => u >= k.tu && u < k.den);
  const toiKy = (k) => { const g = kyDs[k]; if (coTieuDiem) may.vaoKy(k); else may.datU(hoat.khoanh_khac?.find?.((x) => x.u >= g.tu && x.u < g.den)?.u ?? (g.tu + g.den) / 2); };
  let dai0 = null, vuaKeo = false;
  dai.addEventListener('pointerdown', (e) => { if (e.button || !chuKy) return; dai0 = { x: e.clientX, id: e.pointerId, keo: false }; vuaKeo = false; });
  addEventListener('pointermove', (e) => {
    if (!dai0 || e.pointerId !== dai0.id) return;
    if (!dai0.keo && Math.abs(e.clientX - dai0.x) >= 5) { dai0.keo = true; dai.setPointerCapture(e.pointerId); }
    if (dai0.keo) may.datU(uTai(e));
  });
  addEventListener('pointerup', (e) => { if (!dai0 || e.pointerId !== dai0.id) return; vuaKeo = dai0.keo; dai0 = null; if (vuaKeo) kim?.focus({ preventScroll: true }); }); /* kéo xong thì mũi tên trái, phải chỉnh tiếp được */
  addEventListener('pointercancel', () => { dai0 = null; });
  dai.addEventListener('click', (e) => { if (vuaKeo && e.detail) { vuaKeo = false; return; } const o = e.target.closest('.moc'); if (!o && !chuKy) return; toiKy(o ? +o.dataset.ky : kyTai(uTai(e))); });
  kim?.addEventListener('keydown', (e) => { const b = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -45, PageUp: 45 }[e.key]; if (b) { e.preventDefault(); may.datU(may.trangThai.u + b); } else if (e.key === 'Enter') toiKy(may.song.ky); });
  const nhayKy = (d) => toiKy((may.kyHien + d + kyDs.length) % kyDs.length);

  /* ---- nhãn lớn ở chặng Tổng quan: đứng ngoài hình, nối vào vật bằng nét ---- */
  const nhanO = (vat.nhan_tong_quan ?? []).map((n) => {
    const b = el(`<button class="ben-${n.ben}${n.phu ? '' : ' mot'}">${n.ten}${n.phu ? `<small>${n.phu}</small>` : ''}</button>`); nhan.appendChild(b);
    b.addEventListener('click', () => may.chon(n.manh));
    const ns = 'http://www.w3.org/2000/svg', d = document.createElementNS(ns, 'line'), c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 3); nhanSvg.append(d, c);
    return { n, b, d, c, giua: n.phu ? 14 : 22 }; /* giua: từ mép nút tới giữa dòng chữ đầu */
  });
  const caoNhan = (ben) => Math.max(0, ...nhanO.filter((o) => o.n.ben === ben).map((o) => o.b.offsetHeight));
  function datNhan() {
    const hien = may.trangThai.chang === 'tong_quan' && may.trangThai.tach < 0.01 && !may.canhHien() && ui.nhan; nhan.style.opacity = hien ? 1 : 0; nhan.style.visibility = hien ? '' : 'hidden';
    if (!hien) return;
    const W = san.clientWidth, H = san.clientHeight, leN = leNhan();
    /* vật nằm dài: nhãn xếp một hàng phía trên hoặc phía dưới, dồn sang hai bên cho khỏi chạm nhau */
    for (const ben of ['tren', 'duoi']) {
      const ds = nhanO.filter((o) => o.n.ben === ben).map((o) => ({ o, w: o.b.offsetWidth, h: o.b.offsetHeight, p: may.chieuMoc(o.n.manh, o.n.moc) })).sort((a, b) => a.p.x - b.p.x); if (!ds.length) continue;
      const x = []; ds.forEach((d, i) => { x[i] = Math.max(i ? x[i - 1] + ds[i - 1].w / 2 + d.w / 2 + 12 : 14 + d.w / 2, d.p.x); });
      for (let i = ds.length - 1; i >= 0; i--) x[i] = Math.min(x[i], i < ds.length - 1 ? x[i + 1] - ds[i + 1].w / 2 - ds[i].w / 2 - 12 : W - 14 - ds[i].w / 2);
      ds.forEach(({ o, w, h, p }, i) => {
        const tren = ben === 'tren', y = tren ? leTren + caoNhan('tren') - h : H - leDay - caoNhan('duoi'), yd = tren ? y + h : y;
        o.b.style.left = `${x[i] - w / 2}px`; o.b.style.top = `${y}px`;
        o.d.setAttribute('x1', x[i]); o.d.setAttribute('y1', yd); o.d.setAttribute('x2', p.x); o.d.setAttribute('y2', p.y); o.c.setAttribute('cx', p.x); o.c.setAttribute('cy', p.y);
        const tat = may.trangThai.lop[theoId.get(o.n.manh).nhom] === false; for (const e of [o.b, o.d, o.c]) e.style.display = tat ? 'none' : '';
      });
    }
    for (const ben of ['trai', 'phai']) {
      const ds = nhanO.filter((o) => o.n.ben === ben).map((o) => ({ o, p: may.chieuMoc(o.n.manh, o.n.moc) })).sort((a, b) => a.p.y - b.p.y);
      let duoi = leTren + 14; const x = ben === 'trai' ? leN - 8 : W - leN + 8;
      ds.forEach(({ o, p }, i) => {
        const conLai = ds.length - i - 1, y = Math.max(duoi, Math.min(H - 104 - conLai * 56, p.y)); duoi = y + 56;
        o.b.style.left = `${x}px`; o.b.style.top = `${y - o.giua}px`;
        const dx = ben === 'trai' ? x + 7 : x - 7;
        o.d.setAttribute('x1', dx); o.d.setAttribute('y1', y); o.d.setAttribute('x2', p.x); o.d.setAttribute('y2', p.y); o.c.setAttribute('cx', p.x); o.c.setAttribute('cy', p.y);
        const tat = may.trangThai.lop[theoId.get(o.n.manh).nhom] === false; for (const e of [o.b, o.d, o.c]) e.style.display = tat ? 'none' : '';
      });
    }
  }

  /* ---- chú thích đặt ngay tại chỗ đang xảy ra việc: chữ lệch khỏi điểm mốc, nối bằng nét ---- */
  const ctO = $('.chu-thich'), ctSvg = ctO.querySelector('svg'); let ctDs = [];
  function dungChuThich(c) {
    ctDs.forEach((o) => { o.b.remove(); o.d.remove(); o.c.remove(); });
    const ns = 'http://www.w3.org/2000/svg';
    ctDs = (c?.chu_thich ?? []).map((n) => {
      const b = el(`<span>${n.ten}</span>`), d = document.createElementNS(ns, 'line'), v = document.createElementNS(ns, 'circle'); v.setAttribute('r', 4); ctO.append(b); ctSvg.append(d, v);
      return { n, b, d, c: v, w: b.offsetWidth, h: b.offsetHeight };
    });
  }
  function datChuThich() {
    const hien = ctDs.length > 0 && !may.dangBay && ui.nhan; ctO.classList.toggle('hien', hien); if (!ctDs.length) return;
    const W = san.clientWidth, H = san.clientHeight, cao = Math.min(H, W * 0.8);
    for (const o of ctDs) {
      if (o.n.chu) { const chu = may.song.so[o.n.chu]; if (chu !== o.cu) { o.cu = chu; o.b.textContent = chu; o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; for (const e of [o.b, o.d, o.c]) e.style.display = chu ? '' : 'none'; } if (!chu) continue; } /* chữ đổi theo tham số: lấy từ số đo của vật */
      const p = o.n.theo ? may.chieuTheo(o.n.manh, o.n.moc) : may.chieuMoc(o.n.manh, o.n.moc);
      const x = Math.max(12 + o.w / 2, Math.min(W - 12 - o.w / 2, p.x + o.n.lech[0] * cao / 100)), y = Math.max(leTren + o.h / 2, Math.min(H - 70 - o.h / 2, p.y + o.n.lech[1] * cao / 100));
      o.b.style.transform = `translate(${x - o.w / 2}px,${y - o.h / 2}px)`;
      /* nét dừng ở mép khung chữ */
      const dx = p.x - x, dy = p.y - y, k = Math.min(1, 1 / Math.max(Math.abs(dx) / (o.w / 2 + 1e-6), Math.abs(dy) / (o.h / 2 + 1e-6)));
      o.d.setAttribute('x1', x + dx * k); o.d.setAttribute('y1', y + dy * k); o.d.setAttribute('x2', p.x); o.d.setAttribute('y2', p.y); o.c.setAttribute('cx', p.x); o.c.setAttribute('cy', p.y);
    }
  }

  /* ---- cập nhật theo khung hình ---- */
  let kyCu = -1, lucSo = 0, uCu = -1, phienCu = -1;
  function khungHinh(t) {
    datNhan(); datChuThich();
    if (chuKy) { kim.style.left = `${t.u / chuKy * 100}%`; }
    const kyNay = may.kyHien;
    if (kyNay !== kyCu && kyDs.length) {
      kyCu = kyNay; const k = kyDs[kyNay];
      loi.style.setProperty('--mau-chu', k.mau_chu ?? k.mau);
      loi.children[0].textContent = theoCanh ? '' : soKy(kyNay); loi.children[0].hidden = theoCanh; /* cảnh đã mang tên đủ nghĩa ("Số 1"), không đánh số thêm */ loi.children[1].textContent = k.ten; loi.children[2].textContent = k.cau.join(' ');
      $$('.moc').forEach((d, i) => { d.classList.toggle('dang', i === kyNay); if (i === kyNay) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    }
    dt?.(t);
    const bay = performance.now();
    if ((t.u !== uCu || may.phienTham !== phienCu) && (!may.trangThai.chay || bay - lucSo > 90)) {
      lucSo = bay; uCu = t.u; phienCu = may.phienTham; kim?.setAttribute('aria-valuenow', Math.round(t.u)); kim?.setAttribute('aria-valuetext', `${Math.round(t.u)}${hoat?.don_vi ?? ''}, ${goi_ky} ${kyDs[t.ky]?.ten ?? ''}`);
      for (const s of vat.so_do) {
        const v = t.so[s.id], o = soO.get(s.id), chu = typeof v === 'number' ? so(v, s.le ?? 0) : v;
        o.lastElementChild.innerHTML = `${chu}${s.don_vi ? (s.don_vi === '°' ? '°' : `<small>${s.don_vi}</small>`) : ''}`;
        if (s.loe) o.classList.toggle('loe', v === s.loe);
      }
    }
  }
  const datKeo = (ten, v) => { const i = $(`[data-keo="${ten}"]`); if (!i) return; const p = Math.round(v * 100); i.value = p; $(`[data-so="${ten}"]`).textContent = `${p} %`; };

  /* thanh kéo tham số: chữ bên phải do vật gọi tên (hd.chuTham), không có thì số kèm đơn vị */
  const datTham = (idT, v) => {
    const i = $(`[data-tham="${idT}"]`); if (!i) return; const t = thamKeo.find((x) => x.id === idT), chu = may?.hd.chuTham?.(idT, v);
    i.value = v; i.setAttribute('aria-valuetext', chu ?? `${so(v)} ${t.don_vi ?? ''}`); $(`[data-tham-so="${idT}"]`).innerHTML = chu ?? `${so(v)}${t.don_vi ? `<small> ${t.don_vi}</small>` : ''}`;
  };

  function khiDoi(loai, v) {
    if (loai === 'khung') return may && khungHinh(v);
    if (loai === 'chay') { const b = $('[data-dk="phat"]'); b.innerHTML = v ? HINH.dung : HINH.phat; b.setAttribute('aria-label', v ? 'Dừng' : 'Phát'); b.title = v ? 'Dừng' : 'Phát'; }
    if (loai === 'tham') datTham(v.id, v.v);
    if (loai === 'tach') { datKeo('tach', v); datKhoa(); }
    if (loai === 'cat') datKeo('cat', v);
    if (loai === 'toc_do') $$('[data-toc]').forEach((b) => b.setAttribute('aria-checked', Math.abs(+b.dataset.toc - v) < 1e-9));
    if (loai === 'lop') datLopHien(v.id, v.b);
    if (loai === 're') { re.hidden = !v.id; if (v.id) { const b = san.getBoundingClientRect(); re.textContent = theoId.get(v.id).ten; const x = v.x - b.left; re.style.left = `${Math.min(x, b.width - re.offsetWidth - 22)}px`; re.style.top = `${v.y - b.top}px`; } }
    if (loai === 'canh') { dungChuThich(v); datLe(); datNut(); }
    if (loai === 'xem') { datLe(); datNut(); }
    if (loai === 'theo_ky') $('[data-xem="theo"]')?.setAttribute('aria-checked', v);
    if (loai === 'tu_chay') $('[data-xem="tu_chay"]')?.setAttribute('aria-checked', v);
    if (loai === 'bam_ngoai') may.veToanCanh();
    if (loai === 'chang') {
      if (v !== 'chi_tiet') ui.changTruoc = v;
      ui.daMo.add(v); datBuoc();
      danhDau(v === 'chi_tiet' ? may.trangThai.chon : null); datNut();
      veThe(v === 'chi_tiet' ? may.trangThai.chon : null);
      if (hep.matches && v === 'chi_tiet') moNgan('phai');
      datLe();
    }
  }
  /* bốn chặng: đang xem, đã mở (dấu ✓), chưa mở (số) */
  function datBuoc() {
    const c = may.trangThai.chang;
    $$('[data-chang]').forEach((b) => {
      const dang = b.dataset.chang === c, qua = !dang && ui.daMo.has(b.dataset.chang), i = b.firstElementChild;
      b.classList.toggle('dang', dang); b.classList.toggle('qua', qua); if (dang) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      i.innerHTML = qua ? HINH.tich : i.dataset.soBuoc; b.nextElementSibling?.classList.toggle('qua', qua);
    });
  }
  /* nhóm ẩn hay hiện: mắt trên dòng nhóm, chữ xám cho nhóm và các mảnh của nó. Lớp hiệu ứng là công tắc trong cụm Xem */
  function datLopHien(idL, b) {
    const o = $(`[data-lop="${idL}"]`); if (!o) return;
    if (o.matches('[role="switch"]')) { o.setAttribute('aria-checked', b); return; }
    const ten = `${b ? 'Ẩn' : 'Hiện'} nhóm ${lopTen.get(idL)}`; o.innerHTML = b ? HINH.mat : HINH.mat_an; o.title = ten; o.setAttribute('aria-label', ten);
    o.closest('[data-nhom]').querySelectorAll('.nhom, .dong').forEach((x) => x.classList.toggle('an', !b));
  }
  /* điều khiển không có tác dụng ở chỗ đang xem thì khoá, kèm lí do khi rê vào */
  function datKhoa() {
    if (!may) return;
    const t = may.trangThai, chiTiet = t.chang === 'chi_tiet', c = may.canhHien();
    const khoa = (o, lyDo) => { if (!o) return; o.disabled = !!lyDo; (o.closest('.keo') ?? o).title = lyDo; };
    khoa($('.xem [data-lop]'), chiTiet ? 'Chỉ dùng khi xem cả vật' : t.tach > 0.07 ? 'Chỉ dùng khi các bộ phận đang lắp kín' : '');
    khoa($('[data-nhan]'), c?.chu_thich?.length || (!c && t.chang === 'tong_quan' && t.tach < 0.01 && nhanO.length) ? '' : 'Chỗ đang xem không có nhãn');
    khoa($('[data-keo="cat"]'), chiTiet && !vat.mat_cat?.nhom.includes(theoId.get(t.chon)?.nhom) ? 'Bộ phận này không cắt' : '');
  }
  /* phần sân khấu chừa cho nút và nhãn; đo từ hàng nút thật nên đổi cỡ khung vẫn đúng */
  let leTren = 70, leDay = 70;
  const leNhan = () => (san.clientWidth < 460 ? 104 : hep.matches ? 138 : 146);
  function datLe() {
    const n = leNhan(); leTren = dau.offsetTop + dau.offsetHeight + 10;
    const duoi = leDay = Math.max(70, san.clientHeight - $('.day').offsetTop + 8), canh = may.canhHien(), nhanO_ = !canh && may.trangThai.chang === 'tong_quan';
    const co = (b) => nhanO.some((o) => o.n.ben === b), ben = (b) => (canh ? 30 : nhanO_ && co(b) ? n : 26), them = (b) => (nhanO_ && co(b) ? caoNhan(b) + 16 : 0);
    may.datLe({ trai: ben('trai'), phai: ben('phai'), tren: leTren + them('tren'), duoi: duoi + them('duoi') });
  }
  /* nút trên sân khấu theo chế độ xem */
  function datNut() {
    const t = may.trangThai, x = t.xem, luot = x?.loai === 'luot', canh = may.canhHien();
    $('.luot').hidden = !luot; $('.day').toggleAttribute('data-an', luot);
    $('[data-xem="toan"]').hidden = luot || !(x || t.chang === 'chi_tiet'); /* chỉ khi đang vào gần: một tiêu điểm hoặc một mảnh */
    $('[data-xem="ve"]').hidden = !may.tay; $('[data-xem="goc"]').hidden = !!canh; /* ở tiêu điểm thì góc đầu chính là tiêu điểm: một việc, một nút */
    san.toggleAttribute('data-gan', !!canh); datKhoa();
    loi.setAttribute('aria-live', x && x.loai !== 'theo_ky' ? 'polite' : 'off');
    if (luot) { const k = canh ? may.kyHien : -1; $$('.luot li').forEach((li) => { const i = +li.dataset.buoc; li.classList.toggle('qua', i < k || (k < 0 && x.buoc > 0)); if (i === k) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); }
  }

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
  const theoSan = () => { const h = san.clientWidth < 700; if (san.hasAttribute('data-hep') !== h) { san.toggleAttribute('data-hep', h); moXem(false); } datLe(); };
  theoSan(); new ResizeObserver(theoSan).observe(san);

  $$('[data-chang]').forEach((b) => b.addEventListener('click', () => may.datChang(b.dataset.chang)));
  $$('[data-lop]').forEach((b) => b.addEventListener('click', () => may.datLop(b.dataset.lop, may.trangThai.lop[b.dataset.lop] === false)));
  const datNhanBat = (b) => { ui.nhan = b; $('[data-nhan]').setAttribute('aria-checked', b); };
  $('[data-nhan]').addEventListener('click', () => datNhanBat(!ui.nhan));
  $$('[data-keo]').forEach((i) => i.addEventListener('input', () => (i.dataset.keo === 'tach' ? may.datTach(i.value / 100) : may.datCat(i.value / 100))));
  $$('[data-tham]').forEach((i) => { i.addEventListener('input', () => may.datTham(i.dataset.tham, +i.value)); datTham(i.dataset.tham, may.trangThai.tham[i.dataset.tham]); });
  $$('[data-toc]').forEach((b) => b.addEventListener('click', () => { may.datTocDo(+b.dataset.toc); may.phat(true); }));
  $('[data-dk="phat"]').addEventListener('click', () => may.phat());
  $('[data-dk="lui"]').addEventListener('click', () => nhayKy(-1));
  $('[data-dk="toi"]').addEventListener('click', () => nhayKy(1));
  const XEM = {
    toan: () => { if (may.trangThai.xem) may.veToanCanh(); else may.datChang(ui.changTruoc); }, /* từ Chi tiết thì về chặng trước đó */
    goc: () => may.veToanCanh(), ve: () => may.veTieuDiem(), tung: () => may.xemTung(), theo: () => may.datTheoKy(!may.trangThai.theoKy), tiep: () => may.tiep(), tu_chay: () => may.datTuChay(!may.trangThai.tuChay), thoat: () => may.veToanCanh(),
  };
  $$('[data-xem]').forEach((b) => b.addEventListener('click', () => {
    XEM[b.dataset.xem]();
    if (!b.offsetParent) $(may.trangThai.xem?.loai === 'luot' ? '[data-xem="tiep"]' : may.trangThai.xem ? '[data-xem="toan"]' : '[data-xem="tung"]')?.focus({ preventScroll: true }); /* nút vừa bấm biến mất thì chuyển chỗ đang đứng sang nút kế */
  }));
  /* đang xem từng giai đoạn mà bấm ra ngoài thanh điều khiển thì thôi lượt xem (bấm trên hình: bộ máy lo) */
  document.addEventListener('pointerdown', (e) => { if (may.trangThai.xem?.loai === 'luot' && !e.target.closest('.luot, .loi, canvas')) may.dungLuot(); }, true);
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('button,input,[role="treeitem"]')) { e.preventDefault(); may.phat(); }
    if (e.key !== 'Escape') return;
    if (dau.hasAttribute('data-mo')) { moXem(false); nutXem.focus(); } else if (may.trangThai.xem) may.veToanCanh();
  });

  /* ---- trạng thái theo đường dẫn ---- */
  khiDoi('chay', true);
  const chang = CHANG.includes(q.get('chang')) ? q.get('chang') : 'tong_quan';
  if (q.has('chon') && theoId.has(q.get('chon'))) may.chon(q.get('chon')); else may.datChang(chang);
  const kyDau = kyDs.findIndex((k) => k.id === q.get('ky')); if (kyDau >= 0 && coTieuDiem) may.vaoKy(kyDau);
  for (const t of vat.tham_so ?? []) if (q.has(t.id)) may.datTham(t.id, t.kieu === 'keo' ? +q.get(t.id) : q.get(t.id), { ngay: true });
  if (q.has('u')) may.datU(+q.get('u'));
  if (q.has('tach')) may.datTach(q.get('tach') / 100);
  if (q.has('cat')) may.datCat(q.get('cat') / 100);
  if ([...q.keys()].some((k) => k !== 'vat')) may.toiDich();
  $('.nap').style.opacity = 0; setTimeout(() => $('.nap')?.remove(), 450);

  window.__khamPha = may;
  /* kiểm chỉ chạy khi chữ đã nạp xong và mọi bảng đã có số của khung hình đầu */
  const giaoDien = {
    moNgan(n) { moNgan(n); may.doiCo(); theoSan(); }, moXem, moHet, boLoc, datNhan: datNhanBat, get nhan() { return ui.nhan; },
    chup: () => ({ daMo: [...ui.daMo], changTruoc: ui.changTruoc, nhan: ui.nhan, tim: timO.value, mo: [...cay.querySelectorAll('[data-nhom]')].map((li) => li.getAttribute('aria-expanded') === 'true'), cuon: cay.scrollTop, ngan: goc0.dataset.ngan ?? null, xem: dau.hasAttribute('data-mo') }),
    tra(x) {
      this.moNgan(x.ngan); moXem(x.xem); datNhanBat(x.nhan); boLoc(); cay.querySelectorAll('[data-nhom]').forEach((li, i) => dongNhom(li, x.mo[i])); capNhatGap();
      if (x.tim) { timO.value = x.tim; loc(); datTim(-1); }
      cay.scrollTop = x.cuon; ui.daMo = new Set(x.daMo); ui.changTruoc = x.changTruoc; datBuoc();
    },
  };
  const kiem = taoKiem({ may, vat, goc0, san, giaoDien });
  document.fonts.ready.then(() => { $('.nap')?.remove(); may.buoc(0); danhDau(may.trangThai.chon); xongNap(kiem); });
}
