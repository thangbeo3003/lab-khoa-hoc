import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHAN_UNG_CHUAN_DO,
  EQ_CHUAN_DO,
  KHOI_LUONG_MOL,
  C_KMNO4,
  V_MAU,
  V_ACID,
  C_ACID,
  MUC_TITRATE,
  SO_LUOT_LAP,
  C_MAU_B2,
  MIEN_AN,
  MUC_AN,
  RANGE_C,
  WASTE_ML,
  V_TRANG_BURET,
  CAP_BURET,
  V_ROT_COC,
  CAP_CUP,
  vDauLuot,
  vTuongDuong,
  trangThaiBinh,
  ghiLuot,
  vTrungBinh,
  tinhNongDo,
  nongDoAn,
  seedMoi,
  chamNongDo,
} from './model.js';

const gan = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

test('cân bằng phương trình chuẩn độ và bảo toàn khối lượng mol (2619,650 g/mol)', () => {
  assert.equal(
    EQ_CHUAN_DO,
    '10FeSO₄ + 2KMnO₄ + 8H₂SO₄ → 5Fe₂(SO₄)₃ + 2MnSO₄ + K₂SO₄ + 8H₂O',
  );
  assert.deepEqual(
    PHAN_UNG_CHUAN_DO.lhs.map((x) => x.coef),
    [10, 2, 8],
  );
  assert.deepEqual(
    PHAN_UNG_CHUAN_DO.rhs.map((x) => x.coef),
    [5, 2, 1, 8],
  );

  assert.equal(KHOI_LUONG_MOL.Fe, 55.845);
  assert.equal(KHOI_LUONG_MOL.FeSO4, 151.901);
  assert.equal(KHOI_LUONG_MOL.KMnO4, 158.032);
  assert.equal(KHOI_LUONG_MOL.H2SO4, 98.072);
  assert.equal(KHOI_LUONG_MOL.Fe2SO4_3, 399.858);
  assert.equal(KHOI_LUONG_MOL.MnSO4, 150.994);
  assert.equal(KHOI_LUONG_MOL.K2SO4, 174.252);
  assert.equal(KHOI_LUONG_MOL.H2O, 18.015);

  const mTrai = +(10 * KHOI_LUONG_MOL.FeSO4 + 2 * KHOI_LUONG_MOL.KMnO4 + 8 * KHOI_LUONG_MOL.H2SO4).toFixed(3);
  const mPhai = +(
    5 * KHOI_LUONG_MOL.Fe2SO4_3
    + 2 * KHOI_LUONG_MOL.MnSO4
    + 1 * KHOI_LUONG_MOL.K2SO4
    + 8 * KHOI_LUONG_MOL.H2O
  ).toFixed(3);
  assert.equal(mTrai, 2619.650);
  assert.equal(mPhai, 2619.650);
});

test('sức chứa cốc rót 50 mL, cốc thải 600 mL và H₂SO₄ luôn dư', () => {
  assert.equal(V_ROT_COC, 30.0);
  assert.ok(V_ROT_COC <= CAP_CUP);
  const xaMoiLuot = V_MAU + V_ACID + CAP_BURET;
  const xaLuotDau = xaMoiLuot + V_TRANG_BURET;
  const xaQuaCoc = V_MAU + V_ACID + V_ROT_COC;
  assert.equal(xaMoiLuot, 40.0);
  assert.equal(xaLuotDau, 45.0);
  assert.equal(xaQuaCoc, 45.0);
  assert.ok(2 * xaLuotDau + 12 * xaMoiLuot <= WASTE_ML);
  assert.ok(13 * xaQuaCoc <= WASTE_ML);

  const cMax = Math.max(...MUC_AN);
  const nH0 = 2 * V_ACID * C_ACID;
  const nHCanMax = (8 / 5) * (V_MAU * cMax);
  assert.equal(nH0, 10.0);
  assert.ok(gan(nHCanMax, 2.16));
  assert.ok(nH0 / nHCanMax > 4.6);
});

test('bước 2 (C = 0,100 M, V_tđ = 10,00 mL): kiểm toàn bộ mốc mol, ion khán giả và màu dung dịch', () => {
  assert.equal(vTuongDuong(C_MAU_B2), 10.0);
  assert.deepEqual([0, 1, 2, 3, 4].map(vDauLuot), [0.00, 0.20, 0.10, 0.30, 0.00]);

  const s0 = trangThaiBinh(0, C_MAU_B2);
  assert.equal(s0.mauHex, '#d7e9db');
  assert.equal(s0.phanLoai, 'chua_toi');
  assert.equal(s0.ganDiemCuoi, false);

  const s8 = trangThaiBinh(8.00, C_MAU_B2);
  assert.ok(gan(s8.nFe2Con, 0.200));
  assert.equal(s8.nMnO4Du, 0);
  assert.ok(gan(s8.nFe3, 0.800));
  assert.ok(gan(s8.nMn2, 0.160));
  assert.ok(gan(s8.nHCon, 8.720));
  assert.ok(gan(s8.nSO4, 6.000));
  assert.ok(gan(s8.cSO4, 6.000 / 23.00, 1e-5));
  assert.equal(s8.phanLoai, 'chua_toi');
  assert.equal(s8.nhan, 'chưa tới điểm cuối');
  assert.equal(s8.ganDiemCuoi, false);

  const s95 = trangThaiBinh(9.50, C_MAU_B2);
  assert.equal(s95.phanLoai, 'chua_toi');
  assert.equal(s95.ganDiemCuoi, true);

  const s10 = trangThaiBinh(10.00, C_MAU_B2);
  assert.equal(s10.nFe2Con, 0);
  assert.equal(s10.nMnO4Du, 0);
  assert.ok(gan(s10.cSO4, 0.2400));
  assert.ok(gan(s10.cK, 0.0080));
  assert.equal(s10.phanLoai, 'chua_toi');

  const s1005 = trangThaiBinh(10.05, C_MAU_B2);
  assert.ok(gan(s1005.nMnO4Du, 0.0010));
  assert.equal(s1005.cMnO4Um, 39.92);
  assert.equal(s1005.phanLoai, 'hop_le');
  assert.equal(s1005.nhan, 'hồng nhạt bền');
  assert.equal(s1005.mauHex, '#f2bfd6');

  const s1025 = trangThaiBinh(10.25, C_MAU_B2);
  assert.ok(gan(s1025.nMnO4Du, 0.0050));
  assert.equal(s1025.cMnO4Um, 198.02);
  assert.equal(s1025.phanLoai, 'qua_diem_cuoi');
  assert.equal(s1025.nhan, 'quá điểm cuối');
  assert.equal(s1025.mauHex, '#bf5ea8');

  const s11 = trangThaiBinh(11.00, C_MAU_B2);
  assert.equal(s11.phanLoai, 'qua_diem_cuoi');
  assert.equal(s11.mauHex, '#8d3a9c');
});

