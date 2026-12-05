/* Kiểm thử mô hình CHEM11-27 · Alkane (chạy bằng node model.test.mjs).
   Mọi phép so số thực dùng sai số < 1e-9 theo đề mục 7. */

import {
  EPS, V_MAU, DROP_ML, C_BR2_GOC, MOL_GIOT_BR2, C_KMNO4_GOC, MOL_GIOT_KMNO4,
  N_HEX, M_SP, DS_GIOT_SAT_HACH, DS_NHIET_BUOC4, CUA_SO,
  molBr2BanDau, thoiGianMatMau, trangThaiBr2, datDich, thuKMnO4, sacBr2,
} from './model.js';

let fail = 0;
function ok(ten, dk, info = '') {
  console.log((dk ? 'đạt  ' : 'HỎNG ') + ten + (info ? '  ' + info : ''));
  if (!dk) fail++;
}
const gan = (a, b) => Math.abs(a - b) < EPS;

/* 1. Phép tính mol C₆H₁₄ dư so với Br₂ ở mọi mức giọt (S24) */
ok(
  '1 mL C₆H₁₄ (~7,65 mmol) luôn rất dư so với 4, 6, 8 giọt Br₂ (0,010–0,020 mmol)',
  N_HEX > 7.64 && N_HEX < 7.66 && DS_GIOT_SAT_HACH.every((g) => N_HEX - molBr2BanDau(g) > 7.6),
  `N_HEX = ${N_HEX.toFixed(4)} mmol`,
);

/* 2. Trước khi lắc và độ đậm ba mức 4, 6, 8 giọt ngay sau khi lắc */
{
  const truoc = trangThaiBr2(4, 25, 0, false);
  ok(
    'trước khi lắc: lớp trên C₆H₁₄ không màu (doDamTren = 0), lớp dưới nước Br₂ 0,05 M (doDamDuoi = 1)',
    !truoc.daLac && gan(truoc.doDamTren, 0) && gan(truoc.concDuoi, C_BR2_GOC) && gan(truoc.doDamDuoi, 1),
  );

  const s4 = trangThaiBr2(4, 25, 0, true);
  const s6 = trangThaiBr2(6, 25, 0, true);
  const s8 = trangThaiBr2(8, 25, 0, true);
  ok(
    'sau khi lắc (t = 0): 4, 6, 8 giọt cho concBr2 = 0,010 · 0,015 · 0,020 M',
    gan(s4.concBr2, 0.010) && gan(s6.concBr2, 0.015) && gan(s8.concBr2, 0.020),
    `${s4.concBr2} · ${s6.concBr2} · ${s8.concBr2}`,
  );
  ok(
    'sau khi lắc (t = 0): 4, 6, 8 giọt cho doDamTren = 0,20 · 0,30 · 0,40 và ba mã màu khác nhau đôi một',
    gan(s4.doDamTren, 0.20) && gan(s6.doDamTren, 0.30) && gan(s8.doDamTren, 0.40) &&
      gan(s4.doDamDuoi, 0) &&
      new Set([sacBr2(s4.doDamTren).hex, sacBr2(s6.doDamTren).hex, sacBr2(s8.doDamTren).hex]).size === 3,
    `${s4.doDamTren.toFixed(2)} · ${s6.doDamTren.toFixed(2)} · ${s8.doDamTren.toFixed(2)}`,
  );
}

/* 3. Bước 2 với 4 giọt Br₂ ở 25 °C, 40 °C và 50 °C */
{
  ok('4 giọt ở 25 °C: không mất màu (thoiGianMatMau === null)', thoiGianMatMau(4, 25) === null);
  const cuoi25 = trangThaiBr2(4, 25, CUA_SO, true);
  ok(
    '4 giọt ở 25 °C sau 20 s: vẫn còn nguyên 0,010 mmol Br₂, doDamTren = 0,20, chưa mất màu',
    gan(cuoi25.conBr2, 0.010) && gan(cuoi25.doDamTren, 0.20) && !cuoi25.matMau,
  );

  ok('4 giọt ở 40 °C: mất màu sau 20,0 s', gan(thoiGianMatMau(4, 40), 20.0));
  ok('4 giọt ở 50 °C: mất màu sau 10,0 s', gan(thoiGianMatMau(4, 50), 10.0));

  const cuoi50 = trangThaiBr2(4, 50, 10.0, true);
  ok(
    '4 giọt ở 50 °C tại 10,0 s: Br₂ hết, sinh 1,6507 mg C₆H₁₃Br (hiển thị 1,65 mg)',
    cuoi50.matMau && gan(cuoi50.conBr2, 0) && gan(cuoi50.sanPhamMg, 0.010 * M_SP) && cuoi50.sanPhamMg.toFixed(2) === '1.65',
    `${cuoi50.sanPhamMg.toFixed(4)} mg`,
  );
}

