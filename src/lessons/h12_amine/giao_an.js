// GIÁO ÁN bài CHEM12-21: Aniline gặp nước Br₂ (Hoá 12 · Chương 3 · Bài 8 Amine · trang 39).
// Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js); bố cục bàn theo lớp (lop, tram).
// Mọi con số hoá học và hiện tượng lấy từ model.js (đối chiếu bảng thiết kế thiet_ke_bai/CHEM12-21.md và facts.md).

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  V_ONG, C_CHAT, C_BR2, TI_LE, GIOT_CHON, GIOT_MAC_DINH, GIOT_TOI_DA, WASTE_ML,
  CLOSEUP_HOLD, THOI_GIAN_CHAY, MARK_DAU, MARK_BUOC, MAU_BR2, MAU_KET_TUA, ONG_THEO_BUOC, TEN_ONG, KET_LUAN,
  fmtMmol, xao, nho, chipOng, chamKetLuan,
} from './model.js';

export const meta = {
  id: 'h12_amine',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-21',
    series: 'Kết nối tri thức',
    chapter: 3,
    chapterTitle: 'Hợp chất chứa nitrogen',
    lesson: 8,
    lessonTitle: 'Amine',
    pages: '39',
  },
  title: 'Aniline gặp nước Br₂: kết tủa trắng nói lên điều gì?',
  equation: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr',
  layout: 'full',
  chain: [
    ['Aniline và benzene', 'nhóm –NH₂ làm vòng dễ thế'],
    ['Aniline và phenol', 'cùng kết tủa trắng'],
    ['Vì sao', 'ba vị trí 2, 4, 6'],
    ['Mẫu nước X', 'một dấu hiệu chưa đủ'],
  ],
  mainQuestion: 'Nhỏ nước Br₂ vào mẫu nước thấy kết tủa trắng ngay. Đã đủ kết luận trong mẫu có aniline chưa?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 8 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ và thể tích do bài tự đặt. Aniline và Br₂ độc: ở trường chỉ xem mô phỏng hoặc giáo viên làm trong tủ hút.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Nhỏ nước Br₂ vào mẫu nước thải thấy kết tủa trắng ngay. Đủ để nói mẫu có aniline chưa?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn để tới gần.',
  },
  {
    short: 'Aniline, benzene',
    bench: 'br',
    link: 0,
    q: 'Aniline và benzene đều có vòng benzene. Nhỏ cùng số giọt Br₂, ống nào mất màu?',
    todo: 'Chọn số giọt, nhỏ vào cả hai ống. Nhỏ thêm tới khi một ống giữ được màu cam.',
  },
  {
    short: 'Aniline, phenol',
    bench: 'br',
    link: 1,
    q: 'Phenol cũng có vòng benzene, gắn nhóm –OH thay cho –NH₂. Nó có cho kết tủa trắng như aniline không?',
    todo: 'Nhỏ Br₂ vào ống aniline và ống phenol, so hiện tượng và tỉ lệ Br₂ phản ứng.',
    eq: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr · C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr', /* phương trình của ĐÚNG bước đang xem (LUAT_SOAN_DE S20; Lead thêm 04/12 sau K7) */
  },
  {
    short: 'Sát hạch',
    bench: 'br',
    link: 3,
    q: 'Mẫu nước X là một trong ba dung dịch đã thử. Chỉ dùng nước Br₂, kết luận được gì về X?',
    todo: 'Nhỏ Br₂ vào ống mẫu X, nhìn màu và kết tủa, rồi chọn kết luận. Sai thì Làm lại: mẫu X đổi.',
    eq: 'Mẫu X + Br₂ → ?', /* bước có chấm: không gợi kết quả vì X có thể là C₆H₆ (mục 6 đề 05/12) */
    cond: `ống mẫu X ${V_ONG} mL · nhỏ nước Br₂ từng đợt`,
  },
];

