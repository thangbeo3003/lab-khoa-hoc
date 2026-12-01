// Một bản ghi chỉ tạo bằng chứng khi đã chạy xong và khớp cả màn, bước lẫn cấu hình.
export function khop(row, dat, range = {}) {
  return Object.entries(dat).every(([key, expected]) => {
    const value = key === 'loop' && row.loop == null ? row.rec > 0 : row[key];
    if (key === 'rec' && row.loop === false) return expected === 0;
    if (typeof expected !== 'number') return value === expected;
    if (!Number.isFinite(value)) return false;
    const grid = range[key];
    if (!grid) return value === expected;
    const [min, , step] = grid;
    return Math.round((value - min) / step) === Math.round((expected - min) / step);
  });
}

export function thuocMan(row, M) {
  return M.steps.includes(row.step) && (!row.man || !M.sid || row.man === M.sid);
}

export function nhanDong(row, M) {
  if (!thuocMan(row, M)) return null;
  const k = M.luot.findIndex(l => (l.step == null || row.step === l.step) && khop(row, l.dat, M.range));
  return k < 0 ? null : k;
}

export function banGhi(rows, M, k) {
  const n = M.luot[k].lan || 1, seen = new Set(), found = [];
  for (let i = rows.length - 1; i >= 0 && found.length < n; i--) {
    const row = rows[i], id = row.id ?? row;
    if (seen.has(id) || nhanDong(row, M) !== k) continue;
    seen.add(id);
    found.push(row);
  }
  return n === 1 ? found[0] || null : found.reverse();
}

export function luotXong(rows, M) {
  return M.luot.map((l, k) => {
    const record = banGhi(rows, M, k);
    return Array.isArray(record) ? record.length === l.lan : !!record;
  });
}

export function manXong(rows, M, answers = {}) {
  return luotXong(rows, M).every(Boolean) && (M.hoi || []).every(q => q.chon.some(c => c.dung && c.k === answers[q.id]));
}

export function datLaiMan(data, M) {
  data.rows = data.rows.filter(row => !thuocMan(row, M));
  if (data.mix) {
    delete data.mix.tl?.[M.sid];
    delete data.mix.pin?.[M.sid];
    delete data.mix.chot?.[M.sid.split('.')[0]];
    data.mix.tk = false;
  }
}

export function caiDatBuoc(rows, M, step) {
  const done = luotXong(rows, M);
  const luot = M.luot.find((l, k) => l.step === step && !done[k]) || M.luot.find(l => l.step === step);
  return { ...luot.dat, ...M.giu };
}

// Danh sách màn do giáo án truyền vào. Giữ cả bằng chứng của phép đo lặp đang làm dở.
export function catBot(rows, max, scenes) {
  if (rows.length <= max) return rows;
  const keep = new Set();
  for (const M of scenes) M.luot.forEach((l, k) => {
    const record = banGhi(rows, M, k);
    if (Array.isArray(record)) record.forEach(r => keep.add(r));
    else if (record) keep.add(record);
  });
  let excess = rows.length - max;
  const drop = new Set();
  for (const row of rows) {
    if (!excess) break;
    if (!scenes.some(M => nhanDong(row, M) !== null)) { drop.add(row); excess--; }
  }
  for (const row of rows) {
    if (!excess) break;
    if (!keep.has(row) && !drop.has(row)) { drop.add(row); excess--; }
  }
  return rows.filter(row => !drop.has(row));
}
