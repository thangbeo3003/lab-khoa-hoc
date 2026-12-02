// LUẬT QA THUẦN (30/11/2026, TK2-001): hàm không đụng trang, dùng chung cho bộ kiểm tĩnh (qa_tinh.mjs, chạy bằng Node) và bộ đi bài trong trình duyệt (qa_sa_ban.js).
// Gồm: tách chuỗi và chú thích trong mã JS · đọc công thức, đếm nguyên tố, soát phương trình cân bằng (K1) · soát kí hiệu viết số thường (K2)
// · tìm số có đơn vị (K3) · chọn đáp án đúng theo chữ (đi bài) · tổng hợp kết quả đi bài.
// Thử bằng: node src/kiem/qa_luat.test.mjs (chạy trong thư mục app).

// ---------- Kí hiệu nguyên tố ----------
export const NGUYEN_TO = new Set(('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe ' +
  'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' '));
// Biểu thức kí hiệu: hai chữ trước, một chữ sau (để "Fe" không bị đọc thành "F" + "e")
const EL = '(?:' + [...NGUYEN_TO].sort((a, b) => b.length - a.length).join('|') + ')';
const SUB = '(?:[₀-₉]+|\\d+)';
const GRP = `(?:${EL}${SUB}?|\\((?:${EL}${SUB}?)+\\)${SUB}?)+`;
const CHG = '(?:[⁰-⁹]*[⁺⁻])?';
const STATE = '(?:\\s?\\((?:g|l|s|aq|k|khí|bám|lỏng|rắn|dd)\\))?[↓↑]?';
const TERM = `(?:\\d+\\s?)?${GRP}${CHG}${STATE}`;
const TRUOC = '(?<![\\p{L}\\p{N}₀-₉_$])', SAU = '(?![\\p{L}\\p{N}₀-₉_])';
const VE = `${TRUOC}${TERM}${SAU}(?:\\s*\\+\\s*${TERM}${SAU})*`;
const MUI_TEN = '(?:→|⇌|⟶|⇄)';
const RE_PT = new RegExp(`(${VE})\\s*(${MUI_TEN})\\s*(${VE})`, 'gu');

const SO_DUOI = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const SO_TREN = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
const soDuoi = (s) => Number([...s].map((ch) => (ch in SO_DUOI ? SO_DUOI[ch] : ch)).join(''));

// Đọc một công thức (không hệ số, không trạng thái) → { dem: {Fe: 2, O: 3}, dien: 0 } · null nếu không đọc được
export function docCongThuc(f) {
  let s = f.replace(/[↓↑]/g, '').replace(/\s?\((?:g|l|s|aq|k|khí|bám|lỏng|rắn|dd)\)$/u, '').trim(), dien = 0;
  const mc = /([⁰-⁹]*)([⁺⁻])$/.exec(s);
  if (mc) { dien = (mc[2] === '⁺' ? 1 : -1) * (mc[1] ? Number([...mc[1]].map((ch) => SO_TREN[ch]).join('')) : 1); s = s.slice(0, mc.index); }
  const stack = [{}]; let i = 0;
  const cong = (o, el, n) => { o[el] = (o[el] || 0) + n; };
  const docSo = () => { const m = /^(?:[₀-₉]+|\d+)/.exec(s.slice(i)); if (!m) return 1; i += m[0].length; return soDuoi(m[0]); };
  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') { stack.push({}); i++; continue; }
    if (ch === ')') { if (stack.length < 2) return null; i++; const n = docSo(), top = stack.pop(); for (const [el, k] of Object.entries(top)) cong(stack[stack.length - 1], el, k * n); continue; }
    const two = s.slice(i, i + 2), el = /^[A-Z][a-z]$/.test(two) && NGUYEN_TO.has(two) ? two : NGUYEN_TO.has(ch) ? ch : null;
    if (!el) return null;
    i += el.length; cong(stack[stack.length - 1], el, docSo());
  }
  if (stack.length !== 1 || !Object.keys(stack[0]).length) return null;
  return { dem: stack[0], dien };
}

// Một chất trong vế: "3CO₂", "2 N (bám)" → { he: 3, ct: 'CO₂', ...docCongThuc }
export function docChat(t) {
  const m = /^(\d+)\s?(.*)$/u.exec(t.trim()), he = m ? Number(m[1]) : 1, ct = (m ? m[2] : t).trim(), d = docCongThuc(ct);
  return d ? { he, ct, ...d } : null;
}
const demVe = (ve) => {
  const tong = {}; let dien = 0;
  for (const t of ve.split(/\s*\+\s*/)) { const c = docChat(t); if (!c) return null; for (const [el, k] of Object.entries(c.dem)) tong[el] = (tong[el] || 0) + c.he * k; dien += c.he * c.dien; }
  return { tong, dien };
};

// Soát một phương trình → { ok, trai, phai, lech: ['O: 3 ≠ 2'] } · null nếu không phải phương trình
export function canBang(pt) {
  const m = new RegExp(`^\\s*(.+?)\\s*${MUI_TEN}\\s*(.+?)\\s*$`, 'u').exec(pt); if (!m) return null;
  const a = demVe(m[1]), b = demVe(m[2]); if (!a || !b) return null;
  const lech = [];
  new Set([...Object.keys(a.tong), ...Object.keys(b.tong)]).forEach((el) => { if ((a.tong[el] || 0) !== (b.tong[el] || 0)) lech.push(`${el}: ${a.tong[el] || 0} ≠ ${b.tong[el] || 0}`); });
  if (a.dien !== b.dien) lech.push(`điện tích: ${a.dien} ≠ ${b.dien}`);
  return { ok: !lech.length, trai: a.tong, phai: b.tong, lech };
}

// Tìm mọi phương trình trong một đoạn chữ. kieu 'pt': có dấu + hoặc có hệ số (phương trình thật); 'chuyen': một chất → một chất (có thể chỉ là chuyển hoá viết tắt)
export function timPhuongTrinh(text) {
  const out = []; RE_PT.lastIndex = 0; let m;
  while ((m = RE_PT.exec(text))) {
    const pt = m[0].trim(), so = (m[1] + '+' + m[3]).split('+').length, heSo = /(^|\+\s*)\d/.test(m[1].trim()) || /(^|\+\s*)\d/.test(m[3].trim());
    const kq = canBang(pt); if (!kq) continue;
    out.push({ pt, kieu: so >= 3 || heSo ? 'pt' : 'chuyen', ...kq });
  }
  return out;
}

// ---------- K2 · kí hiệu viết số thường (Fe2O3, CO2…) trong chữ hiện cho người xem ----------
const RE_THUONG = new RegExp(`(?<![\\p{L}\\p{N}_$.\\/\\\\#-])((?:${EL}\\d*|\\((?:${EL}\\d*)+\\)\\d*)+)(?![\\p{L}\\p{N}_₀-₉])`, 'gu');
const DON_KHI = new Set(['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']);
const SO_CHI_SO = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
export const chiSo = (tok) => tok.replace(/(?<=[A-Za-z)])\d+/g, (d) => [...d].map((x) => SO_CHI_SO[x]).join(''));
const laDuongSvg = (s) => /<svg|<path|<rect|viewBox/.test(s) || /^[MmLlHhVvCcSsQqTtAaZz0-9\s.,-]+$/.test(s);
export function timKiHieu(text) {
  if (!text || laDuongSvg(text)) return [];
  const out = []; RE_THUONG.lastIndex = 0; let m;
  while ((m = RE_THUONG.exec(text))) {
    const tok = m[1]; if (!/\d/.test(tok)) continue;
    const nhom = tok.match(new RegExp(EL, 'g')) || [];
    const don = nhom.length === 1 && DON_KHI.has(nhom[0]) && (/^[A-Z][a-z]?2$/.test(tok) || tok === 'O3');
    if (nhom.length < 2 && !don) continue;
    if (!docCongThuc(tok)) continue;
    out.push({ tok, nen: chiSo(tok) });
  }
  return out;
}
// Chuỗi hiện cho người xem: có dấu cách hoặc có chữ tiếng Việt có dấu
export const laChuoiHien = (s) => /\s/.test(s.trim()) || /[À-ỹđĐ]/.test(s);

