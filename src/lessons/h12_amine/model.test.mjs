import {
  V_ONG, SUC_CHUA_ONG, C_CHAT, C_BR2, DROP_ML, TI_LE, MOL_CHAT, MOL_BR2_GIOT,
  GIOT_VUA_DU, GIOT_CHON, GIOT_MAC_DINH, GIOT_MAU_MAX, GIOT_TOI_DA, WASTE_ML,
  CLOSEUP_HOLD, THOI_GIAN_CHAY, MAU_NEN, MAU_BR2, MAU_DU_NEN, MAU_KET_TUA,
  DO_DUC_NEN, K_CAM_DAU, K_CAM_BIEN, DO_DUC_CAM_DAU, DO_DUC_CAM_BIEN,
  K_DU_DAU, K_DU_BIEN, DO_DUC_DU, K_TRANG_BIEN, DO_DUC_TUA_DAU, DO_DUC_TUA_BIEN,
  PPT_CAO_DAU, PPT_CAO_BIEN, M_KET_TUA, CAC_MAU_X, KET_LUAN,
  xao, nho, khoiLuongKetTua, chipOng, chamKetLuan, ketLuanBuoc,
} from './model.js';

let fail = 0;
const ok = (ten, dk, info = '') => {
  console.log((dk ? 'đạt  ' : 'HỎNG ') + ten + (info ? '  ' + info : ''));
  if (!dk) fail++;
};
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// 1. Hằng số đầu vào và hệ số hình theo bảng thiết kế mục 7 và facts.md
ok('lượng chất ban đầu trong mỗi ống = 0,01 mmol', near(V_ONG * C_CHAT, 0.01) && near(MOL_CHAT, 0.01));
ok('lượng Br₂ mỗi giọt = 0,0025 mmol', near(DROP_ML * C_BR2, 0.0025) && near(MOL_BR2_GIOT, 0.0025));
ok('số giọt vừa đủ phản ứng hết 0,01 mmol C₆H₅NH₂ = 12 giọt', GIOT_VUA_DU === 12);
ok(
  'sức chứa ống 12 mL theo kho, trần 48 giọt nằm gọn trong ống, cốc thải 60 mL, hệ số hình đủ hằng số',
  SUC_CHUA_ONG === 12 && GIOT_MAC_DINH === 8 && GIOT_MAU_MAX === 16 && GIOT_TOI_DA === 48
    && V_ONG + GIOT_TOI_DA * DROP_ML <= SUC_CHUA_ONG && WASTE_ML === 60
    && CLOSEUP_HOLD === 1.8 && THOI_GIAN_CHAY === 1.0 && MAU_DU_NEN === '#f5e6c8'
    && DO_DUC_NEN === 0.45 && near(K_CAM_DAU + K_CAM_BIEN, 1) && DO_DUC_CAM_DAU === 0.5 && DO_DUC_CAM_BIEN === 0.34
    && near(K_DU_DAU + K_DU_BIEN, 1) && DO_DUC_DU === 0.72 && K_TRANG_BIEN === 0.45
    && DO_DUC_TUA_DAU === 0.52 && DO_DUC_TUA_BIEN === 0.28 && near(PPT_CAO_DAU + PPT_CAO_BIEN, 1),
);

// 2. Aniline 12 giọt → Br₂ phản ứng 0,03 mmol, tỉ lệ 3, conBr2 = 0
{
  const a12 = nho('aniline', 12);
  ok(
    'aniline 12 giọt: Br₂ phản ứng 0,03 mmol, tỉ lệ 3, conBr2 = 0, het = true, caoKetTua = 1',
    near(a12.phanUng, 0.03) && a12.tiLe === TI_LE && a12.conBr2 === 0 && a12.het === true && near(a12.ketTua, 0.01) && near(a12.caoKetTua, 1),
    `phanUng=${a12.phanUng}, conBr2=${a12.conBr2}, ketTua=${a12.ketTua}, tiLe=${a12.tiLe}`,
  );
}

// 3. Aniline 16 giọt → conBr2 = 0,01 mmol (dư, dung dịch giữ màu vàng cam)
{
  const a16 = nho('aniline', 16);
  ok(
    'aniline 16 giọt: conBr2 = 0,01 mmol (dư Br₂, có màu vàng cam)',
    near(a16.phanUng, 0.03) && near(a16.conBr2, 0.01) && near(a16.ketTua, 0.01) && a16.het === true && a16.mau !== MAU_NEN && a16.hienTuong === 'kết tủa trắng, vàng cam',
    `conBr2=${a16.conBr2}, mau=${a16.mau}, hienTuong=${a16.hienTuong}`,
  );
}