test('loại lượt quá điểm cuối và giữ cố định V̄ trên đúng 3 lượt hợp lệ đầu tiên', () => {
  const rowsCoHong = [
    ghiLuot(0.00, 10.05, C_MAU_B2),
    ghiLuot(0.20, 11.20, C_MAU_B2),
    ghiLuot(0.10, 10.20, C_MAU_B2),
    ghiLuot(0.30, 10.35, C_MAU_B2),
  ];
  assert.equal(rowsCoHong[1].vDung, 11.00);
  assert.equal(rowsCoHong[1].nhan, 'quá điểm cuối');
  assert.equal(rowsCoHong[1].hopLe, false);
  assert.equal(vTrungBinh(rowsCoHong.slice(0, 3)), null);
  assert.equal(vTrungBinh(rowsCoHong), 10.07);
  assert.equal(tinhNongDo(10.07), 0.101);
  assert.equal(chamNongDo(0.101, rowsCoHong).dat, true);
  assert.equal(chamNongDo(0.100, rowsCoHong).dat, true);
  assert.equal(chamNongDo(0.050, rowsCoHong).dat, false);

  const rowsBonHopLe = [
    ghiLuot(0.00, 10.05, C_MAU_B2),
    ghiLuot(0.20, 10.30, C_MAU_B2),
    ghiLuot(0.10, 10.15, C_MAU_B2),
    ghiLuot(0.00, 10.20, C_MAU_B2),
  ];
  assert.equal(SO_LUOT_LAP, 3);
  assert.equal(vTrungBinh(rowsBonHopLe), 10.07);
});

test('bấm toàn mức chảy nhanh (1,00 mL) không bao giờ rơi vào cửa sổ hợp lệ ở mọi mức mẫu', () => {
  const mlNhanh = MUC_TITRATE[0].ml;
  assert.equal(mlNhanh, 1.00);
  for (const c of [C_MAU_B2, ...MUC_AN]) {
    for (let k = 1; k <= 25; k += 1) {
      assert.notEqual(trangThaiBinh(k * mlNhanh, c).phanLoai, 'hop_le');
    }
  }
});

test('bước 3 Sát hạch: tập mẫu ẩn MUC_AN, băm seed không xen kẽ đều và đổi đề seedMoi', () => {
  assert.deepEqual(MUC_AN.map((c) => vTuongDuong(c)), [6.40, 8.50, 11.40, 13.50]);
  for (const c of MUC_AN) {
    assert.ok(c >= MIEN_AN[0] && c <= MIEN_AN[1]);
    assert.ok(+Math.abs(c - C_MAU_B2).toFixed(4) >= 0.014);
  }

  for (const c of [C_MAU_B2, ...MUC_AN]) {
    const vTd = vTuongDuong(c);
    const rowsHopLe = [
      ghiLuot(0.00, vTd + 0.05, c),
      ghiLuot(0.20, 0.20 + vTd + 0.10, c),
      ghiLuot(0.10, 0.10 + vTd + 0.05, c),
    ];
    assert.equal(chamNongDo(RANGE_C.min, rowsHopLe).dat, false);
    const cDung = tinhNongDo(vTrungBinh(rowsHopLe));
    assert.equal(chamNongDo(cDung, rowsHopLe).dat, true);
    /* Bước nhảy 0,005 M trên thanh chạy Trình chiếu luôn có ít nhất một nấc trúng ±0,003 M */
    const nacTrinhChieu = Math.round(cDung / 0.005) * 0.005;
    assert.equal(chamNongDo(+nacTrinhChieu.toFixed(3), rowsHopLe).dat, true);
  }

  assert.equal(nongDoAn(1), nongDoAn(2));
  const tapPhu = new Set();
  for (let s = 1; s <= 30; s += 1) {
    const cNow = nongDoAn(s);
    tapPhu.add(cNow);
    const sNext = seedMoi(s);
    assert.notEqual(nongDoAn(sNext), cNow);
  }
  assert.equal(tapPhu.size, MUC_AN.length);
  assert.equal(C_KMNO4, 0.020);
});
