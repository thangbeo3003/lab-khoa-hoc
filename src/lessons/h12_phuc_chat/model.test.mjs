import {
  V_CU_ML, C_CU_CHUAN, NONG_DO_SAT_HACH, DROP_ML, NH3_MOI_GIOT, HCL_MOI_GIOT, MAU, MAU_GIOT, NGUONG_CL,
  LUA_CHON, WASTE_ML, TRAN_GIOT_NH3, TRAN_GIOT_HCL, THOI_GIAN_PHAN_UNG, GIU_CAN_CANH, SO_DONG_TOI_DA,
  nongDoSatHach, luongCu, giotKetTuaCucDai, giotTanHet, nhoNH3, nhoHCl, chamSatHach,
} from './model.js';

let fail = 0;
const ok = (ten, cond, info = '') => {
  console.log((cond ? 'đạt  ' : 'HỎNG ') + ten + (info ? '  ' + info : ''));
  if (!cond) fail++;
};
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

/* 1. Hằng số đầu vào và hàm chọn đề Sát hạch theo bảng thiết kế mục 7 */
const cuB1 = luongCu(C_CU_CHUAN, V_CU_ML);
ok('lượng Cu²⁺ ở 1 mL × 0,1 M = 0,1 mmol; ba mức Sát hạch = 0,025 · 0,05 · 0,075 mmol',
  cuB1 === 0.1 && luongCu(0.025) === 0.025 && luongCu(0.05) === 0.05 && luongCu(0.075) === 0.075);
ok('mỗi giọt 0,05 mL: NH₃ 0,05 mmol/giọt, HCl đặc 0,6 mmol/giọt', DROP_ML === 0.05 && NH3_MOI_GIOT === 0.05 && HCL_MOI_GIOT === 0.6);
ok('giotTanHet ở 0,1 · 0,025 · 0,05 · 0,075 M lần lượt là 12 · 3 · 6 · 9 giọt',
  giotTanHet(0.1) === 12 && giotTanHet(0.025) === 3 && giotTanHet(0.05) === 6 && giotTanHet(0.075) === 9);
ok('hằng vận hành và bộ lựa chọn khớp đề',
  WASTE_ML === 50 && TRAN_GIOT_NH3 === 32 && TRAN_GIOT_HCL === 40
  && THOI_GIAN_PHAN_UNG === 0.75 && GIU_CAN_CANH === 1.6 && SO_DONG_TOI_DA === 16
  && MAU_GIOT.nh3 === '#e6f2fa' && MAU_GIOT.hcl === '#eef5d8'
  && LUA_CHON.doanB1.join(',') === '4,8,12,20' && LUA_CHON.doanSh.join(',') === '3,6,9,12');
{
  const tap = new Set();
  let khongLap = true;
  for (let s = 0; s < 48; s++) {
    const c = nongDoSatHach(s);
    const cKe = nongDoSatHach(s + 1);
    tap.add(c);
    if (!NONG_DO_SAT_HACH.includes(c) || c === cKe) khongLap = false;
  }
  ok('nongDoSatHach(seed) trả đủ 3 mức {0,025; 0,05; 0,075} và hai seed liên tiếp luôn khác mức',
    khongLap && tap.size === 3);
}

/* 2. B1: nhỏ NH₃ từng đợt vào Cu 0,1 mmol */
{
  const g0 = nhoNH3(0.1, 0);
  ok('0 giọt NH₃: toàn bộ Cu²⁺ tự do, xanh nhạt', g0.tuDo === 0.1 && g0.ketTua === 0 && g0.phuc === 0 && g0.hex === MAU.xanhNhat && g0.pctTuDo === 100);

  const g4 = nhoNH3(0.1, 4);
  ok('4 giọt NH₃ (Cu 0,1 mmol): ketTua = 0,1, phuc = 0', g4.tuDo === 0 && g4.ketTua === 0.1 && g4.phuc === 0 && g4.pctKetTua === 100 && !g4.tanHet);

  const g8 = nhoNH3(0.1, 8);
  ok('8 giọt NH₃ (Cu 0,1 mmol): ketTua = 0,05, phuc = 0,05', g8.tuDo === 0 && g8.ketTua === 0.05 && g8.phuc === 0.05 && g8.pctKetTua === 50 && g8.pctPhuc === 50 && !g8.tanHet);

  const g12 = nhoNH3(0.1, 12);
  ok('12 giọt NH₃ (Cu 0,1 mmol): phuc = 0,1, ketTua = 0, thể tích 1,6 mL', g12.tuDo === 0 && g12.ketTua === 0 && g12.phuc === 0.1 && g12.theTichMl === 1.6 && g12.tanHet && g12.hex === MAU.phucNh3 && g12.pctPhuc === 100);

  for (let n = 0; n <= 24; n++) {
    const g = nhoNH3(0.1, n);
    if (!near(g.tuDo + g.ketTua + g.phuc, 0.1) || g.pctTuDo + g.pctKetTua + g.pctPhuc !== 100) {
      ok(`bảo toàn lượng đồng ở ${n} giọt`, false, JSON.stringify(g));
    }
  }
  ok('bảo toàn lượng đồng và tổng 100% ở mọi mức 0..24 giọt', true);
}