// 4. Benzene 8 giọt → phanUng = 0, giữ màu cam, không kết tủa
{
  const b8 = nho('benzene', 8);
  ok(
    'benzene 8 giọt: phanUng = 0, ketTua = 0, caoKetTua = 0, giữ màu cam',
    b8.phanUng === 0 && near(b8.conBr2, 0.02) && b8.ketTua === 0 && b8.caoKetTua === 0 && b8.het === false && b8.hienTuong === 'giữ màu cam',
    `conBr2=${b8.conBr2}, mau=${b8.mau}`,
  );
  ok('benzene 16 giọt có màu đúng màu nước Br₂ #ec8a2b', nho('benzene', 16).mau === MAU_BR2);
}

// 5. Aniline và phenol cùng số giọt cho cùng lượng kết tủa (mmol) và cùng Br₂ phản ứng
[0, 4, 8, 12, 16, 24].forEach((g) => {
  const a = nho('aniline', g);
  const p = nho('phenol', g);
  ok(
    `aniline và phenol ở ${g} giọt: cùng phanUng, conBr2, ketTua (mmol)`,
    near(a.phanUng, p.phanUng) && near(a.conBr2, p.conBr2) && near(a.ketTua, p.ketTua) && a.het === p.het,
    `ketTua=${a.ketTua} mmol`,
  );
});

// 6. Khối lượng kết tủa ở 12 giọt: aniline 3,30 mg; phenol 3,31 mg
{
  const mA = khoiLuongKetTua('aniline', 12);
  const mP = khoiLuongKetTua('phenol', 12);
  ok(
    'khối lượng kết tủa ở 12 giọt: aniline 3,30 mg (3,2982), phenol 3,31 mg (3,3080)',
    mA.toFixed(2) === '3.30' && mP.toFixed(2) === '3.31' && near(mA, 0.01 * M_KET_TUA.aniline, 1e-6) && near(mP, 0.01 * M_KET_TUA.phenol, 1e-6),
    `aniline=${mA.toFixed(2)} mg, phenol=${mP.toFixed(2)} mg`,
  );
}

// 7. Cộng dồn nhiều lần nhỏ (4 + 4 + 4 = 12 giọt) khớp một lần nhỏ tổng giọt
ok(
  'nhỏ cộng dồn 4 + 4 + 4 giọt cho đúng trạng thái 12 giọt',
  GIOT_CHON.includes(4) && near(nho('tA', 4 + 4 + 4).phanUng, nho('aniline', 12).phanUng) && nho('tX', 12, 'aniline').het === true,
);

// 8. Xáo đề Sát hạch xao(seed), chip, lựa chọn và chấm cho CẢ BA chất C₆H₅NH₂, C₆H₅OH, C₆H₆
{
  const khongLapLienTiep = Array.from({ length: 48 }, (_, s) => xao(s) !== xao(s + 1)).every(Boolean);
  const duBaChatMoiCuaSo4 = Array.from({ length: 24 }, (_, s) => new Set([xao(s), xao(s + 1), xao(s + 2), xao(s + 3)]).size === 3).every(Boolean);
  const khongChuKyDeu3 = Array.from({ length: 12 }, (_, s) => xao(s) !== xao(s + 3)).some(Boolean);
  ok(
    'xao(seed): không lặp chất lượt liền trước, không chu kỳ đều 3, mọi 4 lượt liên tiếp gặp đủ 3 chất',
    khongLapLienTiep && duBaChatMoiCuaSo4 && khongChuKyDeu3 && CAC_MAU_X.length === 3,
  );
  ok(
    'ba lựa chọn bước 4 đúng chữ bảng thiết kế mục 5 (sửa 05/12) và mã màu kết tủa #f1f1ee',
    KET_LUAN[0].label === 'Có C₆H₅NH₂'
      && KET_LUAN[1].label === 'Có C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ để biết chất nào'
      && KET_LUAN[2].label === 'Không có C₆H₅NH₂, C₆H₅OH'
      && MAU_KET_TUA === '#f1f1ee',
  );
  ok(
    'ca 1 mẫu X = aniline: mất màu + kết tủa trắng, chỉ lựa chọn ca_hai đúng',
    chipOng('tX', 8, 'aniline') === 'Mẫu X · 8 giọt · mất màu, kết tủa trắng'
      && !chamKetLuan('co_aniline', 'aniline')
      && chamKetLuan('ca_hai', 'aniline')
      && !chamKetLuan('khong_co', 'aniline'),
  );
  ok(
    'ca 2 mẫu X = phenol: mất màu + kết tủa trắng, chỉ lựa chọn ca_hai đúng',
    chipOng('tX', 8, 'phenol') === 'Mẫu X · 8 giọt · mất màu, kết tủa trắng'
      && near(nho('tX', 12, 'phenol').phanUng, 0.03)
      && !chamKetLuan('co_aniline', 'phenol')
      && chamKetLuan('ca_hai', 'phenol')
      && !chamKetLuan('khong_co', 'phenol'),
  );
  ok(
    'ca 3 mẫu X = benzene: giữ màu cam, không kết tủa, chỉ lựa chọn khong_co đúng',
    chipOng('tX', 8, 'benzene') === 'Mẫu X · 8 giọt · giữ màu cam'
      && nho('tX', 8, 'benzene').phanUng === 0
      && nho('tX', 8, 'benzene').ketTua === 0
      && !chamKetLuan('co_aniline', 'benzene')
      && !chamKetLuan('ca_hai', 'benzene')
      && chamKetLuan('khong_co', 'benzene'),
  );
  ok(
    'chip ống đối chứng và thí nghiệm ban đầu / sau 8 giọt đúng mẫu bảng thiết kế',
    chipOng('tA', 0) === 'C₆H₅NH₂ · 1 mL'
      && chipOng('tA', 8) === 'C₆H₅NH₂ · 8 giọt · mất màu, kết tủa trắng'
      && chipOng('tBz', 8) === 'C₆H₆ · 8 giọt · giữ màu cam'
      && chipOng('tX', 0, 'benzene') === 'Mẫu X · 1 mL',
  );
}

