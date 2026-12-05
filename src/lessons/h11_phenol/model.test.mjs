import {
  V_MAU_ML, V_SAT_HACH_ML, C_PHENOL, C_BR2, DROP_ML, N_PHENOL, N_BR2_GIOT, GIOT_VUA_DU, M_KET_TUA,
  GIOT_BUOC_2, GIOT_BUOC_4,
  molPhenolTuV, giotVuaDu, xao, nho, datDich, duBr2, sacDoOng, hienTuongOng, chipOngBr,
} from './model.js';

let fail = 0;
const ok = (ten, dk, info = '') => {
  console.log((dk ? 'đạt  ' : 'HỎNG ') + ten + (info ? '  ' + info : ''));
  if (!dk) fail++;
};
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

ok('hằng số đầu vào: 1 mL phenol 0,01 M = 0,01 mmol; 1 giọt Br₂ 0,05 M = 0,0025 mmol; vừa đủ 12 giọt/mL',
  V_MAU_ML === 1 && C_PHENOL === 0.01 && C_BR2 === 0.05 && DROP_ML === 0.05 &&
  near(N_PHENOL, 0.01) && near(N_BR2_GIOT, 0.0025) && GIOT_VUA_DU === 12);

{
  const k0 = nho(0);
  ok('0 giọt: chưa phản ứng, không dư Br₂, chưa có kết tủa',
    k0.phanUng === 0 && k0.conBr2 === 0 && k0.ketTua === 0 && !k0.het);
}

{
  const k8 = nho(8);
  ok('8 giọt (1 mL): conBr2 = 0, phenol chưa hết, kết tủa tăng đúng tỉ lệ 1 : 3',
    k8.conBr2 === 0 && !k8.het && near(k8.phanUng, 0.02) && near(k8.ketTua, 0.02 / 3, 1e-7),
    `phanUng=${k8.phanUng}, ketTua=${k8.ketTua}`);
}

{
  const k12 = nho(12);
  ok('12 giọt (1 mL): phenol vừa hết, conBr2 = 0, ketTua = 0,01 mmol (3,31 mg)',
    k12.het && k12.conBr2 === 0 && near(k12.phanUng, 0.03) && near(k12.ketTua, 0.01) &&
    near(k12.mKetTuaMg, 0.01 * M_KET_TUA) && k12.mKetTuaMg.toFixed(2) === '3.31',
    `ketTua=${k12.ketTua} mmol (${k12.mKetTuaMg.toFixed(2)} mg)`);
}

{
  const k13 = nho(13);
  ok('13 giọt (1 mL): giọt đầu tiên giữ màu vàng cam (conBr2 = 0,0025 mmol), kết tủa giữ ở 0,01 mmol',
    k13.het && near(k13.conBr2, 0.0025) && near(k13.ketTua, 0.01));
}

{
  const k14 = nho(14);
  ok('14 giọt (1 mL): conBr2 = 0,005 mmol, phenol đã hết',
    k14.het && near(k14.conBr2, 0.005) && near(k14.ketTua, 0.01),
    `conBr2=${k14.conBr2}`);
}

{
  const k6_05 = nho(6, 0.005);
  const k18_15 = nho(18, molPhenolTuV(1.5));
  ok('Sát hạch 0,5 mL (0,005 mmol) ở 6 giọt: het === true, ketTua = 0,005 mmol (1,65 mg); 1,5 mL ở 18 giọt: het === true, ketTua = 0,015 mmol',
    near(molPhenolTuV(0.5), 0.005) && giotVuaDu(0.5) === 6 &&
    k6_05.het === true && k6_05.conBr2 === 0 && near(k6_05.ketTua, 0.005) && k6_05.mKetTuaMg.toFixed(2) === '1.65' &&
    giotVuaDu(1.5) === 18 && k18_15.het === true && k18_15.conBr2 === 0 && near(k18_15.ketTua, 0.015),
    `0,5 mL -> ${k6_05.mKetTuaMg.toFixed(2)} mg; 1,5 mL -> ${k18_15.mKetTuaMg.toFixed(2)} mg`);
}

