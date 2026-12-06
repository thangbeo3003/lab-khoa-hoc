/* GIÁO ÁN bài CHEM12-24 · Đông tụ protein và phản ứng màu với nitric acid (Hoá 12 · Chương 3 · Bài 10).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, PHAN_TRAM_PROTEIN, CM_PROTEIN, C_THOM, C_HNO3_DAC,
  V_MAU_TIEN_HANH, DRAW_ML_PROT, V_MAU_SAT_HACH,
  GIOT_HNO3_BUOC3, GIOT_HNO3_BUOC4,
  NHIET_DOI_CHUNG, NHIET_MAC_DINH, MUC_NHIET_BUOC2,
  WINDOW_NHIET, SPEED_NHIET,
  DUR_LAC, WINDOW_HNO3, SPEED_HNO3, TIEN_DO_MOI_NHO,
  WASTE_ML, EQ_NHIET, EQ_HNO3, DS_MAU, TEN_NHAN, MAU, HIEN_THI,
  tDongTu, trangThaiNhiet, thuHno3Dac, seedPhien, xao, kiemNhan,
} from './model.js';

export {
  DROP_ML, PHAN_TRAM_PROTEIN, CM_PROTEIN, C_THOM, C_HNO3_DAC,
  V_MAU_TIEN_HANH, DRAW_ML_PROT, V_MAU_SAT_HACH,
  GIOT_HNO3_BUOC3, GIOT_HNO3_BUOC4,
  NHIET_DOI_CHUNG, NHIET_MAC_DINH, MUC_NHIET_BUOC2,
  WINDOW_NHIET, SPEED_NHIET,
  DUR_LAC, WINDOW_HNO3, SPEED_HNO3, TIEN_DO_MOI_NHO,
  WASTE_ML, EQ_NHIET, EQ_HNO3, DS_MAU, TEN_NHAN, MAU, HIEN_THI,
  tDongTu, trangThaiNhiet, thuHno3Dac, seedPhien, xao, kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const mixHex = (a, b, k) => {
  const p = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const q = clamp(k);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * q).toString(16).padStart(2, '0')).join('');
};
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());
const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

export const COLS_BUOC = {
  1: ['Nhiệt độ cốc', 'Ống thí nghiệm', 'Đối chứng 25 °C', 'Đông tụ hết sau'],
  2: ['Thuốc thử', 'Ống lòng trắng trứng', 'Ống H₂O (đối chứng)', 'Gốc nitro (mô hình)'],
  3: ['Mẫu X', 'Mẫu Y', 'Nhãn X · Nhãn Y', 'Kết quả'],
};

export const VIEC_HNO3 = {
  buoc3: ['nhoHno3', 'lacHno3'],
  buoc4: ['nho4', 'lac4', 'nX', 'nY'],
};

const NOTE_NHIET = 'Nước nóng 70–85 °C có thể gây bỏng nhiệt: thao tác cẩn thận khi ngâm và nhấc ống nghiệm, không chạm tay vào thành cốc nóng; hỗn hợp protein đã đông tụ đổ vào cốc thải trước khi rửa ống.';
const NOTE_HNO3 = 'HNO₃ đặc rất ăn mòn, gây bỏng nặng và nhuộm vàng da (do phản ứng với protein của da): ngoài thật do giáo viên thực hiện, bắt buộc đeo găng tay và kính bảo hộ; chất thải chứa acid đổ vào cốc thải, không đổ thẳng xuống bồn rửa.';

export const meta = {
  id: 'h12_protein',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-24',
    series: 'Kết nối tri thức',
    chapter: 3,
    chapterTitle: 'Hợp chất chứa nitrogen',
    lesson: 10,
    lessonTitle: 'Protein và enzyme',
    pages: '47',
  },
  title: 'Protein: đông tụ bởi nhiệt và phản ứng màu với HNO₃ đặc',
  equation: EQ_HNO3,
  mainQuestion: 'Khi đun nóng hoặc thêm HNO₃ đặc vào dung dịch lòng trắng trứng, protein biến đổi giống và khác nhau thế nào?',
  chain: [
    ['Đun nóng', 'chuỗi duỗi ra, đông tụ trắng'],
    ['HNO₃ đặc', 'đông tụ kèm kết tủa vàng'],
    ['Vì sao', 'mở xoắn chuỗi và thế –NO₂ vào vòng thơm'],
    ['Sát hạch', 'nhận biết hai ống mất nhãn'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 10 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ dung dịch lòng trắng trứng, thể tích, số giọt, mức nhiệt cốc nước nóng và thời gian đông tụ là số minh hoạ do bài tự đặt (thời gian đã rút ngắn so với thật); cốc nước nóng trên bàn được giản lược là nước pha sẵn theo mức nhiệt đã chọn thay cho bộ đun cách thuỷ đầy đủ. Ngoài thật HNO₃ đặc rất nguy hiểm, gây bỏng và nhuộm vàng da nên do giáo viên thực hiện, đeo găng và kính.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Khi nấu riêu cua hoặc dùng nước chua làm đậu phụ, phần đạm đang phân tán trong nước bỗng kết lại thành từng mảng. Trên bàn thí nghiệm, nhiệt độ và HNO₃ đặc làm dung dịch lòng trắng trứng biến đổi giống và khác nhau ra sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Đun nóng',
    bench: 'nhiet',
    eq: EQ_NHIET,
    link: 0,
    q: 'Cho cùng lượng dung dịch lòng trắng trứng vào hai ống, giữ một ống ở 25 °C và ngâm ống kia trong cốc nước nóng 70 °C rồi 85 °C: dung dịch trong mỗi ống thay đổi thế nào?',
    todo: 'Dùng ống hút cho 2,0 mL dung dịch lòng trắng trứng vào hai ống, chọn 70 °C rồi ngâm ống thí nghiệm vào cốc nước nóng; xong lượt đầu thì bấm Làm lại, đổi sang 85 °C và chạy lượt hai.',
    goal: 'Hoàn thành đủ hai lượt ngâm ở 70 °C và 85 °C để đối chiếu với ống 25 °C.',
  },
  {
    short: 'HNO₃ đặc',
    bench: 'hno3',
    eq: EQ_HNO3,
    link: 1,
    q: 'Không đun nóng, nhỏ HNO₃ đặc vào ống dung dịch lòng trắng trứng và ống H₂O đối chứng ở 25 °C thì xuất hiện dấu hiệu gì khác với khi chỉ đun nóng?',
    todo: 'Nhỏ 8 giọt HNO₃ đặc 14 M vào ống lòng trắng trứng và ống H₂O, sau đó lắc nhẹ hai ống và theo dõi màu kết tủa.',
    goal: 'Nhỏ 8 giọt HNO₃ đặc 14 M vào hai ống, lắc nhẹ và theo dõi kết tủa vàng.',
  },
  {
    short: 'Sát hạch',
    bench: 'hno3',
    eq: '',
    link: 3,
    q: 'Hai ống X, Y mất nhãn: một ống chứa dung dịch lòng trắng trứng, một ống chứa H₂O. Hãy dùng thuốc thử trên bàn để xác định chất trong mỗi ống.',
    todo: 'Nhỏ 6 giọt HNO₃ đặc 14 M vào hai ống X, Y, lắc nhẹ để quan sát hiện tượng rồi gán nhãn cho cả hai ống. Chưa đúng thì bấm Làm lại để thử đề mới.',
    goal: 'Nhỏ 6 giọt HNO₃ đặc 14 M, lắc nhẹ hai ống X, Y rồi gán đúng nhãn cho cả hai ống.',
  },
];

export const MIX = {
  tu: [
    [
      'Sự đông tụ protein',
      'Hiện tượng các chuỗi polypeptide đang cuộn gấp bị duỗi ra và kết tụ lại thành mảng rắn không tan trong nước dưới tác dụng của nhiệt độ hoặc acid, base, muối kim loại nặng.',
    ],
    [
      'Phản ứng màu với HNO₃ đặc',
      'Phản ứng thế nhóm –NO₂ vào vòng benzene của một số gốc amino acid trong phân tử protein khi gặp HNO₃ đặc, kèm sự đông tụ tạo thành kết tủa màu vàng.',
    ],
    [
      'Mảng đông tụ và gốc nitro (mô hình)',
      'Khối lượng protein kết tụ (mg) và lượng gốc vòng thơm đã thế nhóm –NO₂ (µmol) do mô hình tính từ nồng độ mẫu giả định (trên bàn không dùng cân).',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Nhiệt độ và HNO₃ đặc biến đổi protein ra sao?',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai phép thử độc lập trên hai bàn',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Đông tụ lòng trắng trứng bởi nhiệt',
          sub: 'Ngâm ở 70 °C và 85 °C, đối chiếu 25 °C',
          kq: 'đông tụ mảng trắng',
          steps: [1],
          cot: ['nhietCoc', 'ongThiNghiem', 'doiChung25', 'dongTuSau'],
        },
        {
          n: 'Phản ứng màu với HNO₃ đặc',
          sub: 'Nhỏ 8 giọt HNO₃ đặc 14 M ở 25 °C và lắc nhẹ',
          kq: 'kết tủa màu vàng',
          steps: [2],
          cot: ['thuocThu', 'ongProtein', 'ongNuoc', 'gocNitro'],
        },
      ],
      sum: 'Dung dịch lòng trắng trứng bị đông tụ thành mảng trắng khi đun nóng, và tạo kết tủa màu vàng ngay ở nhiệt độ thường khi tác dụng với HNO₃ đặc.',
    },
    {
      name: 'Giải thích',
      sub: 'Mở xoắn chuỗi protein và thế –NO₂ vào vòng thơm',
      chot: 'doc',
      scenes: [
        {
          n: 'Vì sao trắng khi đun, vàng khi gặp HNO₃ đặc',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao cả đun nóng lẫn thêm HNO₃ đặc đều làm lòng trắng trứng tách ra chất rắn, nhưng chỉ HNO₃ đặc mới cho kết tủa màu vàng?',
            doc: [
              'Trong dung dịch lòng trắng trứng ở nhiệt độ thường, các chuỗi protein ở trạng thái cuộn gấp gọn nên phân tán tan trong nước. Khi đun nóng (hoặc khi gặp acid mạnh), các chuỗi cuộn gấp bị duỗi ra rồi liên kết chéo với nhau thành từng mảng lớn không tan, gọi là sự đông tụ protein.',
              'Khi chỉ đun nóng, không có nhóm mang màu mới sinh ra nên mảng protein đông tụ có màu trắng. Khi thêm HNO₃ đặc, bên cạnh sự đông tụ do acid, nhóm –NO₂ còn thế vào vòng benzene có trong một số mắt xích amino acid của chuỗi protein tạo dẫn xuất nitro màu vàng, làm kết tủa mang màu vàng đặc trưng.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu thời gian đông tụ ở 70 °C và 85 °C với kết quả thử HNO₃ đặc.',
          },
        },
      ],
      sum: 'Nhiệt độ và acid làm chuỗi protein cuộn gấp bị duỗi ra rồi kết tụ thành mảng; riêng HNO₃ đặc còn thế nhóm –NO₂ vào vòng thơm trong protein nên tạo màu vàng.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết hai ống mất nhãn bằng HNO₃ đặc',
      chot: 'doc',
      scenes: [
        {
          n: 'Hai ống mất nhãn: nhận biết protein',
          sub: 'Nhỏ 6 giọt HNO₃ đặc, lắc nhẹ và gán nhãn X, Y',
          kq: 'nhận biết đúng X, Y',
          steps: [3],
          cot: ['mauX', 'mauY', 'nhanXY', 'ketQua'],
        },
      ],
      sum: 'Dấu hiệu kết tủa màu vàng với HNO₃ đặc giúp phân biệt dung dịch protein với chất lỏng không chứa protein.',
    },
  ],
  tongKet: 'Protein trong dung dịch lòng trắng trứng bị đông tụ thành mảng trắng khi đun nóng do chuỗi phân tử duỗi ra và kết tụ, đồng thời tham gia phản ứng màu với HNO₃ đặc tạo kết tủa vàng nhờ phản ứng thế nhóm –NO₂ vào vòng benzene của gốc amino acid.',
};

const RINSE = rinse(WASTE_ML);
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

/* Vẽ dung dịch và mảng đông tụ trắng của một ống trên bàn nhiet theo trạng thái mô hình */
function veOngNhiet(v, kq) {
  if (!v) return;
  v.mL(V_MAU_TIEN_HANH);
  v.look(
    mixHex(MAU.trong, MAU.dongTuTrang, kq.p),
    HIEN_THI.alphaTrong + (HIEN_THI.alphaDongTu - HIEN_THI.alphaTrong) * kq.p,
  );
  v.ppt(kq.pptK, MAU.dongTuTrang);
}