// 9. Câu kết luận bước 2, 3, 4 đúng hoá học ở mọi số giọt và đúng cho cả 3 chất ở bước 4
{
  const [kl2_0] = ketLuanBuoc(1, 0);
  const [kl2_16] = ketLuanBuoc(1, 16);
  const [kl3_0] = ketLuanBuoc(2, 0);
  const [kl3_8] = ketLuanBuoc(2, 8);
  const [kl3_12] = ketLuanBuoc(2, 12);
  const [kl3_16] = ketLuanBuoc(2, 16);
  const [kl4_a] = ketLuanBuoc(3, 8, 'aniline');
  const [kl4_p] = ketLuanBuoc(3, 16, 'phenol');
  const [kl4_b] = ketLuanBuoc(3, 8, 'benzene');
  ok('kết luận bước 2 ở 0 giọt và 16 giọt khác nhau, đúng trạng thái bàn', kl2_0 !== kl2_16 && kl2_16.includes('12 giọt đầu') && kl2_16.includes('4 giọt Br₂ dư'));
  ok('kết luận bước 3 ở 0 giọt nêu mốc vừa đủ 12 giọt và tỉ lệ 3 : 1', kl3_0.includes('12 giọt') && kl3_0.includes('3 : 1'));
  ok('kết luận bước 3 ở 8 giọt (dưới vừa đủ) nêu rõ chất chưa hết', kl3_8.includes('8 giọt') && kl3_8.includes('chưa hết') && kl3_8.includes('0,02 mmol'));
  ok('kết luận bước 3 ở 12 giọt (vừa đủ) nêu mất màu hết 0,03 mmol và vừa phản ứng hết', kl3_12.includes('12 giọt') && kl3_12.includes('0,03 mmol') && kl3_12.includes('vừa phản ứng hết'));
  ok(
    'kết luận bước 3 ở 16 giọt (quá vừa đủ) nêu đã hết từ mốc 12 giọt và 4 giọt Br₂ dư giữ màu vàng cam',
    kl3_16.includes('16 giọt') && kl3_16.includes('từ mốc 12 giọt') && kl3_16.includes('4 giọt Br₂ dư') && kl3_16.includes('giữ màu vàng cam') && !kl3_16.includes('đều mất màu'),
  );
  ok(
    'kết luận bước 4 đúng câu đề cho cả C₆H₅NH₂/C₆H₅OH lẫn C₆H₆',
    kl4_a.includes('chưa đủ bằng chứng để khẳng định chất nào')
      && kl4_p.includes('giữ màu vàng cam khi Br₂ đã dư sau mốc 12 giọt')
      && kl4_b === 'Sau 8 giọt nước Br₂, ống mẫu X giữ màu cam của Br₂ ngay từ những giọt đầu và không có kết tủa, như ống C₆H₆ ở bước 2. Mẫu X không chứa C₆H₅NH₂ hay C₆H₅OH.',
  );
}

console.log(fail ? `HỎNG ${fail} phép` : 'ĐẠT: tất cả kiểm thử mô hình CHEM12-21');
process.exit(fail ? 1 : 0);