/* 3. B2: nhỏ HCl đặc vào dung dịch phức sau 12 giọt NH₃ */
{
  const p12 = nhoNH3(0.1, 12);
  const h0 = nhoHCl(p12, 0);
  ok('0 giọt HCl: giữ nguyên phức NH₃ xanh lam đậm', h0.phuc === 0.1 && h0.clM === 0 && h0.hex === MAU.phucNh3);

  const h2 = nhoHCl(p12, 2);
  ok('2 giọt HCl sau 12 giọt NH₃: phức đã tan về Cu²⁺, [Cl⁻] dưới 2 M, xanh nhạt',
    h2.phuc === 0 && h2.ketTua === 0 && h2.tuDo === 0.1 && h2.clM < NGUONG_CL.xanhLuc && h2.mau === 'xanh_nhat' && h2.hex === MAU.xanhNhat,
    `[Cl⁻] = ${h2.clM} M`);

  const h10 = nhoHCl(p12, 10);
  ok('10 giọt HCl sau 12 giọt NH₃: [Cl⁻] trong khoảng 2–4 M, màu xanh lục',
    h10.theTichMl === 2.1 && h10.clM >= NGUONG_CL.xanhLuc && h10.clM <= NGUONG_CL.vangLuc && h10.mau === 'xanh_luc',
    `[Cl⁻] = ${h10.clM} M`);

  const h20 = nhoHCl(p12, 20);
  ok('20 giọt HCl sau 12 giọt NH₃: thể tích 2,6 mL, [Cl⁻] trên 4 M, màu vàng lục',
    h20.theTichMl === 2.6 && h20.clM > NGUONG_CL.vangLuc && h20.mau === 'vang_luc' && h20.hex === MAU.vangLuc,
    `V = ${h20.theTichMl} mL, [Cl⁻] = ${h20.clM} M`);
}

/* 4. Sát hạch: kiểm thử đủ cả ba mức nồng độ CuSO₄ {0,025; 0,05; 0,075 M} */
{
  const ca = [
    { c: 0.025, kt: 1, tan: 3, saiDoan: 6 },
    { c: 0.05, kt: 2, tan: 6, saiDoan: 9 },
    { c: 0.075, kt: 3, tan: 9, saiDoan: 12 },
  ];
  for (const { c, kt, tan, saiDoan } of ca) {
    const cu = luongCu(c);
    const sKt = nhoNH3(cu, kt);
    const sTan = nhoNH3(cu, tan);
    ok(`Cu ${c} M: ${kt} giọt kết tủa cực đại, ${tan} giọt vừa tan hết`,
      giotKetTuaCucDai(cu) === kt && sKt.ketTua === cu && sKt.phuc === 0 && sTan.ketTua === 0 && sTan.phuc === cu && sTan.tanHet);
    ok(`chấm sát hạch ở ${c} M: chỉ đạt khi đoán đúng ${tan} giọt và dừng đúng ở ${tan} giọt`,
      chamSatHach(tan, cu, tan).dat
      && !chamSatHach(tan, cu, tan - 1).dat
      && !chamSatHach(tan, cu, tan + 1).dat
      && chamSatHach(tan, cu, tan + 1).duNh3
      && !chamSatHach(saiDoan, cu, tan).dat);
  }
}

console.log(fail ? `HỎNG ${fail} phép` : 'ĐẠT: tất cả kiểm thử mô hình CHEM12-05');
process.exit(fail ? 1 : 0);