/* Vẽ dung dịch và kết tủa vàng của một ống trên bàn hno3 lúc đang nhỏ giọt (pNho ∈ [0, 1]) */
function veOngLucNhoHno3(v, chat, vMau, giot, pNho) {
  if (!v) return;
  const q = clamp(pNho);
  if (chat !== 'protein') {
    v.look(MAU.trong, HIEN_THI.alphaTrong);
    v.ppt(0);
    return;
  }
  const kqMoi = thuHno3Dac('protein', vMau, giot, TIEN_DO_MOI_NHO);
  v.look(
    mixHex(MAU.trong, MAU.vanVangNhat, q),
    HIEN_THI.alphaTrong + (HIEN_THI.alphaVanVang - HIEN_THI.alphaTrong) * q,
  );
  v.ppt(kqMoi.pptK * q, MAU.vanVangNhat);
}

/* Vẽ dung dịch và kết tủa vàng của một ống trên bàn hno3 lúc lắc và theo dõi (tienDo ∈ [TIEN_DO_MOI_NHO, 1]) */
function veOngTheoDoiHno3(v, chat, vMau, giot, tienDo) {
  if (!v) return;
  v.mL(vMau + giot * DROP_ML);
  if (chat !== 'protein') {
    v.look(MAU.trong, HIEN_THI.alphaTrong);
    v.ppt(0);
    return;
  }
  const kq = thuHno3Dac('protein', vMau, giot, tienDo);
  const q = clamp((tienDo - TIEN_DO_MOI_NHO) / (1 - TIEN_DO_MOI_NHO));
  v.look(
    mixHex(MAU.vanVangNhat, MAU.dichVangNhat, q),
    HIEN_THI.alphaVanVang + (HIEN_THI.alphaDichVang - HIEN_THI.alphaVanVang) * q,
  );
  v.ppt(kq.pptK, mixHex(MAU.vanVangNhat, MAU.ketTuaVang, q));
}

