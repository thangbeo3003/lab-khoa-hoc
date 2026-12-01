// BỘ QA TĨNH CỦA MỘT BÀI (30/11/2026, TK2-001): đọc mã bài, không cần trình duyệt. Chủ: "rule check về kiến thức, action, thao tác, kí hiệu, nội dung… qa check để pass chuẩn".
// Dùng (trong thư mục app): node src/kiem/qa_tinh.mjs h11_ammonia   (tên thư mục bài, hoặc mã bài CHEM11-04)
//   --ra <thư mục>  ghi JSON vào đây (mặc định SSD /Volumes/KINGSTON/DINO_render/lab_khoa_hoc/qa/; SSD không gắn thì dừng, theo CLAUDE.md)
//   --khong-ghi     chỉ in bảng, không ghi JSON
// Các phép thử: K1 phương trình cân bằng · K2 kí hiệu viết số thường · K3 nguồn số liệu · K4 chú thích // giữa dòng · K5 chất liệu 3D cần soát
//              · K6 chữ 2D vẽ trần · K7 câu hỏi (một đáp án đúng, lựa chọn sai có vi_sao). Luật thuần nằm ở qa_luat.js.
// Mã thoát: 0 khi không có mục Cần sửa, 1 khi có.
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tachMa, timPhuongTrinh, timKiHieu, laChuoiHien, timSoDonVi, coSoTrong } from './qa_luat.js';

const APP_SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const SSD = '/Volumes/KINGSTON/DINO_render/lab_khoa_hoc';
const NHAN_NGUON = ['sach', 'stemlabs', 'khoa_hoc', 'bai_tu_dat'];

// Mã bài → thư mục: đọc bảng BAI trong main.js (một chỗ khai duy nhất của app)
function thuMucBai(arg) {
  if (/^CHEM\d+-\d+$/.test(arg)) {
    const m = new RegExp(`'${arg}':\\s*'\\./lessons/([\\w]+)/lesson\\.js'`).exec(readFileSync(join(APP_SRC, 'main.js'), 'utf8'));
    if (!m) throw new Error(`Mã ${arg} chưa khai trong src/main.js`);
    return m[1];
  }
  return arg.replace(/\/$/, '').split('/').pop();
}