// ---------- K3 · số có đơn vị ----------
const RE_SO_DV = /(?<![\p{L}\p{N}₀-₉.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(?:\s*[–-]\s*(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?))?\s*(°C|bar|%|t\/ngày|tấn\/ngày|tấn|m)(?![\p{L}\p{N}])/gu;
export function timSoDonVi(text) {
  const out = []; RE_SO_DV.lastIndex = 0; let m;
  while ((m = RE_SO_DV.exec(text))) out.push({ raw: m[0], so: [m[1], m[2]].filter(Boolean), donVi: m[3] });
  return out;
}
export const coSoTrong = (so, text) => new RegExp(`(?<![\\d.,])${so.replace(/[.,]/g, (c) => '\\' + c)}(?![\\d]|[.,]\\d)`).test(text);

// ---------- Tách chuỗi và chú thích trong mã JS (đủ cho mã của bài: chuỗi ', ", mẫu `…${}…`, biểu thức chính quy, chú thích) ----------
// Trả { chuoi: [{ text, line, tpl }], dong: [{ line, code, cmt }] } · dong: chú thích // đứng sau lệnh trên cùng dòng (luật CLAUDE.md)
const TU_KHOA_TRUOC_RE = /(?:^|[^\w$])(?:return|typeof|case|in|of|new|delete|void|throw|instanceof|yield|await|else|do)$/;
export function tachMa(src) {
  const chuoi = [], dong = []; let i = 0, line = 1, lineCode = false, last = '';
  const n = src.length;
  const nl = () => { line++; lineCode = false; };
  const pushStr = (text, l, tpl) => chuoi.push({ text, line: l, tpl });
  function docChuoi(q) {
    const l = line; let s = ''; i++;
    while (i < n && src[i] !== q) { if (src[i] === '\\') { s += src[i + 1] === 'n' ? '\n' : src[i + 1]; i += 2; continue; } if (src[i] === '\n') nl(); s += src[i++]; }
    i++; pushStr(s, l, false);
  }
  function docMau() {
    const l = line; let s = ''; i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { s += src[i + 1]; i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') { i += 2; docMa(true); s += '…'; continue; }
      if (src[i] === '\n') nl();
      s += src[i++];
    }
    i++; pushStr(s, l, true);
  }
  function docRegex() {
    i++; let lop = false;
    while (i < n) { const c = src[i]; if (c === '\\') { i += 2; continue; } if (c === '\n') break; if (c === '[') lop = true; else if (c === ']') lop = false; else if (c === '/' && !lop) { i++; break; } i++; }
    while (i < n && /[a-z]/.test(src[i])) i++;
  }
  function docMa(trongMau) {
    let sau = 0;
    while (i < n) {
      const c = src[i], c2 = src[i + 1];
      if (c === '\n') { nl(); i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && c2 === '/') { const j = src.indexOf('\n', i), end = j < 0 ? n : j; if (lineCode) { const ls = src.lastIndexOf('\n', i - 1) + 1; dong.push({ line, code: src.slice(ls, i).trim().slice(-80), cmt: src.slice(i, end).trim().slice(0, 80) }); } i = end; continue; }
      if (c === '/' && c2 === '*') { const j = src.indexOf('*/', i + 2), end = j < 0 ? n : j + 2; for (let k = i; k < end; k++) if (src[k] === '\n') nl(); i = end; continue; }
      lineCode = true;
      if (c === '\'' || c === '"') { docChuoi(c); last = 'a'; continue; }
      if (c === '`') { docMau(); last = 'a'; continue; }
      if (c === '/') { const truoc = src.slice(Math.max(0, i - 12), i).replace(/\s+$/, ''); if (!last || /[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || TU_KHOA_TRUOC_RE.test(truoc)) { docRegex(); last = 'a'; continue; } }
      if (trongMau) { if (c === '{') sau++; else if (c === '}') { if (!sau) { i++; return; } sau--; } }
      last = c; i++;
    }
  }
  docMa(false);
  return { chuoi, dong };
}

// ---------- Đi bài: chọn đáp án đúng theo chữ ----------
const gon = (s) => String(s || '').replace(/\s+/g, ' ').trim();
// hoiList: M.hoi của màn ({ q, chon: [{ k, text, dung }] }); legend: chữ câu hỏi trên trang; nhan: chữ các lựa chọn trên trang ("A. …")
// → { i: số thứ tự lựa chọn cần bấm, k } · { i: -1, ly_do } nếu không khớp
export function chonDapAn(hoiList, legend, nhan) {
  const q = (hoiList || []).find((x) => gon(x.q) === gon(legend)); if (!q) return { i: -1, ly_do: 'không thấy câu hỏi trong dữ liệu: ' + gon(legend).slice(0, 60) };
  const dung = q.chon.filter((c) => c.dung); if (dung.length !== 1) return { i: -1, ly_do: `câu ${q.id} có ${dung.length} đáp án đúng` };
  const i = nhan.findIndex((t) => gon(t).replace(/^[A-Z]\.\s*/, '') === gon(dung[0].text));
  return i < 0 ? { i: -1, ly_do: `không thấy lựa chọn đúng của câu ${q.id} trên trang` } : { i, k: dung[0].k, id: q.id };
}

// ---------- Đi bài: tổng hợp ----------
// mans: [{ sid, ten, boQua, toi, xong, loi: [], chuDe: [], ngang, kiHieu: [], ket }] → { tong, dat }
export function tongHop(mans, { tongKet = false, mau = null } = {}) {
  const tinh = mans.filter((m) => !m.boQua);
  const tong = { man: tinh.length, toi: tinh.filter((m) => m.toi).length, xong: tinh.filter((m) => m.xong).length, boQua: mans.length - tinh.length,
    loi: mans.reduce((s, m) => s + (m.loi || []).length, 0), chuDe: mans.reduce((s, m) => s + (m.chuDe || []).length, 0),
    tranNgang: mans.filter((m) => (m.ngang || 0) > 1).length, kiHieu: mans.reduce((s, m) => s + (m.kiHieu || []).length, 0),
    che: mans.reduce((s, m) => s + (m.che || []).length, 0), cheCanh: mans.reduce((s, m) => s + (m.cheCanh || []).length, 0), /* E12: món bị tấm nổi che */
    cheDaDo: mans.filter((m) => m.cheDaDo).length, /* số màn đo được E12; 0 = bài không dùng sân khấu chung, E12 chưa kiểm (02/12: trước đó báo "0 món bị che" dù không đo) */
    ket: mans.filter((m) => m.ket).length, tongKet,
    /* E13 ngân sách màu và E14 thiết bị chiếm khung, đo ở khung vào bài bản 3D (chốt 02/12, mức D). E15 chấm bằng ảnh; E16 chỉ báo, chưa chặn vì ba bài đang chờ lên sân khấu chung */
    mau: mau ? (mau.loi ? { loi: mau.loi } : { canSua: (mau.cham || []).filter((x) => x.dat === false && /^E1[34]/.test(x.ma)).map((x) => `${x.ma} ${x.ten}: ${x.gia} (mốc ${x.moc})`), chuaKiem: (mau.cham || []).filter((x) => x.dat === null).map((x) => x.ma), e16: !!mau.sanKhauChung, baoHoa: mau.baoHoaKhung }) : null };
  const dat = tong.man > 0 && tong.toi === tong.man && tong.xong === tong.man && !tong.loi && !tong.chuDe && !tong.tranNgang && !tong.che && !(tong.mau && ((tong.mau.canSua || []).length || tong.mau.loi));
  return { tong, dat };
}