const manDo = (step, n, sub) => ({ steps: [step], n, sub, cot: ['cond', 'exp', 'ref', 'ratio'] });

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Kết tủa trắng với nước Br₂ nói lên điều gì',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Thử nước Br₂ với aniline, benzene và phenol',
      kind: 'rieng',
      scenes: [
        manDo(1, 'Aniline và benzene', 'So C₆H₅NH₂ với C₆H₆'),
        manDo(2, 'Aniline và phenol', 'So C₆H₅NH₂ với C₆H₅OH'),
      ],
      sum: 'Aniline và phenol đều làm mất màu nước Br₂ và cho kết tủa trắng, benzene thì không.',
    },
    {
      name: 'Giải thích',
      sub: 'Ảnh hưởng của nhóm gắn vào vòng benzene',
      scenes: [
        {
          n: 'Vì sao lấy đúng 3 Br₂',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao mỗi phân tử aniline lấy đúng 3 phân tử Br₂?',
            doc: [
              'Nhóm –NH₂ đẩy electron vào vòng benzene, làm ba vị trí 2, 4, 6 rất dễ bị thế. Mỗi vị trí nhận một nguyên tử Br, nên một phân tử aniline phản ứng với 3 phân tử Br₂.',
              'Benzene không có nhóm nào đẩy electron mạnh như vậy nên không phản ứng với nước Br₂ ở nhiệt độ thường. Nhóm –OH của phenol cũng làm vòng dễ thế, nên phenol cho kết tủa trắng giống aniline.',
            ],
            luu: 'Xem lại số giọt đã nhỏ ở tab Số liệu.',
          },
        },
      ],
      sum: 'Nhóm gắn vào vòng quyết định vòng có dễ bị thế hay không.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận định mẫu nước chưa biết',
      scenes: [
        manDo(3, 'Mẫu nước X', 'Nhỏ Br₂ và chọn kết luận'),
      ],
      sum: 'Một dấu hiệu chung cho nhiều chất thì chưa đủ để kết luận chất nào có trong mẫu.',
    },
  ],
  tongKet: 'Nhóm –NH₂ làm vòng benzene của aniline dễ thế ở ba vị trí, nên aniline phản ứng ngay với nước Br₂ cho kết tủa trắng. Phenol cũng vậy, nên kết tủa trắng chưa đủ để khẳng định mẫu có aniline.',
};

const RINSE = rinse(WASTE_ML);
const TUBE_TAG = [0, 1.72, 0];
const BR_STEPS = [1, 2, 3];
const at = (B, list) => (BR_STEPS.includes(B.opts.step) ? list.includes(B.opts.step) : list.includes(1));
const ongCuaBuoc = (B) => ONG_THEO_BUOC[BR_STEPS.includes(B.opts.step) ? B.opts.step : 1];

// Vẽ màu dung dịch và lớp kết tủa trắng của một ống theo kết quả mô hình nho()
export function veOng(B, id, tongGiot) {
  const V = B.vessel[id];
  if (!V) return;
  const g = Math.max(0, Math.round(tongGiot || 0));
  if (g === 0) {
    V.clear();
    return;
  }
  const kq = nho(id, g, B.data.mauX);
  V.look(kq.mau, kq.doDuc);
  V.ppt(kq.caoKetTua, MAU_KET_TUA);
}

// Đổi màu và kết tủa dần theo từng giọt trong lúc ống hút đang nhỏ vào từng ống của mảng into
function duringDrip(ids) {
  return (B, _o, k) => {
    if (!B.data.dangNho) B.data.dangNho = { idx: 0, lastK: -1, goc: { ...(B.data.drops || {}) } };
    const D = B.data.dangNho;
    if (k < D.lastK - 1e-6) D.idx = Math.min(ids.length - 1, D.idx + 1);
    D.lastK = k;
    const id = ids[D.idx];
    const them = Math.round(k * (B.level.giot || GIOT_MAC_DINH));
    veOng(B, id, (D.goc[id] || 0) + them);
  };
}

let SEQ = 0;

function apDungNho(B, ids) {
  const them = B.level.giot || GIOT_MAC_DINH;
  B.data.dangNho = null;
  B.data.drops = B.data.drops || {};
  ids.forEach((id) => {
    B.data.drops[id] = (B.data.drops[id] || 0) + them;
    veOng(B, id, B.data.drops[id]);
  });
  const tong = B.data.drops[ids[0]] || 0;
  B.data.tongGiot = tong;
  B.data.vuaNho = {
    seq: ++SEQ,
    step: B.opts.step,
    them,
    tongGiot: tong,
    rows: ids.map((id) => {
      const g = B.data.drops[id] || 0;
      const kq = nho(id, g, B.data.mauX);
      return {
        key: `${g}|${id}`,
        ongId: id,
        tongGiot: g,
        cond: TEN_ONG[id],
        exp: `${g} giọt`,
        ref: kq.hienTuong,
        ratio: kq.tiLeChu,
        het: kq.het,
        conBr2: kq.conBr2,
        phanUng: kq.phanUng,
        tongBr2: kq.tongBr2,
      };
    }),
  };
}