export async function kiemTinh(bai) {
  const dir = join(APP_SRC, 'lessons', bai);
  if (!existsSync(dir)) throw new Error('Không thấy thư mục bài: ' + dir);
  const tep = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
  const ma = Object.fromEntries(tep.map((f) => { const src = readFileSync(join(dir, f), 'utf8'); return [f, { src, ...tachMa(src) }]; }));
  const K = {};

  // K1 · phương trình: mọi chuỗi có → / ⇌ trong các tệp .js; chỉ xét khi mỗi vế toàn là công thức hoá học
  { const pt = [], lech = [], chuyen = [], seen = new Set();
    for (const [f, M] of Object.entries(ma)) for (const s of M.chuoi) for (const e of timPhuongTrinh(s.text)) {
      const key = f + ':' + s.line + ':' + e.pt; if (seen.has(key)) continue; seen.add(key);
      const r = { tep: f, dong: s.line, pt: e.pt, lech: e.lech };
      if (e.kieu === 'chuyen') { if (!e.ok) chuyen.push(r); continue; }
      (e.ok ? pt : lech).push(r);
    }
    K.K1 = { ten: 'Phương trình cân bằng', dat: !lech.length, so: `${pt.length + lech.length} phương trình, ${lech.length} lệch`, loi: lech.map((r) => `${r.tep}:${r.dong} ${r.pt} (${r.lech.join('; ')})`),
      ghiChu: chuyen.map((r) => `${r.tep}:${r.dong} "${r.pt}" một chất → một chất, không cân (chuyển hoá viết tắt? soát tay)`), chiTiet: { dat: pt, lech, chuyen } }; }

  // K2 · kí hiệu: chuỗi hiện cho người xem có công thức viết số thường
  { const loi = [];
    for (const [f, M] of Object.entries(ma)) for (const s of M.chuoi) if (laChuoiHien(s.text)) for (const k of timKiHieu(s.text)) loi.push(`${f}:${s.line} ${k.tok} → ${k.nen} · "${s.text.replace(/\s+/g, ' ').slice(0, 70)}"`);
    K.K2 = { ten: 'Kí hiệu viết chỉ số', dat: !loi.length, so: `${loi.length} chỗ`, loi }; }

  // K3 · nguồn: facts.md có nhãn nguồn; số có đơn vị trong chữ hiển thị của giao_an.js, luot_bai.js phải thấy trong facts.md
  { const fp = join(dir, 'facts.md'), co = existsSync(fp), facts = co ? readFileSync(fp, 'utf8') : '';
    const nhan = NHAN_NGUON.filter((x) => new RegExp('`' + x + '`').test(facts)), loi = [], canhBao = [], seen = new Set();
    if (!co) loi.push('thiếu facts.md');
    else if (!nhan.length) loi.push('facts.md không có nhãn nguồn nào trong ' + NHAN_NGUON.map((x) => '`' + x + '`').join(', ') + ' (ghi nhãn trong cột Loại nguồn)');
    for (const f of ['giao_an.js', 'luot_bai.js']) if (ma[f]) for (const s of ma[f].chuoi) if (laChuoiHien(s.text)) for (const x of timSoDonVi(s.text)) {
      const thieu = x.so.filter((n) => !coSoTrong(n, facts)); if (!thieu.length) continue;
      const key = x.raw + '|' + f; if (seen.has(key)) continue; seen.add(key);
      canhBao.push(`${f}:${s.line} "${x.raw}" (không thấy ${thieu.join(', ')} trong facts.md)`);
    }
    K.K3 = { ten: 'Nguồn số liệu', dat: !loi.length, so: `nhãn: ${nhan.join(', ') || 'không có'} · ${canhBao.length} số cần soát`, loi, ghiChu: canhBao }; }

  // K4 · chú thích // đứng sau lệnh trên cùng dòng (CLAUDE.md: chèn giữa dòng dùng /* */)
  { const loi = []; for (const [f, M] of Object.entries(ma)) for (const d of M.dong) loi.push(`${f}:${d.line} …${d.code.slice(-40)} ${d.cmt.slice(0, 40)}`);
    K.K4 = { ten: 'Chú thích giữa dòng', dat: !loi.length, so: `${loi.length} dòng`, loi }; }

  // K5 · chất liệu 3D: liệt kê để soát theo DEFINE_CHAT_LIEU mục 3 (thứ "sống" mới được tự tạo chất liệu)
  { const ds = [];
    for (const [f, M] of Object.entries(ma)) M.src.split('\n').forEach((l, i) => { const m = l.match(/new\s+(?:[\w$]+\.)?(MeshStandardMaterial|MeshPhysicalMaterial)\b/g); if (m) ds.push(`${f}:${i + 1} ${m.map((x) => x.replace(/^new\s+/, '')).join(', ')} · ${l.trim().slice(0, 70)}`); });
    K.K5 = { ten: 'Chất liệu 3D (soát tay)', dat: true, soat: ds.length > 0, so: `${ds.length} chỗ tự tạo chất liệu`, loi: [], ghiChu: ds }; }

  // K6 · chữ 2D: so_do_2d.js không còn fillText / strokeText / tx( vẽ chữ trần lên cảnh (mọi chữ qua N.chip, DEFINE_SA_BAN mục 13)
  { const loi = [], ghiChu = []; const M = ma['so_do_2d.js'];
    if (!M) ghiChu.push('bài không có so_do_2d.js');
    else {
      const lines = M.src.split('\n'), dinhNghia = (l) => /\b(?:const|let|function)\s+tx\b/.test(l);
      let coDinhNghia = false, goiTx = 0;
      lines.forEach((l, i) => {
        if (dinhNghia(l)) { coDinhNghia = true; return; }
        const code = l.replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, '');
        if (/\.(fillText|strokeText)\s*\(/.test(code)) loi.push(`so_do_2d.js:${i + 1} ${code.match(/\.(fillText|strokeText)/)[1]} · ${l.trim().slice(0, 60)}`);
        if (/(?<![\w$.])tx\s*\(/.test(code)) { goiTx++; loi.push(`so_do_2d.js:${i + 1} tx( · ${l.trim().slice(0, 60)}`); }
      });
      if (coDinhNghia && !goiTx) ghiChu.push('hàm tx còn định nghĩa nhưng không ai gọi: có thể xoá');
    }
    K.K6 = { ten: 'Chữ 2D qua chip', dat: !loi.length, so: M ? `${loi.length} chỗ vẽ chữ trần` : 'không có 2D tự vẽ', loi, ghiChu }; }

  // K7 · câu hỏi: nạp dữ liệu bài bằng Node (giao_an.js; nạp không được vì kéo theo three thì dùng luot_bai.js)
  { const loi = [], ghiChu = [], hoi = new Map(); let nguon = '';
    const gom = (v, d = 0, seen = new Set()) => {
      if (!v || typeof v !== 'object' || seen.has(v) || d > 8) return; seen.add(v);
      if (Array.isArray(v.chon) && 'q' in v) { const key = (v.id || '') + '|' + v.q; if (!hoi.has(key)) hoi.set(key, v); return; }
      for (const x of Array.isArray(v) ? v : Object.values(v)) gom(x, d + 1, seen);
    };
    for (const f of ['giao_an.js', 'luot_bai.js']) {
      if (!ma[f]) continue;
      try {
        const mod = await import(pathToFileURL(join(dir, f)).href);
        for (const v of Object.values(mod)) { if (typeof v === 'function') { if (v.length === 0 || f === 'luot_bai.js') { try { gom(v()); } catch { /* hàm cần đối số thật: bỏ qua */ } } } else gom(v); }
        nguon = f; break;
      } catch (e) { ghiChu.push(`không nạp được ${f} bằng Node (${String(e.message).split('\n')[0].slice(0, 70)}), dùng tệp kế tiếp`); }
    }
    if (!nguon) loi.push('không nạp được dữ liệu câu hỏi');
    for (const q of hoi.values()) {
      const dung = q.chon.filter((c) => c.dung === true);
      if (dung.length !== 1) loi.push(`câu ${q.id || '?'} có ${dung.length} lựa chọn dung: true · "${String(q.q).slice(0, 50)}"`);
      q.chon.forEach((c) => {
        if (!c.text || !String(c.text).trim()) loi.push(`câu ${q.id}: lựa chọn ${c.k} thiếu chữ`);
        if (!c.dung && !(c.vi_sao && String(c.vi_sao).trim())) loi.push(`câu ${q.id}: lựa chọn sai ${c.k} thiếu vi_sao`);
        if (c.dung && !(c.vi_sao && String(c.vi_sao).trim())) ghiChu.push(`câu ${q.id}: lựa chọn đúng ${c.k} chưa có vi_sao (mix.js chỉ hiện vi_sao khi chọn sai, nên không bắt buộc)`);
      });
      const ks = q.chon.map((c) => c.k); if (new Set(ks).size !== ks.length) loi.push(`câu ${q.id}: trùng khoá lựa chọn`);
    }
    K.K7 = { ten: 'Câu hỏi', dat: !loi.length, so: `${hoi.size} câu (nguồn ${nguon || 'không'})`, loi, ghiChu }; }

  const canSua = Object.entries(K).filter(([, v]) => !v.dat).map(([k]) => k);
  return { bai, ngay: new Date().toISOString(), tep, ketQua: K, canSua, dat: !canSua.length };
}

// ---------- In bảng ----------
function inBang(r) {
  const out = [`QA tĩnh · ${r.bai} · ${r.tep.length} tệp .js`, '| Mục | Phép thử | Kết quả | Số |', '|---|---|---|---|'];
  for (const [k, v] of Object.entries(r.ketQua)) out.push(`| ${k} | ${v.ten} | ${v.dat ? (v.soat ? 'Soát tay' : 'Đạt') : 'Cần sửa'} | ${v.so} |`);
  out.push('', r.dat ? 'TỔNG: ĐẠT' : `TỔNG: CẦN SỬA (${r.canSua.join(', ')})`);
  for (const [k, v] of Object.entries(r.ketQua)) {
    if (v.loi.length) { out.push('', `${k} · cần sửa (${v.loi.length}):`); v.loi.slice(0, 40).forEach((x) => out.push('  - ' + x)); if (v.loi.length > 40) out.push(`  … thêm ${v.loi.length - 40} dòng trong JSON`); }
    if (v.ghiChu && v.ghiChu.length) { out.push('', `${k} · ghi chú (${v.ghiChu.length}):`); v.ghiChu.slice(0, 25).forEach((x) => out.push('  - ' + x)); if (v.ghiChu.length > 25) out.push(`  … thêm ${v.ghiChu.length - 25} dòng trong JSON`); }
  }
  return out.join('\n');
}

const laChinh = process.argv[1] && basename(process.argv[1]) === 'qa_tinh.mjs';
if (laChinh) {
  const args = process.argv.slice(2), arg = args.find((a) => !a.startsWith('--'));
  if (!arg) { console.error('Dùng: node src/kiem/qa_tinh.mjs <thư mục bài | mã bài> [--ra <thư mục>] [--khong-ghi]'); process.exit(2); }
  const bai = thuMucBai(arg), r = await kiemTinh(bai);
  console.log(inBang(r));
  if (!args.includes('--khong-ghi')) {
    const iRa = args.indexOf('--ra'), ra = iRa >= 0 ? args[iRa + 1] : join(SSD, 'qa');
    if (iRa < 0 && !(existsSync('/Volumes/KINGSTON') && statSync('/Volumes/KINGSTON').isDirectory())) { console.error('SSD KINGSTON không gắn: dừng, không ghi JSON (CLAUDE.md). Dùng --khong-ghi để chỉ in bảng.'); process.exit(3); }
    mkdirSync(ra, { recursive: true }); const p = join(ra, `${bai}_tinh.json`); writeFileSync(p, JSON.stringify(r, null, 2)); console.log('\nJSON: ' + p);
  }
  process.exit(r.dat ? 0 : 1);
}