ok('đích Sát hạch theo thể tích V: 1 mL (12–13), 0,5 mL (6–7), 1,5 mL (18–19)',
  datDich(12) && datDich(13) && !datDich(11) && !datDich(14) &&
  datDich(6, 0.5) && datDich(7, 0.5) && !datDich(5, 0.5) && !datDich(8, 0.5) &&
  datDich(18, 1.5) && datDich(19, 1.5) && !datDich(17, 1.5) && !datDich(20, 1.5));

ok('ngưỡng báo dư Br₂ từ G + 2 giọt: 1 mL từ 14, 0,5 mL từ 8, 1,5 mL từ 20',
  !duBr2(13) && duBr2(14) &&
  !duBr2(7, 0.5) && duBr2(8, 0.5) &&
  !duBr2(19, 1.5) && duBr2(20, 1.5));

{
  const mau = Array.from({ length: 16 }, (_, k) => xao(k + 1));
  const co05 = mau.includes(0.5), co15 = mau.includes(1.5);
  const xenKe8 = mau.slice(0, 8).every((v, k, a) => k === 0 || v !== a[k - 1]);
  ok('hàm xao(seed) chỉ trả 0,5 mL hoặc 1,5 mL, tất định theo seed, có đủ hai mức và không xen kẽ đều',
    V_SAT_HACH_ML.join(',') === '0.5,1.5' &&
    mau.every((v) => v === 0.5 || v === 1.5) &&
    xao(42) === xao(42) && co05 && co15 && !xenKe8,
    `mau=${mau.slice(0, 8).join(',')}`);
}

{
  const w8 = nho(8, 0);
  ok('ống nước cất đối chứng dùng chung hàm nho(tongGiot, 0): không phản ứng, giữ nguyên 0,02 mmol Br₂',
    w8.phanUng === 0 && near(w8.conBr2, 0.02) && w8.ketTua === 0 && !w8.het);
}

ok('chip bước 2 và bước 4 khớp bảng thiết kế (chip bước 4 ghi C₆H₅OH 0,01 M · 0,5 mL, không lộ G)',
  chipOngBr(8, true) === 'C₆H₅OH · 8 giọt · mất màu, kết tủa trắng' &&
  chipOngBr(8, false) === 'Nước cất · 8 giọt · màu cam' &&
  chipOngBr(0, true, 0.5) === 'C₆H₅OH 0,01 M · 0,5 mL' &&
  chipOngBr(0, true, 1.5) === 'C₆H₅OH 0,01 M · 1,5 mL' &&
  !chipOngBr(4, true, 0.5).includes('6') &&
  hienTuongOng(13, N_PHENOL) === 'giữ màu vàng cam, kết tủa trắng');

ok('sắc độ ống: ống phenol 8 giọt có kết tủa không mang màu cam; 13 giọt có màu cam; ống nước cất tăng dần độ cam',
  sacDoOng(8, N_PHENOL).kKetTua > 0 && sacDoOng(13, N_PHENOL).kMau > sacDoOng(8, N_PHENOL).kMau &&
  sacDoOng(4, molPhenolTuV(0.5)).kKetTua > 0 && sacDoOng(7, molPhenolTuV(0.5)).kMau > sacDoOng(6, molPhenolTuV(0.5)).kMau &&
  sacDoOng(12, 0).kMau > sacDoOng(4, 0).kMau && sacDoOng(8, 0).kKetTua === 0);

ok('lựa chọn số giọt bước 2 là 4 · 8 · 12 và bước 4 chỉ còn 1 · 2 · 4',
  GIOT_BUOC_2.join(',') === '4,8,12' && GIOT_BUOC_4.join(',') === '1,2,4');

console.log(fail ? `HỎNG ${fail} phép` : 'ĐẠT: tất cả kiểm thử mô hình CHEM11-42');
process.exit(fail ? 1 : 0);