function viecNho(id, ids, label = 'Nhỏ Br₂ vào các ống', until = undefined) {
  return {
    id,
    role: 'start',
    off: true,
    repeat: true,
    until,
    label,
    verb: 'drip',
    item: 'br2',
    into: ids,
    count: (B) => B.level.giot || GIOT_MAC_DINH,
    drop: MAU_BR2,
    during: duringDrip(ids),
    guard(B) {
      const g = (B.data.drops && B.data.drops[ids[0]]) || 0;
      if (g + (B.level.giot || GIOT_MAC_DINH) > GIOT_TOI_DA) {
        return 'Ống đã nhận nhiều nước Br₂. Chạm vòi nước để rửa dụng cụ nếu muốn thử lại từ đầu.';
      }
      return null;
    },
    apply: (B) => apDungNho(B, ids),
  };
}

export const SAFETY = 'C₆H₅NH₂, C₆H₅OH, C₆H₆ độc và nước Br₂ gây bỏng: ngoài thật chỉ làm trong tủ hút, đeo găng và kính.';

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-3.4, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [3.6, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-20.0, -16.8], ry: 0.5 },
      { kind: 'trolley', at: [17.6, -16.4], ry: -0.2 },
    ],
    overview: { target: [0, 2.2, -1.2], w: 22.0, h: 16.0, el: 22, az: 0, fov: 40, maxDist: 70, cy: 0.5 },
  },
  benches: [
    {
      id: 'br',
      name: 'Bàn · Nước Br₂ với hợp chất thơm',
      short: 'Nước Br₂',
      color: '#087b91',
      at: [0, -1.5],
      prefill: true,
      ref: { giot: GIOT_MAC_DINH, ketluan: null },
      closeup: true,
      closeupHold: CLOSEUP_HOLD,
      eq: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr',
      cond: `mỗi ống ${V_ONG} mL dung dịch ${fmt(C_CHAT, 2)} M · cùng số giọt Br₂ ${fmt(C_BR2, 2)} M · chỉ khác chất trong ống`,
      text: `Các ống trên giá có sẵn ${V_ONG} mL dung dịch ${fmt(C_CHAT, 2)} M. Chọn số giọt nước Br₂ ${fmt(C_BR2, 2)} M rồi nhỏ cộng dồn vào các ống của bước để so mất màu và kết tủa trắng.`,
      note: SAFETY,
      view: { target: [0.1, 1.05, 0.25], w: 7.8, h: 3.2, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tA', kind: 'tube', at: hole(0, 1), ringY: 0.03, tag: chipOng('tA', 0), tagAt: TUBE_TAG, role: `ống chứa ${V_ONG} mL dung dịch C₆H₅NH₂ ${fmt(C_CHAT, 2)} M`, lop: 'giua', tram: 'ong', show: (B) => at(B, [1, 2]) },
        { id: 'tBz', kind: 'tube', at: hole(0, 3), ringY: 0.03, tag: chipOng('tBz', 0), tagAt: TUBE_TAG, role: `ống đối chứng chứa ${V_ONG} mL C₆H₆ ${fmt(C_CHAT, 2)} M`, lop: 'giua', tram: 'ong', show: (B) => at(B, [1]) },
        { id: 'tPh', kind: 'tube', at: hole(0, 3), ringY: 0.03, tag: chipOng('tPh', 0), tagAt: TUBE_TAG, role: `ống chứa ${V_ONG} mL dung dịch C₆H₅OH ${fmt(C_CHAT, 2)} M`, lop: 'giua', tram: 'ong', show: (B) => at(B, [2]) },
        { id: 'tX', kind: 'tube', at: hole(0, 2), ringY: 0.03, tag: chipOng('tX', 0), tagAt: TUBE_TAG, role: `ống chứa ${V_ONG} mL mẫu nước X chưa biết chất`, lop: 'giua', tram: 'ong', show: (B) => at(B, [3]) },
        { id: 'br2', kind: 'dropper', at: [-2.4, -0.85], opts: { title: 'Br₂', name: 'Nước bromine', pip: true }, tag: `Nước Br₂ ${fmt(C_BR2, 2)} M`, role: 'lọ nước Br₂ có ống hút; chạm để nhỏ cùng số giọt vào các ống của bước', lop: 'sau', tram: 'thu' },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const seed = B.opts && Number.isInteger(B.opts.seed) ? B.opts.seed : 0;
        B.data.seed = seed;
        B.data.mauX = xao(seed);
        B.data.drops = { tA: 0, tBz: 0, tPh: 0, tX: 0 };
        B.data.tongGiot = 0;
        B.data.dangNho = null;
        B.data.vuaNho = null;
        B.data.ketLuanOk = false;
        B.data.khoaLuot = false;
        B.data.initSeq = ++SEQ;
        ['tA', 'tBz', 'tPh', 'tX'].forEach((id) => B.tag(id, chipOng(id, 0, B.data.mauX)));
      },
      steps: [
        {
          id: 'giot',
          role: 'choose',
          var: 'giot',
          repeat: true,
          until: 'ketluan',
          verb: 'none',
          label: 'Số giọt Br₂ mỗi lần nhỏ',
          options: GIOT_CHON.map((g) => ({ v: g, label: `${g} giọt`, off: (B) => !!B.data.khoaLuot })),
        },
        viecNho('drip2', ONG_THEO_BUOC[1]),
        viecNho('drip3', ONG_THEO_BUOC[2]),
        viecNho('drip4', ONG_THEO_BUOC[3], 'Nhỏ Br₂ vào ống mẫu X', 'ketluan'),
        {
          id: 'ketluan',
          role: 'choose',
          var: 'ketluan',
          off: true,
          needs: ['drip4'],
          verb: 'none',
          label: 'Kết luận về mẫu X',
          options: KET_LUAN.map((x) => ({ v: x.v, label: x.label, off: (B) => !!B.data.khoaLuot })),
          guard(B) {
            if (!(B.data.drops && B.data.drops.tX > 0)) {
              return 'Nhỏ nước Br₂ vào ống mẫu X trước khi chọn kết luận.';
            }
            return null;
          },
          apply(B, o) {
            const dung = chamKetLuan(o.v, B.data.mauX);
            B.data.ketLuanOk = dung;
            B.data.khoaLuot = !dung;
            B.data.ketLuanSeq = ++SEQ;
            if (!dung) {
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            } else {
              B.say(B.data.mauX === 'benzene'
                ? 'ĐẠT: ống mẫu X giữ màu cam của Br₂ và không kết tủa nên không có C₆H₅NH₂, C₆H₅OH.'
                : 'ĐẠT: kết tủa trắng với nước Br₂ có thể do C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ để khẳng định chất nào.');
            }
          },
        },
      ],
      rinse: RINSE,
      cols: ['Ống', 'Tổng giọt', 'Hiện tượng', 'Br₂ phản ứng : chất'],
      chem: {
        speed: 1,
        marks(B) {
          const V = B.data.vuaNho;
          if (!V) return [];
          return V.rows.map((r, idx) => ({
            tag: r.ongId,
            ring: r.ongId,
            at: MARK_DAU + idx * MARK_BUOC,
            say: idx === V.rows.length - 1
              ? (V.rows.length === 1
                ? `Tổng ${V.tongGiot} giọt: ${V.rows[0].cond} ${V.rows[0].ref}.`
                : `Tổng ${V.tongGiot} giọt mỗi ống: ` + V.rows.map((x) => `${x.cond} ${x.ref}`).join(' · ') + '.')
              : null,
          }));
        },
        show(B) {
          const drops = B.data.drops || {};
          ongCuaBuoc(B).forEach((id) => {
            B.tag(id, chipOng(id, drops[id] || 0, B.data.mauX));
          });
        },
        frame(B, t) {
          this.show(B);
          if (t >= THOI_GIAN_CHAY) return { done: true, end: true }; /* kết thúc đợt nhỏ, mở lại nút để nhỏ cộng dồn tiếp hoặc chọn kết luận */
          return { done: false };
        },
        read(B) {
          const ids = ongCuaBuoc(B);
          const idChinh = ids[0];
          const g = (B.data.drops && B.data.drops[idChinh]) || 0;
          const kq = nho(idChinh, g, B.data.mauX);
          return {
            label: ids.length === 1 ? 'Đồng hồ đếm giọt Br₂ vào ống mẫu X' : 'Đồng hồ đếm giọt Br₂ mỗi ống',
            big: String(g),
            unit: 'giọt',
            cells: [
              ['Br₂ đã nhỏ (mmol)', fmtMmol(kq.tongBr2)],
              ['Br₂ đã phản ứng (mmol)', fmtMmol(kq.phanUng)],
              ['Tỉ lệ Br₂ : chất', kq.het ? String(TI_LE) : '–'],
            ],
          };
        },
      },
    },
  ],
};