/* 4. Bước 4 Sát hạch: duy nhất (6 giọt, 50 °C) đạt 14–16 s */
{
  const t650 = thoiGianMatMau(6, 50);
  const cuoi650 = trangThaiBr2(6, 50, 15.0, true);
  ok(
    '6 giọt ở 50 °C: mất màu sau 15,0 s, sinh 2,47605 mg C₆H₁₃Br (hiển thị 2,48 mg), đạt đích',
    gan(t650, 15.0) && cuoi650.matMau && gan(cuoi650.sanPhamMg, 0.015 * M_SP) &&
      cuoi650.sanPhamMg.toFixed(2) === '2.48' && datDich(6, 50) === true,
    `${t650} s · ${cuoi650.sanPhamMg.toFixed(5)} mg`,
  );

  const tatCa = [];
  DS_GIOT_SAT_HACH.forEach((g) => DS_NHIET_BUOC4.forEach((T) => {
    tatCa.push({ g, T, t: thoiGianMatMau(g, T), pass: datDich(g, T) });
  }));
  const dat = tatCa.filter((x) => x.pass);
  ok(
    'trong 9 tổ hợp (4·6·8 giọt × 25·40·50 °C) có đúng 1 tổ hợp đạt đích là (6 giọt, 50 °C)',
    tatCa.length === 9 && dat.length === 1 && dat[0].g === 6 && dat[0].T === 50,
  );
  ok(
    'kiểm tra từng mốc còn lại: (4,50)→10s, (8,50)→20s, (4,40)→20s, (6,40)→30s, (8,40)→40s, (6,25)→null',
    gan(thoiGianMatMau(4, 50), 10.0) &&
      gan(thoiGianMatMau(8, 50), 20.0) &&
      gan(thoiGianMatMau(4, 40), 20.0) &&
      gan(thoiGianMatMau(6, 40), 30.0) &&
      gan(thoiGianMatMau(8, 40), 40.0) &&
      thoiGianMatMau(6, 25) === null &&
      !datDich(4, 50) && !datDich(8, 50) && !datDich(4, 40) && !datDich(6, 40) && !datDich(8, 40) && !datDich(6, 25),
  );
}

/* 5. Bàn kmno4: C₆H₁₄ tách hai lớp (dưới 0,01 M tím đậm), H₂O một lớp tím nhạt đều (0,002 M) */
{
  const kHex = thuKMnO4('C6H14', 5);
  const kW = thuKMnO4('H2O', 5);
  ok(
    'thuKMnO4("C6H14", 5): tách 2 lớp, vTren = 1,0 mL, vDuoi = 0,25 mL, conc = 0,01 M, doDam = 1, không phản ứng',
    kHex.tachLop === true &&
      gan(kHex.vTren, V_MAU) &&
      gan(kHex.vDuoi, 5 * DROP_ML) &&
      gan(kHex.molKMnO4, 5 * MOL_GIOT_KMNO4) &&
      gan(kHex.conc, C_KMNO4_GOC) &&
      gan(kHex.doDam, 1) &&
      kHex.phanUng === 0 &&
      kHex.doiMau === false,
  );
  ok(
    'thuKMnO4("H2O", 5): 1 lớp 1,25 mL, conc = 0,002 M, doDam = 0,2, không phản ứng',
    kW.tachLop === false &&
      gan(kW.v, 1.25) &&
      gan(kW.conc, 0.002) &&
      gan(kW.doDam, 0.2) &&
      kW.phanUng === 0 &&
      kW.doiMau === false,
  );
}

console.log(fail ? `HỎNG ${fail} phép kiểm` : 'ĐẠT: tất cả kiểm thử mô hình CHEM11-27');
process.exit(fail ? 1 : 0);