/* Cập nhật từng ống khi đang nhỏ giọt HNO₃ đặc: chỉ ống nhận giọt mới đổi màu (CD10) */
function capNhatNhoHno3(B, capOng, vMau, giot) {
  let doi = false;
  capOng.forEach(([tid, chat]) => {
    const v = B.vessel[tid];
    if (!ongThamGia(B, tid)) {
      v.mL(vMau);
      v.look(MAU.trong, HIEN_THI.alphaTrong);
      v.ppt(0);
      B.data.daNho[tid] = false;
      return;
    }
    const [f0, df] = B.data.dripFill[tid] || [v.fill, 1e-3];
    const p = clamp((v.fill - f0) / df);
    if (p > 0.01) {
      veOngLucNhoHno3(v, chat, vMau, giot, p);
      if (p >= 0.98 && !B.data.daNho[tid]) {
        B.data.daNho[tid] = true;
        doi = true;
      }
    }
  });
  if (doi) B.d.chem.show(B);
}

/* Chốt trạng thái sau khi nhỏ xong HNO₃ đặc cho đúng các ống tham gia (CD10) */
function chotSauNhoHno3(B, capOng, vMau, giot) {
  capOng.forEach(([tid, chat]) => {
    const v = B.vessel[tid];
    if (!ongThamGia(B, tid)) {
      v.mL(vMau);
      v.look(MAU.trong, HIEN_THI.alphaTrong);
      v.ppt(0);
      B.data.daNho[tid] = false;
      return;
    }
    B.data.daNho[tid] = true;
    v.mL(vMau + giot * DROP_ML);
    veOngLucNhoHno3(v, chat, vMau, giot, 1);
  });
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · Đun nóng lòng trắng trứng (bước 2) ---------- */
    {
      id: 'nhiet',
      name: 'Bàn 1 · Đun nóng lòng trắng trứng',
      short: 'Đun nóng',
      color: MAU.banNhiet,
      at: [-9.0, -5.9],
      ref: { nhiet: NHIET_MAC_DINH },
      prefill: false,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_NHIET,
      cond: `mỗi ống ${fmt(V_MAU_TIEN_HANH, 1)} mL lòng trắng trứng ${PHAN_TRAM_PROTEIN} % · theo dõi ${fmt(WINDOW_NHIET, 1)} s · chỉ khác nhiệt độ (${NHIET_DOI_CHUNG} °C trên giá so với cốc nước nóng ${MUC_NHIET_BUOC2[0]} °C hoặc ${MUC_NHIET_BUOC2[1]} °C)`,
      text: `Hai ống nghiệm rỗng trên giá: dùng ống hút lấy cùng ${fmt(V_MAU_TIEN_HANH, 1)} mL dung dịch lòng trắng trứng ${PHAN_TRAM_PROTEIN} % vào hai ống, giữ ống đối chứng ở ${NHIET_DOI_CHUNG} °C và ngâm ống thí nghiệm vào cốc nước nóng.`,
      note: NOTE_NHIET,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tRef', kind: 'tube', at: hole(0, 1), tag: 'Đối chứng · ống rỗng', lop: 'giua', tram: 'ong' },
        { id: 'tExp', kind: 'tube', at: hole(0, 3), tag: 'Thí nghiệm · ống rỗng', lop: 'giua', tram: 'ong' },
        {
          id: 'prot',
          kind: 'dropper',
          at: [-1.5, -0.85],
          opts: {
            title: 'Protein',
            sub: `${PHAN_TRAM_PROTEIN} %`,
            name: 'Egg white solution',
            pip: true,
            clear: true,
          },
          tag: `Lòng trắng trứng · ${PHAN_TRAM_PROTEIN} %`,
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: HIEN_THI.caoCoc, fill: HIEN_THI.mucNuocCoc, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm ống thí nghiệm vào cốc nước nóng.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { daCho: { tRef: false, tExp: false } };
        ['tRef', 'tExp'].forEach((tid) => {
          const v = B.vessel[tid];
          v.clear();
          v.mL(0);
        });
        B.fizz('bath', 0);
        B.clock(0);
      },
      steps: [
        {
          id: 'choMau',
          role: 'prepare',
          verb: 'drip',
          item: 'prot',
          into: ['tRef', 'tExp'],
          ml: V_MAU_TIEN_HANH,
          drawMl: DRAW_ML_PROT,
          drop: MAU.trong,
          label: `Cho ${fmt(V_MAU_TIEN_HANH, 1)} mL dung dịch lòng trắng trứng vào hai ống`,
          during(B, _o, k) {
            let doi = false;
            ['tRef', 'tExp'].forEach((tid) => {
              const v = B.vessel[tid];
              if (!ongThamGia(B, tid)) {
                v.clear();
                v.mL(0);
                B.data.daCho[tid] = false;
                return;
              }
              if (v.fill > 1e-4) {
                v.look(MAU.trong, HIEN_THI.alphaTrong);
                if (k >= 0.98 && !B.data.daCho[tid] && (tid === 'tRef' || B.data.daCho.tRef || B.solo === 'tExp')) {
                  B.data.daCho[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              const v = B.vessel[tid];
              if (!ongThamGia(B, tid)) {
                v.clear();
                v.mL(0);
                B.data.daCho[tid] = false;
                return;
              }
              B.data.daCho[tid] = true;
              v.mL(V_MAU_TIEN_HANH);
              v.look(MAU.trong, HIEN_THI.alphaTrong);
              v.ppt(0);
            });
          },
        },
        {
          id: 'nhiet',
          role: 'choose',
          var: 'nhiet',
          verb: 'none',
          repeat: true,
          until: 'ngam',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước nóng',
          options: MUC_NHIET_BUOC2.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'ngam',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          items: ['timer', 'tExp'],
          needs: ['choMau'],
          label: 'Ngâm ống thí nghiệm vào cốc nước nóng (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: COLS_BUOC[1],
      chem: {
        speed: SPEED_NHIET,
        marks(B) {
          if (!ongThamGia(B, 'tExp') || !B.data?.daCho?.tExp) return [];
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const td = tDongTu(nhiet);
          if (td === null) return [];
          return [{
            tag: 'tExp',
            ring: 'tExp',
            at: td,
            say: `Ống thí nghiệm (${nhiet} °C): protein đã đông tụ hết thành mảng trắng sau ${fmt(td, 1)} s.`,
          }];
        },
        frame(B, t) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const tCur = Math.min(t, WINDOW_NHIET);
          if (ongThamGia(B, 'tRef') && B.data?.daCho?.tRef) {
            veOngNhiet(B.vessel.tRef, trangThaiNhiet(NHIET_DOI_CHUNG, tCur, V_MAU_TIEN_HANH));
          }
          if (ongThamGia(B, 'tExp') && B.data?.daCho?.tExp) {
            veOngNhiet(B.vessel.tExp, trangThaiNhiet(nhiet, tCur, V_MAU_TIEN_HANH));
          }
          const fin = t >= WINDOW_NHIET;
          B.fizz('bath', !fin && ongThamGia(B, 'tExp') ? HIEN_THI.hoiCocNong : 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          B.tag('bath', `H₂O · ${nhiet} °C`);

          const coRef = ongThamGia(B, 'tRef') && (!!B.data?.daCho?.tRef || !!B.st.choMau || !!B.run);
          if (!coRef) {
            B.tag('tRef', 'Đối chứng · ống rỗng');
          } else if (!B.run) {
            if (!B.rinsing && B.st.choMau) veOngNhiet(B.vessel.tRef, trangThaiNhiet(NHIET_DOI_CHUNG, 0, V_MAU_TIEN_HANH));
            B.tag('tRef', `Đối chứng · ${fmt(V_MAU_TIEN_HANH, 1)} mL · ${NHIET_DOI_CHUNG} °C`);
          } else {
            if (B.run.done && !B.rinsing) veOngNhiet(B.vessel.tRef, trangThaiNhiet(NHIET_DOI_CHUNG, WINDOW_NHIET, V_MAU_TIEN_HANH));
            B.tag('tRef', `Đối chứng · ${NHIET_DOI_CHUNG} °C · trong suốt`);
          }

          const coExp = ongThamGia(B, 'tExp') && (!!B.data?.daCho?.tExp || !!B.st.choMau || !!B.run);
          if (!coExp) {
            B.tag('tExp', 'Thí nghiệm · ống rỗng');
          } else if (!B.run) {
            if (!B.rinsing && B.st.choMau) veOngNhiet(B.vessel.tExp, trangThaiNhiet(NHIET_DOI_CHUNG, 0, V_MAU_TIEN_HANH));
            B.tag(
              'tExp',
              B.st.nhiet
                ? `Thí nghiệm · ${fmt(V_MAU_TIEN_HANH, 1)} mL · chọn ${nhiet} °C`
                : `Thí nghiệm · ${fmt(V_MAU_TIEN_HANH, 1)} mL · chưa ngâm`,
            );
          } else {
            const tCur = Math.min(B.run.t, WINDOW_NHIET);
            const kq = trangThaiNhiet(nhiet, tCur, V_MAU_TIEN_HANH);
            if (B.run.done && !B.rinsing) veOngNhiet(B.vessel.tExp, kq);
            B.tag(
              'tExp',
              kq.daDongTuHet || B.run.done
                ? `Thí nghiệm · ${nhiet} °C · đông tụ trắng (${fmt(kq.td, 1)} s)`
                : `Thí nghiệm · ${nhiet} °C · vẩn đục dần`,
            );
          }
        },
        row(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const coExp = ongThamGia(B, 'tExp') && !!B.data?.daCho?.tExp;
          const coRef = ongThamGia(B, 'tRef') && !!B.data?.daCho?.tRef;
          const kqExp = coExp ? trangThaiNhiet(nhiet, WINDOW_NHIET, V_MAU_TIEN_HANH) : null;
          return {
            key: B.solo ? `${nhiet}:${B.solo}` : String(nhiet),
            nhiet,
            solo: B.solo || null,
            level: { ...B.level },
            nhietCoc: `${nhiet} °C`,
            ongThiNghiem: kqExp ? `đông tụ trắng (${fmt(kqExp.mDongTu, 1)} mg)` : '—',
            doiChung25: coRef ? 'trong suốt (0,0 mg)' : '—',
            dongTuSau: kqExp && kqExp.td !== null ? `${fmt(kqExp.td, 1)} s` : '–',
          };
        },
        read(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, WINDOW_NHIET) : 0;
          const coExp = ongThamGia(B, 'tExp') && (!!B.data?.daCho?.tExp || !!B.st.choMau || !!B.run);
          const coRef = ongThamGia(B, 'tRef');
          const kqExp = coExp ? trangThaiNhiet(nhiet, B.run ? tCur : 0, V_MAU_TIEN_HANH) : null;
          return {
            label: `Đồng hồ theo dõi ngâm nóng (${nhiet} °C)`,
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['Mảng đông tụ (ống ngâm)', kqExp ? `${fmt(kqExp.mDongTu, 1)} mg` : '0,0 mg'],
              ['Đối chứng (25 °C)', coRef ? '0,0 mg (trong suốt)' : '—'],
              ['Đông tụ hết sau', B.run && kqExp && kqExp.daDongTuHet ? `${fmt(kqExp.td, 1)} s` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Phản ứng với HNO₃ đặc (bước 3 Tiến hành và bước 4 Sát hạch) ---------- */
    {
      id: 'hno3',
      name: 'Bàn 2 · Phản ứng với HNO₃ đặc',
      short: 'HNO₃ đặc',
      color: MAU.banHno3,
      at: [9.0, -5.9],
      ref: {},
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_HNO3,
      cond: (B) => (B.opts.exam
        ? `hai ống mất nhãn X, Y (mỗi ống ${fmt(V_MAU_SAT_HACH, 1)} mL mẫu ở ${NHIET_DOI_CHUNG} °C) · cùng ${GIOT_HNO3_BUOC4} giọt HNO₃ đặc ${C_HNO3_DAC} M · lắc nhẹ · chỉ khác chất trong ống`
        : `${fmt(V_MAU_TIEN_HANH, 1)} mL lòng trắng trứng ${PHAN_TRAM_PROTEIN} % và ${fmt(V_MAU_TIEN_HANH, 1)} mL H₂O · cùng ${GIOT_HNO3_BUOC3} giọt HNO₃ đặc ${C_HNO3_DAC} M · lắc nhẹ ở ${NHIET_DOI_CHUNG} °C · chỉ khác chất trong ống`),
      text: 'Nhỏ HNO₃ đặc 14 M vào hai ống nghiệm ở 25 °C rồi lắc nhẹ: protein đông tụ kèm phản ứng thế nhóm –NO₂ vào vòng thơm tạo kết tủa màu vàng.',
      note: NOTE_HNO3,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tProt',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Lòng trắng trứng · ${fmt(V_MAU_TIEN_HANH, 1)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'tW',
          kind: 'tube',
          at: hole(0, 3),
          tag: `H₂O · ${fmt(V_MAU_TIEN_HANH, 1)} mL (đối chứng)`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Mẫu X · ${fmt(V_MAU_SAT_HACH, 1)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.exam,
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Mẫu Y · ${fmt(V_MAU_SAT_HACH, 1)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.exam,
        },
        {
          id: 'hno3',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: {
            title: 'HNO₃',
            sub: `đặc ${C_HNO3_DAC} M`,
            name: 'Concentrated nitric acid',
            pip: true,
          },
          tag: `HNO₃ đặc ${C_HNO3_DAC} M`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        const exam = !!B.opts.exam;
        const vMau = exam ? V_MAU_SAT_HACH : V_MAU_TIEN_HANH;
        const giot = exam ? GIOT_HNO3_BUOC4 : GIOT_HNO3_BUOC3;
        const seed = B.opts.seed ?? seedPhien();
        B.data = {
          dripFill: {},
          daNho: {},
          gan: {},
          examOk: false,
          examSai: false,
          seed,
        };
        ['tProt', 'tW', 'tX', 'tY'].forEach((tid) => {
          const v = B.vessel[tid];
          v.clear();
          v.mL(vMau + giot * DROP_ML);
          const f1 = v.fill;
          v.mL(vMau);
          const f0 = v.fill;
          B.data.dripFill[tid] = [f0, Math.max(1e-6, f1 - f0)];
          B.data.daNho[tid] = false;
          v.look(MAU.trong, HIEN_THI.alphaTrong);
          v.ppt(0);
        });
      },
      steps: [
        /* ---------- Các việc của Bước 3 Tiến hành ---------- */
        {
          id: 'nhoHno3',
          role: 'prepare',
          verb: 'drip',
          item: 'hno3',
          into: ['tProt', 'tW'],
          n: GIOT_HNO3_BUOC3,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_HNO3_BUOC3} giọt HNO₃ đặc ${C_HNO3_DAC} M vào ống lòng trắng trứng và ống H₂O`,
          during(B) {
            capNhatNhoHno3(B, [['tProt', 'protein'], ['tW', 'H2O']], V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3);
          },
          apply(B) {
            chotSauNhoHno3(B, [['tProt', 'protein'], ['tW', 'H2O']], V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3);
          },
        },
        {
          id: 'lacHno3',
          role: 'start',
          verb: 'shake',
          vessels: ['tProt', 'tW'],
          items: ['tProt', 'tW'],
          dur: DUR_LAC,
          needs: ['nhoHno3'],
          label: 'Lắc nhẹ hai ống và theo dõi kết tủa',
          during(B, _o, k) {
            const td = TIEN_DO_MOI_NHO + 0.2 * clamp(k);
            if (ongThamGia(B, 'tProt') && B.data?.daNho?.tProt) {
              veOngTheoDoiHno3(B.vessel.tProt, 'protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, td);
            }
            if (ongThamGia(B, 'tW') && B.data?.daNho?.tW) {
              veOngTheoDoiHno3(B.vessel.tW, 'H2O', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, td);
            }
          },
        },

        /* ---------- Các việc của Bước 4 Sát hạch (bật ở bước 4) ---------- */
        {
          id: 'nho4',
          off: true,
          role: 'prepare',
          verb: 'drip',
          item: 'hno3',
          into: ['tX', 'tY'],
          n: GIOT_HNO3_BUOC4,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_HNO3_BUOC4} giọt HNO₃ đặc ${C_HNO3_DAC} M vào hai ống X, Y`,
          during(B) {
            const dapAn = xao(B.data.seed);
            capNhatNhoHno3(B, [['tX', dapAn.X], ['tY', dapAn.Y]], V_MAU_SAT_HACH, GIOT_HNO3_BUOC4);
          },
          apply(B) {
            const dapAn = xao(B.data.seed);
            chotSauNhoHno3(B, [['tX', dapAn.X], ['tY', dapAn.Y]], V_MAU_SAT_HACH, GIOT_HNO3_BUOC4);
          },
        },
        {
          id: 'lac4',
          off: true,
          role: 'start',
          verb: 'shake',
          vessels: ['tX', 'tY'],
          items: ['tX', 'tY'],
          dur: DUR_LAC,
          needs: ['nho4'],
          label: 'Lắc nhẹ hai ống X, Y và quan sát hiện tượng',
          during(B, _o, k) {
            const dapAn = xao(B.data.seed);
            const td = TIEN_DO_MOI_NHO + 0.2 * clamp(k);
            if (ongThamGia(B, 'tX') && B.data?.daNho?.tX) {
              veOngTheoDoiHno3(B.vessel.tX, dapAn.X, V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, td);
            }
            if (ongThamGia(B, 'tY') && B.data?.daNho?.tY) {
              veOngTheoDoiHno3(B.vessel.tY, dapAn.Y, V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, td);
            }
          },
        },
        ...['X', 'Y'].map((ky) => ({
          id: `n${ky}`,
          off: true,
          role: 'choose',
          group: 'nhan',
          var: `n${ky}`,
          optional: true,
          repeat: true,
          free: true,
          needs: ['lac4'],
          until: 'daCham',
          due: (B) => !B.solo && !!(B.run && B.run.done) && !B.st[`n${ky}`] && !B.st.daCham,
          verb: 'none',
          items: [`t${ky}`],
          label: `Gán nhãn ống ${ky}`,
          options: DS_MAU.map((m) => ({
            v: m,
            label: TEN_NHAN[m],
            off: (B) => !!B.solo || !!B.st.daCham || !(B.run && B.run.done),
          })),
          guard(B, o) {
            if (B.solo) return 'Cần thử đồng thời cả hai ống X, Y để đối chiếu và gán nhãn.';
            if (B.st.daCham) return 'Lượt này đã chấm và bị khoá. Bấm Làm lại để thử đề mới.';
            if (!B.run || !B.run.done) {
              return 'Hãy nhỏ HNO₃ đặc và lắc nhẹ hai ống X, Y tới khi quan sát xong hiện tượng rồi mới gán nhãn.';
            }
            const kia = ky === 'X' ? 'nY' : 'nX';
            if (o && B.st[kia] && B.level[kia] === o.v) {
              return `"${TEN_NHAN[o.v]}" đã gán cho ống kia. Mỗi nhãn chỉ gán cho một ống.`;
            }
            return null;
          },
          apply(B) {
            B.data.gan = {
              X: B.st.nX ? B.level.nX : null,
              Y: B.st.nY ? B.level.nY : null,
            };
            if (!B.st.nX || !B.st.nY) return;
            B.st.daCham = true;
            const kq = kiemNhan(B.data.gan, B.data.seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              B.say(`Đạt Sát hạch: Mẫu X là ${TEN_NHAN[B.data.gan.X]}, Mẫu Y là ${TEN_NHAN[B.data.gan.Y]}.`);
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: COLS_BUOC[2],
      chem: {
        speed: SPEED_HNO3,
        marks(B) {
          const at = WINDOW_HNO3 * 0.85;
          if (!B.opts.exam) {
            if (!ongThamGia(B, 'tProt') || !B.data?.daNho?.tProt) return [];
            return [{
              tag: 'tProt',
              ring: 'tProt',
              at,
              say: 'Ống lòng trắng trứng: xuất hiện kết tủa màu vàng lắng ở đáy.',
            }];
          }
          const dapAn = xao(B.data.seed);
          const kyVang = dapAn.X === 'protein' ? 'X' : 'Y';
          const tid = `t${kyVang}`;
          if (!ongThamGia(B, tid) || !B.data?.daNho?.[tid]) return [];
          return [{
            tag: tid,
            ring: tid,
            at,
            say: `Mẫu ${kyVang}: xuất hiện kết tủa màu vàng lắng ở đáy.`,
          }];
        },
        frame(B, t) {
          const q = clamp(t / WINDOW_HNO3);
          const td = (TIEN_DO_MOI_NHO + 0.2) + (1 - TIEN_DO_MOI_NHO - 0.2) * q;
          if (!B.opts.exam) {
            if (ongThamGia(B, 'tProt') && B.data?.daNho?.tProt) {
              veOngTheoDoiHno3(B.vessel.tProt, 'protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, td);
            }
            if (ongThamGia(B, 'tW') && B.data?.daNho?.tW) {
              veOngTheoDoiHno3(B.vessel.tW, 'H2O', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, td);
            }
          } else {
            const dapAn = xao(B.data.seed);
            if (ongThamGia(B, 'tX') && B.data?.daNho?.tX) {
              veOngTheoDoiHno3(B.vessel.tX, dapAn.X, V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, td);
            }
            if (ongThamGia(B, 'tY') && B.data?.daNho?.tY) {
              veOngTheoDoiHno3(B.vessel.tY, dapAn.Y, V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, td);
            }
          }
          const fin = t >= WINDOW_HNO3;
          this.show(B);
          return { done: fin };
        },
        show(B) {
          if (!B.opts.exam) {
            const coProt = ongThamGia(B, 'tProt') && (!!B.data?.daNho?.tProt || !!B.st.nhoHno3 || !!B.run);
            if (!coProt) {
              B.tag('tProt', `Lòng trắng trứng · ${fmt(V_MAU_TIEN_HANH, 1)} mL`);
            } else if (!B.run) {
              if (!B.rinsing && B.st.nhoHno3) {
                chotSauNhoHno3(B, [['tProt', 'protein']], V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3);
              }
              B.tag('tProt', `Lòng trắng trứng · ${GIOT_HNO3_BUOC3} giọt HNO₃ · vẩn vàng nhạt`);
            } else {
              if (B.run.done && !B.rinsing) {
                veOngTheoDoiHno3(B.vessel.tProt, 'protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 1);
              }
              B.tag('tProt', B.run.done ? 'Lòng trắng trứng · kết tủa vàng' : 'Lòng trắng trứng · đang kết tủa vàng');
            }

            const coW = ongThamGia(B, 'tW') && (!!B.data?.daNho?.tW || !!B.st.nhoHno3 || !!B.run);
            if (!coW) {
              B.tag('tW', `H₂O · ${fmt(V_MAU_TIEN_HANH, 1)} mL (đối chứng)`);
            } else if (!B.run) {
              if (!B.rinsing && B.st.nhoHno3) {
                chotSauNhoHno3(B, [['tW', 'H2O']], V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3);
              }
              B.tag('tW', `H₂O · ${GIOT_HNO3_BUOC3} giọt HNO₃ · không màu`);
            } else {
              if (B.run.done && !B.rinsing) {
                veOngTheoDoiHno3(B.vessel.tW, 'H2O', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 1);
              }
              B.tag('tW', 'H₂O · không hiện tượng');
            }
            return;
          }

          const dapAn = xao(B.data.seed);
          ['X', 'Y'].forEach((ky) => {
            const tid = `t${ky}`;
            const chat = dapAn[ky];
            const co = ongThamGia(B, tid) && (!!B.data?.daNho?.[tid] || !!B.st.nho4 || !!B.run);
            if (!co) {
              B.tag(tid, `Mẫu ${ky} · ${fmt(V_MAU_SAT_HACH, 1)} mL`);
              return;
            }
            if (!B.run) {
              if (!B.rinsing && B.st.nho4) {
                chotSauNhoHno3(B, [[tid, chat]], V_MAU_SAT_HACH, GIOT_HNO3_BUOC4);
              }
              B.tag(
                tid,
                chat === 'protein'
                  ? `Mẫu ${ky} · ${GIOT_HNO3_BUOC4} giọt HNO₃ · vẩn vàng nhạt`
                  : `Mẫu ${ky} · ${GIOT_HNO3_BUOC4} giọt HNO₃ · không màu`,
              );
              return;
            }
            if (B.run.done && !B.rinsing) {
              veOngTheoDoiHno3(B.vessel[tid], chat, V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, 1);
            }
            if (!B.run.done) {
              B.tag(tid, chat === 'protein' ? `Mẫu ${ky} · đang kết tủa vàng` : `Mẫu ${ky} · không hiện tượng`);
              return;
            }
            const ht = chat === 'protein' ? 'kết tủa vàng' : 'không hiện tượng';
            if (B.data.examOk) {
              B.tag(tid, `Mẫu ${ky} · ${TEN_NHAN[chat]} · ${ht}`);
            } else {
              const nhan = B.data.gan?.[ky];
              B.tag(tid, nhan ? `Mẫu ${ky} · ${ht} · gán ${TEN_NHAN[nhan]}` : `Mẫu ${ky} · ${ht}`);
            }
          });
        },
        row(B) {
          if (!B.opts.exam) {
            const coProt = ongThamGia(B, 'tProt') && !!B.data?.daNho?.tProt;
            const coW = ongThamGia(B, 'tW') && !!B.data?.daNho?.tW;
            const kqProt = coProt ? thuHno3Dac('protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 1) : null;
            return {
              key: B.solo ? `hno3:${B.solo}` : 'hno3',
              solo: B.solo || null,
              level: { ...B.level },
              thuocThu: `${GIOT_HNO3_BUOC3} giọt HNO₃ đặc ${C_HNO3_DAC} M`,
              ongProtein: kqProt ? `kết tủa vàng (${fmt(kqProt.ketTuaMg, 2)} mg)` : '—',
              ongNuoc: coW ? 'không hiện tượng' : '—',
              gocNitro: kqProt ? `${fmt(kqProt.nitroUmol, 1)} µmol` : '—',
            };
          }
          const seed = B.data.seed;
          const dapAn = xao(seed);
          const coX = ongThamGia(B, 'tX') && !!B.data?.daNho?.tX;
          const coY = ongThamGia(B, 'tY') && !!B.data?.daNho?.tY;
          const gan = B.data.gan || {};
          const nx = gan.X ? TEN_NHAN[gan.X] : null;
          const ny = gan.Y ? TEN_NHAN[gan.Y] : null;
          return {
            key: B.solo ? `${seed}:${B.solo}` : String(seed),
            seed,
            solo: B.solo || null,
            mauX: coX ? (dapAn.X === 'protein' ? 'kết tủa vàng' : 'không hiện tượng') : '—',
            mauY: coY ? (dapAn.Y === 'protein' ? 'kết tủa vàng' : 'không hiện tượng') : '—',
            nhanXY: nx || ny ? `${nx || '?'} · ${ny || '?'}` : 'chưa gán',
            ketQua: B.data.examOk ? 'Đạt' : B.data.examSai ? 'Chưa đúng' : 'Chờ gán nhãn',
          };
        },
        read(B) {
          if (!B.opts.exam) {
            const coProt = ongThamGia(B, 'tProt') && (!!B.data?.daNho?.tProt || !!B.st.nhoHno3 || !!B.run);
            const coW = ongThamGia(B, 'tW') && (!!B.data?.daNho?.tW || !!B.st.nhoHno3 || !!B.run);
            const tienDo = !coProt
              ? 0
              : !B.run
                ? TIEN_DO_MOI_NHO
                : B.run.done
                  ? 1
                  : (TIEN_DO_MOI_NHO + 0.2) + (1 - TIEN_DO_MOI_NHO - 0.2) * clamp(B.run.t / WINDOW_HNO3);
            const kqProt = thuHno3Dac('protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, tienDo);
            return {
              label: 'Gốc nitro màu vàng (mô hình)',
              big: fmt(coProt ? kqProt.nitroUmol : 0, 1),
              unit: 'µmol',
              cells: [
                [
                  'Ống lòng trắng trứng',
                  !coProt ? 'chưa thử' : (B.run && B.run.done ? 'kết tủa vàng' : 'vẩn vàng nhạt'),
                ],
                ['Ống H₂O (đối chứng)', !coW ? 'chưa thử' : 'không hiện tượng'],
                [
                  'HNO₃ đặc đã thêm',
                  coProt || coW
                    ? `${GIOT_HNO3_BUOC3} giọt (${fmt(kqProt.hno3DauMmol, 2)} mmol)`
                    : '0 giọt',
                ],
              ],
            };
          }

          const dapAn = xao(B.data.seed);
          const coX = ongThamGia(B, 'tX') && (!!B.data?.daNho?.tX || !!B.st.nho4 || !!B.run);
          const coY = ongThamGia(B, 'tY') && (!!B.data?.daNho?.tY || !!B.st.nho4 || !!B.run);
          const daXong = !!(B.run && B.run.done);
          const htOng = (co, chat) => {
            if (!co) return 'chưa thử';
            if (!daXong) return chat === 'protein' ? 'vẩn vàng nhạt' : 'không hiện tượng';
            return chat === 'protein' ? 'kết tủa vàng' : 'không hiện tượng';
          };
          const cham = B.data.examOk
            ? 'Đã đạt'
            : B.data.examSai
              ? 'Chưa đúng'
              : daXong && !B.solo
                ? 'Chờ gán đủ 2 nhãn'
                : 'Chờ thử mẫu';
          return {
            label: 'Thuốc thử HNO₃ đặc mỗi ống',
            big: coX || coY ? String(GIOT_HNO3_BUOC4) : '0',
            unit: 'giọt',
            cells: [
              ['Mẫu X', htOng(coX, dapAn.X)],
              ['Mẫu Y', htOng(coY, dapAn.Y)],
              ['Chấm nhãn', cham],
            ],
          };
        },
      },
    },
  ],
};
