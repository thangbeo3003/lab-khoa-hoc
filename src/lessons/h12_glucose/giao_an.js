/* GIÁO ÁN bài CHEM12-12 · Glucose: Cu(OH)₂ và thuốc thử Tollens (Hoá 12 · Chương 2 · Bài 4).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và kết quả phản ứng lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, LUONG, THOI_GIAN, MAU, DUONG, DS_DUONG, DS_SAT_HACH,
  nhanDuong, theTichCuOH2, theTichTollens, thuCuOH2, thuTollens, seedPhien, xao, kiemNhan,
} from './model.js';

export {
  DROP_ML, LUONG, THOI_GIAN, MAU, DUONG, DS_DUONG, DS_SAT_HACH,
  nhanDuong, thuCuOH2, thuTollens, seedPhien, xao, kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const sm = (p) => p * p * (3 - 2 * p);
const mixHex = (a, b, k) => {
  const p = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const q = clamp(k);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * q).toString(16).padStart(2, '0')).join('');
};

export const meta = {
  id: 'h12_glucose',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-12',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Carbohydrate',
    lesson: 4,
    lessonTitle: 'Giới thiệu về carbohydrate. Glucose và fructose',
    pages: '22',
  },
  title: 'Glucose: hai phép thử, ba loại đường',
  equation: 'RCHO + 2[Ag(NH₃)₂]⁺ → 2Ag↓',
  mainQuestion: 'Glucose, fructose và saccharose đều ngọt và tan trong nước. Phép thử nào cho thấy chúng giống nhau, phép thử nào phân biệt được chúng?',
  chain: [
    ['Cu(OH)₂', 'nhiều nhóm –OH: ba đường giống nhau'],
    ['Tollens', 'nhóm –CHO: tách được saccharose'],
    ['Vì sao', 'fructose cũng tráng bạc'],
    ['Sát hạch', 'một phép thử, hai lọ'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 4 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Lượng hoá chất và nhiệt độ do bài tự đặt; màu và lớp bạc trên màn hình là minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Ruột phích sáng như gương nhờ một lớp bạc rất mỏng. Lấy đường kính thay glucose để tráng được không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
  },
  {
    short: 'Cu(OH)₂',
    bench: 'cuoh',
    link: 0,
    q: 'Cùng là đường, ba loại có làm Cu(OH)₂ tan giống nhau không?',
    todo: 'Nhỏ NaOH vào 3 ống CuSO₄, thêm mỗi ống một loại đường rồi lắc. Muốn xem thêm: đun một ống trên đèn cồn.',
    goal: 'Tạo Cu(OH)₂ trong 3 ống, rồi thử đủ cả 3 loại đường.',
  },
  {
    short: 'Tollens',
    bench: 'tollens',
    link: 1,
    q: 'Đường nào biến Ag⁺ trong thuốc thử Tollens thành lớp bạc?',
    todo: 'Cho Tollens vào 3 ống bằng ống hút, thêm đường, ngâm vào cốc nước nóng rồi nhìn thành ống.',
    goal: 'Thử đủ 3 loại đường với thuốc thử Tollens trong cốc nước nóng.',
  },
  {
    short: 'Sát hạch',
    bench: 'tollens',
    link: 3,
    q: 'Hai lọ X, Y: một lọ glucose, một lọ saccharose. Chỉ dùng một phép thử, lọ nào là lọ nào?',
    todo: 'Cho Tollens vào ống X, Y bằng ống hút, thêm đường của lọ cùng tên, ngâm nước nóng, rồi gán nhãn.',
    goal: 'Thử ống X, Y bằng Tollens, ngâm nóng rồi gán đúng nhãn hai lọ.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Ba loại đường trước hai phép thử',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai tính chất thử độc lập trên hai bàn',
      kind: 'rieng',
      scenes: [
        { n: 'Tính chất polyalcohol', sub: 'Ba đường với Cu(OH)₂ ở nhiệt độ thường', kq: '3 ống xanh lam', steps: [1], cot: ['ong', 'duong', 'hienTuong', 'khiDun'] },
        { n: 'Tính chất aldehyde', sub: 'Ba đường với thuốc thử Tollens, ngâm nóng', kq: '2 ống có bạc', steps: [2], cot: ['ong', 'duong', 'hienTuong'] },
      ],
      sum: 'Cu(OH)₂ cho thấy ba đường giống nhau; Tollens tách được saccharose ra khỏi glucose và fructose.',
    },
    {
      name: 'Giải thích',
      sub: 'Liên hệ nhóm chức với hiện tượng đã thấy',
      scenes: [
        {
          n: 'Vì sao fructose cũng tráng bạc',
          id: 'vi-sao',
          giai: {
            buoc: 2,
            q: 'Fructose không có nhóm –CHO, sao vẫn tráng bạc?',
            doc: [
              'Cả ba đường có nhiều nhóm –OH cạnh nhau nên đều hoà tan Cu(OH)₂ thành dung dịch xanh lam. Phép thử này không tách được chúng.',
              'Trong dung dịch kiềm của thuốc thử Tollens, fructose chuyển dần thành glucose, nên cũng cho bạc. Saccharose không có nhóm –CHO tự do và không chuyển như vậy, nên không cho bạc.',
            ],
            luu: 'Xem lại các ống đã thử ở tab Số liệu.',
          },
        },
      ],
      sum: 'Phép thử chỉ phân biệt được khi các chất khác nhau ở đúng nhóm mà thuốc thử nhận ra.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận ra đường mất nhãn bằng một phép thử',
      scenes: [
        { n: 'Sát hạch: hai lọ đường mất nhãn', sub: 'Phân biệt glucose và saccharose', kq: 'đúng X, Y', steps: [3], cot: ['ong', 'duong', 'hienTuong'] },
      ],
      sum: 'Chọn phép thử theo điểm khác nhau giữa các mẫu.',
    },
  ],
  tongKet: 'Glucose có nhiều nhóm –OH (hoà tan Cu(OH)₂) và nhóm –CHO (tráng bạc). Saccharose chỉ có tính chất thứ nhất, nên thuốc thử Tollens phân biệt được nó với glucose.',
};

/* Cụm rửa cố định từ khuôn bàn chuẩn */
const RINSE = rinse(LUONG.cocThaiMl);

const ONG_3 = [
  ['tG', 'Ống 1', 'gG', 'glucose', 'Glucose'],
  ['tF', 'Ống 2', 'gF', 'fructose', 'Fructose'],
  ['tS', 'Ống 3', 'gS', 'saccharose', 'Saccharose'],
];

let SEQ = 0;
const nextSeq = () => ++SEQ;

/* Ống đã nhỏ đường ở bàn cuoh nhưng chưa lắc tan kết tủa Cu(OH)₂ */
const ongCanLac = (B) => ONG_3.map(([tid]) => tid).filter((tid) => B.data.added[tid] && !B.data.tubes[tid]);

/* Ống vừa thêm đường và đã lắc tan thành dung dịch xanh lam (ưu tiên ống vừa thao tác) */
const ongCanDun = (B) => {
  const lt = B.data.lastTube;
  if (lt && B.data.tubes[lt] && !B.data.tubes[lt].dun) return lt;
  const f = ONG_3.find(([tid]) => B.data.tubes[tid] && !B.data.tubes[tid].dun);
  return f ? f[0] : null;
};

/* Ba lọ đường mẫu dùng ở bàn cuoh và bước 3 bàn tollens */
const loDuongMau = (extra = {}) => ONG_3.map(([, , gid, key, title], i) => ({
  id: gid,
  kind: 'dropper',
  at: [-3.2 + i * 0.8, -0.85],
  opts: { title, pip: true, clear: true },
  tag: `${DUONG[key].f} ${key}`,
  lop: 'sau',
  tram: 'mau',
  ...extra,
}));

export const VIEC_TOLLENS = {
  buoc3: ['tol3', 'tG_3', 'tF_3', 'tS_3', 'ngam3'],
  buoc4: ['tol4', 'dX4', 'dY4', 'ngam4', 'nX', 'nY'],
};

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
    /* ---------- Bàn 1 · Cu(OH)₂: tính chất polyalcohol (và đun nóng tuỳ chọn) ---------- */
    {
      id: 'cuoh',
      name: 'Bàn 1 · Cu(OH)₂',
      short: 'Cu(OH)₂',
      color: '#087b91',
      at: [-9.0, -5.9],
      ref: { dun: 0 },
      closeup: true,
      closeupHold: 1.6,
      eq: 'Cu(OH)₂ + đường → dung dịch xanh lam',
      cond: `mỗi ống ${LUONG.cuso4Ml} mL CuSO₄ · ${LUONG.naohGiot} giọt NaOH · ${LUONG.duongGiot} giọt đường · chỉ khác loại đường`,
      text: `Ba ống nghiệm có sẵn ${LUONG.cuso4Ml} mL CuSO₄ ${ String(LUONG.cuso4M).replace('.', ',') } M. Nhỏ NaOH tạo kết tủa Cu(OH)₂, thêm từng loại đường rồi lắc để xem kết tủa có tan không.`,
      note: 'NaOH ăn da: đeo găng, kính. Muối đồng đổ vào cốc thải.',
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        ...ONG_3.map(([tid, ten], i) => ({
          id: tid, kind: 'tube', at: hole(0, i * 2), tag: `${ten} · CuSO₄`, lop: 'giua', tram: 'ong',
        })),
        ...loDuongMau(),
        {
          id: 'naoh', kind: 'dropper', at: [1.5, -0.85],
          opts: { title: 'NaOH', name: 'Sodium hydroxide', pip: true, clear: true },
          tag: `NaOH ${LUONG.naohM} M`, lop: 'sau', tram: 'thu',
        },
        {
          id: 'lamp', kind: 'lamp', at: [-0.8, 1.2],
          tag: 'Đèn cồn', lop: 'truoc', show: (B) => !B.off.has('dun'),
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { naohFill: {}, naohDone: {}, added: {}, lastTube: null, tubes: {}, events: [], anim: null };
        ONG_3.forEach(([tid]) => {
          const v = B.vessel[tid];
          v.mL(theTichCuOH2(true, false));
          const f1 = v.fill;
          v.mL(LUONG.cuso4Ml);
          const f0 = v.fill;
          B.data.naohFill[tid] = [f0, Math.max(1e-6, f1 - f0)];
          v.tint(MAU.cuoh2, 0.35, { opacity: 0.5, rough: 0.05 });
          v.ppt?.(0);
        });
      },
      steps: [
        {
          id: 'naoh',
          role: 'prepare',
          verb: 'drip',
          item: 'naoh',
          into: ['tG', 'tF', 'tS'],
          n: LUONG.naohGiot,
          drop: MAU.giotTrong,
          label: 'Nhỏ NaOH vào 3 ống CuSO₄ (tạo Cu(OH)₂)',
          during(B) {
            ONG_3.forEach(([tid, ten]) => {
              const v = B.vessel[tid];
              const [f0, df] = B.data.naohFill[tid];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.001) {
                v.look(mixHex(MAU.cuso4Nhat, MAU.cuoh2, p), 0.48 + 0.38 * p);
                v.ppt?.(0.55 * p, MAU.cuoh2);
                if (p >= 0.99) {
                  B.data.naohDone[tid] = true;
                  B.tag(tid, `${ten} · Cu(OH)₂↓`);
                }
              }
            });
          },
          apply(B) {
            ONG_3.forEach(([tid]) => {
              const v = B.vessel[tid];
              v.mL(theTichCuOH2(true, false));
              v.look(MAU.cuoh2, 0.86);
              v.ppt?.(0.55, MAU.cuoh2);
              B.data.naohDone[tid] = true;
            });
            B.say('CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄ · Kết tủa xanh lam dạng keo xuất hiện ở cả 3 ống.');
          },
        },
        ...ONG_3.map(([tid, ten, gid, duong], idx) => ({
          id: 'd_' + tid,
          role: 'prepare',
          optional: true,
          needs: ['naoh'],
          due: (B) => !!B.st.naoh && !B.st['d_' + tid],
          verb: 'drip',
          item: gid,
          into: [tid],
          n: LUONG.duongGiot,
          drop: MAU.giotTrong,
          label: `Thêm ${DUONG[duong].f} (${duong}) vào ${ten.toLowerCase()}`,
          apply(B) {
            B.vessel[tid].mL(theTichCuOH2(true, true));
            B.data.added[tid] = { ten, duong, idx };
            B.data.lastTube = tid;
            B.undo('lac');
            B.undo('dun');
            B.tag(tid, `${ten} · + ${duong}`);
          },
        })),
        {
          id: 'lac',
          role: 'start',
          optional: true,
          repeat: true,
          needs: ['naoh'],
          due: (B) => ongCanLac(B).length > 0,
          verb: 'shake',
          vessels: (B) => ongCanLac(B),
          dur: THOI_GIAN.lac,
          label: 'Lắc các ống cho kết tủa tan',
          guard(B) {
            return ongCanLac(B).length ? null : 'Thêm đường vào ít nhất một ống trước khi lắc.';
          },
          during(B, _o, k) {
            const kk = sm(clamp(k));
            ongCanLac(B).forEach((tid) => {
              const v = B.vessel[tid];
              const info = B.data.added[tid];
              v.look(mixHex(MAU.cuoh2, MAU.phuc, kk), 0.86 - 0.18 * kk);
              v.ppt?.(0.55 * (1 - kk), MAU.cuoh2);
              if (info) B.tag(tid, `${info.ten} · đang lắc`);
            });
          },
          apply(B) {
            const ids = ongCanLac(B);
            B.data.anim = { kind: 'tan', ids, dur: THOI_GIAN.chotTan };
          },
        },
        {
          id: 'dun',
          role: 'start',
          var: 'dun',
          optional: true,
          repeat: true,
          needs: ['lac'],
          verb: 'heat',
          item: 'lamp',
          label: 'Đun nóng ống trên đèn cồn',
          guard(B) {
            if (!Object.keys(B.data.tubes || {}).length) return 'Thêm đường rồi lắc tạo dung dịch xanh lam trước khi đun trên đèn cồn.';
            if (!ongCanDun(B)) return 'Các ống đã thử đều đã đun rồi. Rửa dụng cụ nếu muốn làm lại.';
            return null;
          },
          apply(B) {
            const tid = ongCanDun(B);
            const info = B.data.tubes[tid] || B.data.added[tid];
            B.data.anim = { kind: 'dun', tube: tid, ten: info.ten, duong: info.duong, dur: THOI_GIAN.dun };
          },
        },
      ],
      rinse: RINSE,
      cols: ['Ống', 'Đường', 'Hiện tượng', 'Khi đun'],
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A) return [];
          if (A.kind === 'tan') {
            if (!A.ids || !A.ids.length) return [];
            const at = Math.max(0.05, A.dur - 0.05);
            if (A.ids.length === 1) {
              const tid = A.ids[0], info = B.data.added[tid];
              return [{ tag: tid, ring: tid, at, say: `${info.ten} (${nhanDuong(info.duong)}): kết tủa Cu(OH)₂ tan hết, tạo dung dịch xanh lam.` }];
            }
            const dsTen = A.ids.map((tid) => `${B.data.added[tid].ten.toLowerCase()} (${B.data.added[tid].duong})`);
            const say = `Lắc xong: kết tủa Cu(OH)₂ ở ${dsTen.join(', ')} đều tan hết, tạo dung dịch xanh lam.`;
            return A.ids.map((tid, i) => ({ tag: tid, ring: tid, at, say: i === 0 ? say : '' }));
          }
          const kq = thuCuOH2(A.duong, true);
          const say = kq.cu2o
            ? `${A.ten} (${nhanDuong(A.duong)}): khi đun xuất hiện kết tủa đỏ gạch Cu₂O.`
            : `${A.ten} (${nhanDuong(A.duong)}): khi đun dung dịch vẫn xanh lam, không có kết tủa đỏ gạch.`;
          return [{ tag: A.tube, ring: A.tube, at: Math.max(0.1, A.dur - 0.08), say }];
        },
        frame(B, t) {
          const A = B.data.anim;
          if (!A) return { done: true, end: true };
          if (A.kind === 'tan') {
            A.ids.forEach((tid) => {
              const v = B.vessel[tid];
              v.look(MAU.phuc, 0.68);
              v.ppt?.(0);
            });
            if (t >= A.dur) {
              A.ids.forEach((tid) => {
                const info = B.data.added[tid];
                const kq = thuCuOH2(info.duong, false);
                B.data.tubes[tid] = { ten: info.ten, duong: info.duong, dun: false, kq };
                B.data.events.push({
                  n: nextSeq(),
                  key: tid,
                  duongKey: info.duong,
                  dun: false,
                  ong: info.ten,
                  duong: nhanDuong(info.duong),
                  hienTuong: kq.hienTuong,
                  khiDun: kq.khiDun,
                });
              });
              B.data.anim = null;
              this.show(B);
              return { done: true, end: true };
            }
            this.show(B);
            return { done: false };
          }
          const v = B.vessel[A.tube];
          const k = sm(clamp(t / A.dur));
          const kq = thuCuOH2(A.duong, true);
          if (kq.cu2o) {
            v.look(mixHex(MAU.phuc, MAU.cu2o, k), 0.68 + 0.22 * k);
            v.ppt?.(0.62 * k, MAU.cu2o);
          } else {
            v.look(MAU.phuc, 0.68);
            v.ppt?.(0);
          }
          if (t >= A.dur) {
            B.data.tubes[A.tube] = { ten: A.ten, duong: A.duong, dun: true, kq };
            B.data.events.push({
              n: nextSeq(),
              key: A.tube,
              duongKey: A.duong,
              dun: true,
              ong: A.ten,
              duong: nhanDuong(A.duong),
              hienTuong: kq.hienTuong,
              khiDun: kq.khiDun,
            });
            B.data.anim = null;
            this.show(B);
            return { done: true, end: true };
          }
          this.show(B);
          return { done: false };
        },
        show(B) {
          const A = B.data.anim;
          ONG_3.forEach(([tid, ten]) => {
            const cur = B.data.tubes[tid];
            const add = B.data.added && B.data.added[tid];
            const v = B.vessel[tid];
            if (A && A.kind === 'tan' && A.ids.includes(tid)) {
              B.tag(tid, `${ten} · đang hoà tan`);
            } else if (A && A.kind === 'dun' && A.tube === tid) {
              B.tag(tid, `${ten} · đang đun`);
            } else if (cur) {
              v.look(cur.kq.mau, cur.kq.cu2o ? 0.9 : 0.68);
              v.ppt?.(cur.kq.cu2o ? 0.62 : 0, cur.kq.mau);
              B.tag(tid, `${ten} · ${cur.kq.chip}`);
            } else if (add) {
              v.look(MAU.cuoh2, 0.86);
              v.ppt?.(0.55, MAU.cuoh2);
              B.tag(tid, `${ten} · + ${add.duong}`);
            } else if (B.st.naoh || (B.data && B.data.naohDone && B.data.naohDone[tid])) {
              v.look(MAU.cuoh2, 0.86);
              v.ppt?.(0.55, MAU.cuoh2);
              B.tag(tid, `${ten} · Cu(OH)₂↓`);
            } else {
              v.tint(MAU.cuoh2, 0.35, { opacity: 0.5, rough: 0.05 });
              v.ppt?.(0);
              B.tag(tid, `${ten} · CuSO₄`);
            }
          });
        },
        read(B) {
          const ds = Object.values(B.data.tubes || {});
          const daTan = ds.filter((x) => x.kq.tan).length;
          const daDun = ds.filter((x) => x.dun).length;
          return {
            label: 'Ống hoà tan Cu(OH)₂ thành dung dịch xanh lam',
            big: `${daTan}/3`,
            unit: 'ống',
            cells: [
              ['Cu(OH)₂', B.st.naoh ? 'đã tạo ở 3 ống' : 'chưa nhỏ NaOH'],
              ['Đã thử đường', `${ds.length}/3 ống`],
              ['Đã đun nóng', daDun ? `${daDun} ống` : 'chưa đun'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Thuốc thử Tollens (bước 3 khảo sát 3 đường; bước 4 Sát hạch 2 lọ X, Y) ---------- */
    {
      id: 'tollens',
      name: 'Bàn 2 · Thuốc thử Tollens',
      short: 'Tollens',
      color: '#475569',
      at: [9.0, -5.9],
      closeup: true,
      closeupHold: 1.6,
      eq: 'RCHO + 2[Ag(NH₃)₂]⁺ → 2Ag↓ + …',
      cond: (B) => (B.opts.exam
        ? `mỗi ống ${LUONG.tollensMl} mL Tollens · ${LUONG.duongGiot} giọt mẫu X, Y · ngâm ${LUONG.nhietCoc} °C · gán nhãn`
        : `mỗi ống ${LUONG.tollensMl} mL Tollens · ${LUONG.duongGiot} giọt đường · ngâm ${LUONG.nhietCoc} °C · chỉ khác loại đường`),
      text: `Cho thuốc thử Tollens vào các ống sạch bằng ống hút, thêm từng mẫu đường rồi ngâm trong cốc nước nóng ${LUONG.nhietCoc} °C để xem thành ống nào phủ lớp bạc sáng.`,
      note: 'Thuốc thử Tollens chỉ pha ngay khi dùng, không để lâu. AgNO₃ làm đen da.',
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        ...ONG_3.map(([tid, ten], i) => ({
          id: tid, kind: 'tube', at: hole(0, i * 2), tag: `${ten} · rỗng`, lop: 'giua', tram: 'ong',
          show: (B) => !B.opts.exam,
        })),
        { id: 'tX', kind: 'tube', at: hole(0, 1), tag: 'Ống X · rỗng', lop: 'giua', tram: 'ong', show: (B) => !!B.opts.exam },
        { id: 'tY', kind: 'tube', at: hole(0, 3), tag: 'Ống Y · rỗng', lop: 'giua', tram: 'ong', show: (B) => !!B.opts.exam },
        ...loDuongMau({ show: (B) => !B.opts.exam }),
        { id: 'gX', kind: 'dropper', at: [-2.8, -0.85], opts: { title: 'X', pip: true, clear: true }, tag: 'Đường X', lop: 'sau', tram: 'mau', show: (B) => !!B.opts.exam },
        { id: 'gY', kind: 'dropper', at: [-2.0, -0.85], opts: { title: 'Y', pip: true, clear: true }, tag: 'Đường Y', lop: 'sau', tram: 'mau', show: (B) => !!B.opts.exam },
        {
          id: 'tol', kind: 'dropper', at: [1.5, -0.85],
          opts: { title: 'Tollens', sub: '[Ag(NH₃)₂]⁺', amber: true, pip: true },
          tag: 'Tollens · pha ngay', lop: 'sau', tram: 'thu',
        },
        {
          id: 'bath', kind: 'beaker', at: [-0.8, 1.2],
          opts: { khoi: true, fill: LUONG.mucNuocCoc },
          tag: `Cốc nước nóng ${LUONG.nhietCoc} °C`, lop: 'truoc',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { added: {}, doneTubes: {}, events: [], anim: null, gan: {}, examOk: false, examSai: false, seed: B.opts.seed ?? seedPhien() };
      },
      steps: [
        /* --- Các việc của bước 3 --- */
        {
          id: 'tol3',
          role: 'prepare',
          verb: 'drip',
          item: 'tol',
          into: ['tG', 'tF', 'tS'],
          ml: LUONG.tollensMl,
          drawMl: LUONG.tollensHutMl,
          drop: MAU.giotTrong,
          label: `Cho ${LUONG.tollensMl} mL thuốc thử Tollens vào mỗi ống`,
          apply(B) {
            ONG_3.forEach(([tid]) => {
              B.vessel[tid].mL(theTichTollens(true, false));
              B.vessel[tid].tint(0xffffff, 0);
            });
          },
        },
        ...ONG_3.map(([tid, ten, gid, duong]) => ({
          id: `${tid}_3`,
          role: 'start',
          optional: true,
          needs: ['tol3'],
          due: (B) => !!B.st.tol3 && !B.st[`${tid}_3`],
          verb: 'drip',
          item: gid,
          into: [tid],
          n: LUONG.duongGiot,
          drop: MAU.giotTrong,
          label: `Thêm ${DUONG[duong].f} (${duong}) vào ${ten.toLowerCase()}`,
          apply(B) {
            B.vessel[tid].mL(theTichTollens(true, true));
            B.data.added[tid] = { ten, duong };
            B.data.anim = null;
          },
        })),
        {
          id: 'ngam3',
          role: 'start',
          verb: 'dip', /* Lead 04/12: ống được nhấc vào cốc nước nóng thật (bộ máy thêm verb dip, LOGIC_FINAL 5.21) */
          vessels: (B) => ONG_3.map(([tid]) => tid).filter((tid) => B.data.added[tid]),
          item: 'bath',
          needs: ['tol3'],
          due: (B) => !!B.st.tol3 && ONG_3.every(([tid]) => B.st[`${tid}_3`]) && !B.st.ngam3,
          label: `Ngâm các ống vào cốc nước nóng ${LUONG.nhietCoc} °C`,
          guard(B) {
            return Object.keys(B.data.added).length ? null : 'Thêm đường vào ít nhất một ống trước khi ngâm nước nóng.';
          },
          apply(B) {
            const ids = ONG_3.map(([tid]) => tid).filter((tid) => B.data.added[tid]);
            B.data.anim = { kind: 'bac3', ids, dur: THOI_GIAN.trangBac };
          },
        },

        /* --- Các việc của bước 4 (Sát hạch) --- */
        {
          id: 'tol4',
          role: 'prepare',
          off: true,
          verb: 'drip',
          item: 'tol',
          into: ['tX', 'tY'],
          ml: LUONG.tollensMl,
          drawMl: LUONG.tollensHutMl,
          drop: MAU.giotTrong,
          label: `Cho ${LUONG.tollensMl} mL thuốc thử Tollens vào mỗi ống`,
          apply(B) {
            ['tX', 'tY'].forEach((tid) => {
              B.vessel[tid].mL(theTichTollens(true, false));
              B.vessel[tid].tint(0xffffff, 0);
            });
          },
        },
        ...[['tX', 'gX', 'X'], ['tY', 'gY', 'Y']].map(([tid, gid, ky]) => ({
          id: `d${ky}4`,
          role: 'start',
          off: true,
          optional: true,
          needs: ['tol4'],
          due: (B) => !!B.st.tol4 && !B.st[`d${ky}4`],
          verb: 'drip',
          item: gid,
          into: [tid],
          n: LUONG.duongGiot,
          drop: MAU.giotTrong,
          label: `Thêm đường ${ky} vào ống ${ky}`,
          apply(B) {
            const dapAn = xao(B.opts.seed ?? B.data.seed);
            B.vessel[tid].mL(theTichTollens(true, true));
            B.data.added[tid] = { ten: 'Ống ' + ky, ky, duong: dapAn[ky] };
            B.data.anim = null;
          },
        })),
        {
          id: 'ngam4',
          role: 'start',
          off: true,
          verb: 'dip',
          vessels: ['tX', 'tY'],
          item: 'bath',
          needs: ['tol4'],
          due: (B) => !!B.st.tol4 && !!B.st.dX4 && !!B.st.dY4 && !B.st.ngam4,
          label: `Ngâm ống X, Y vào cốc nước nóng ${LUONG.nhietCoc} °C`,
          guard(B) {
            return B.st.dX4 && B.st.dY4 ? null : 'Thêm đủ đường X vào ống X và đường Y vào ống Y trước khi ngâm nước nóng.';
          },
          apply(B) {
            B.data.anim = { kind: 'bac4', ids: ['tX', 'tY'], dur: THOI_GIAN.trangBac };
          },
        },
        ...['X', 'Y'].map((ky) => ({
          id: 'n' + ky,
          role: 'choose',
          group: 'nhan',
          off: true,
          free: true,
          var: 'n' + ky,
          repeat: true,
          needs: ['ngam4'],
          until: 'daCham',
          due: (B) => !!B.st.ngam4 && !!(B.run && B.run.done) && !B.st['n' + ky] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn cho lọ ${ky}`,
          options: DS_SAT_HACH.map((v) => ({ v, label: v, off: (B) => !!(B.run && !B.run.done) })),
          guard(B) {
            if (B.run && !B.run.done) return 'Đang ngâm ống trong cốc nước nóng, chờ phản ứng xong rồi gán nhãn.';
            return null;
          },
          apply(B) {
            B.data.gan = {
              X: B.st.nX ? B.level.nX : null,
              Y: B.st.nY ? B.level.nY : null,
            };
            if (!B.st.nX || !B.st.nY) return;
            B.st.daCham = true;
            const seed = B.opts.seed ?? B.data.seed;
            const dapAn = xao(seed);
            const soDung = kiemNhan(B.data.gan, seed);
            if (soDung === 2) {
              B.data.examOk = true;
              B.data.examSai = false;
              ['X', 'Y'].forEach((m) => {
                const tid = 't' + m;
                const kq = thuTollens(dapAn[m]);
                B.data.events.push({
                  n: nextSeq(),
                  key: tid,
                  exam: true,
                  ong: 'Ống ' + m,
                  duong: `Lọ ${m} → ${nhanDuong(dapAn[m])}`,
                  hienTuong: kq.hienTuong,
                });
              });
              B.say(`Chính xác! Lọ cho lớp bạc sáng là ${nhanDuong('glucose')}, lọ không cho bạc là ${nhanDuong('saccharose')}.`);
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: ['Ống', 'Đường', 'Hiện tượng'],
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A || !A.ids.length) return [];
          const bacIds = A.ids.filter((tid) => thuTollens(B.data.added[tid].duong).bac);
          const tagId = bacIds[0] || A.ids[0];
          let say;
          if (A.kind === 'bac3') {
            const coBac = [], khongBac = [];
            ONG_3.filter(([tid]) => A.ids.includes(tid)).forEach(([tid, ten]) => {
              const info = B.data.added[tid];
              const moTa = `${ten.toLowerCase()} (${nhanDuong(info.duong)})`;
              if (thuTollens(info.duong).bac) coBac.push(moTa);
              else khongBac.push(moTa);
            });
            const ve = [];
            if (coBac.length) ve.push(`${coBac.join(' và ')} phủ lớp bạc sáng trên thành ống`);
            if (khongBac.length) ve.push(`${khongBac.join(' và ')} vẫn trong, không có bạc`);
            say = `Ngâm nước nóng xong: ${ve.join('; ')}.`;
          } else {
            const dsTen = A.ids.map((tid) => 'ống ' + B.data.added[tid].ky);
            say = `Ngâm nước nóng xong: quan sát thành ${dsTen.join(' và ')} để gán nhãn.`;
          }
          return [{ tag: tagId, ring: tagId, at: Math.max(0.1, A.dur - 0.08), say }];
        },
        frame(B, t) {
          const A = B.data.anim;
          if (!A) return { done: true, end: true };
          const k = sm(clamp(t / A.dur));
          B.fizz('bath', t < A.dur ? 0.16 : 0);
          A.ids.forEach((tid) => {
            const info = B.data.added[tid];
            const kq = thuTollens(info.duong);
            const v = B.vessel[tid];
            if (kq.bac) {
              v.tint(MAU.bac, k, { opacity: 0.92, rough: 0.08 });
              v.ppt?.(0);
            } else {
              v.tint(0xffffff, 0);
              v.ppt?.(0);
            }
          });
          if (t >= A.dur) {
            B.fizz('bath', 0);
            const isExam = A.kind === 'bac4';
            A.ids.forEach((tid) => {
              const info = B.data.added[tid];
              const kq = thuTollens(info.duong);
              B.data.doneTubes[tid] = { ...info, kq };
              B.data.events.push({
                n: nextSeq(),
                key: tid,
                duongKey: isExam ? null : info.duong,
                exam: isExam,
                ong: info.ten,
                duong: isExam ? `Lọ ${info.ky} (chưa gán)` : nhanDuong(info.duong),
                hienTuong: kq.hienTuong,
              });
            });
            B.data.anim = null;
            this.show(B);
            return { done: true };
          }
          this.show(B);
          return { done: false };
        },
        show(B) {
          const A = B.data.anim;
          if (B.opts.exam) {
            [['tX', 'X'], ['tY', 'Y']].forEach(([tid, ky]) => {
              const ten = 'Ống ' + ky;
              const done = B.data.doneTubes[tid];
              const add = B.data.added[tid];
              const gan = B.data.gan && B.data.gan[ky];
              const v = B.vessel[tid];
              if (A && A.ids.includes(tid)) {
                B.tag(tid, `${ten} · ngâm nước nóng`);
              } else if (done) {
                if (done.kq.bac) v.tint(MAU.bac, 1, { opacity: 0.92, rough: 0.08 });
                else v.tint(0xffffff, 0);
                v.ppt?.(0);
                B.tag(tid, `${ten} · ${B.data.examOk && gan ? gan + ' · ' : ''}${done.kq.chip}`);
              } else if (add) {
                B.tag(tid, `${ten} · đã thêm đường ${ky}`);
              } else if (B.st.tol4) {
                B.tag(tid, `${ten} · Tollens`);
              } else {
                B.tag(tid, `${ten} · rỗng`);
              }
            });
            return;
          }
          ONG_3.forEach(([tid, ten]) => {
            const done = B.data.doneTubes[tid];
            const add = B.data.added[tid];
            const v = B.vessel[tid];
            if (A && A.ids.includes(tid)) {
              B.tag(tid, `${ten} · ngâm nước nóng`);
            } else if (done) {
              if (done.kq.bac) v.tint(MAU.bac, 1, { opacity: 0.92, rough: 0.08 });
              else v.tint(0xffffff, 0);
              v.ppt?.(0);
              B.tag(tid, `${ten} · ${done.duong} · ${done.kq.chip}`);
            } else if (add) {
              B.tag(tid, `${ten} · ${add.duong}`);
            } else if (B.st.tol3) {
              B.tag(tid, `${ten} · Tollens`);
            } else {
              B.tag(tid, `${ten} · rỗng`);
            }
          });
        },
        row(B) {
          return { key: 'ngam3', count: Object.keys(B.data.doneTubes || {}).length };
        },
        read(B) {
          const ds = Object.values(B.data.doneTubes || {});
          const coBac = ds.filter((x) => x.kq.bac).length;
          if (B.opts.exam) {
            const gan = B.data.gan || {};
            return {
              label: 'Sát hạch hai lọ đường mất nhãn',
              big: B.data.examOk ? 'ĐẠT' : B.data.examSai ? 'Chưa đúng' : B.st.ngam4 ? 'Gán nhãn' : 'Đang thử',
              unit: B.data.examOk ? '2/2 đúng' : '',
              cells: [
                ['Ống có bạc', ds.length ? `${coBac}/2 ống` : 'chưa ngâm'],
                ['Lọ X', gan.X || 'chưa chọn'],
                ['Lọ Y', gan.Y || 'chưa chọn'],
              ],
            };
          }
          return {
            label: 'Ống xuất hiện lớp bạc sáng trên thành',
            big: `${coBac}/${ds.length || 3}`,
            unit: 'ống',
            cells: [
              ['Thuốc thử', B.st.tol3 ? 'đã cho Tollens' : 'chưa cho'],
              ['Đã thêm đường', `${Object.keys(B.data.added || {}).length}/3 ống`],
              [`Ngâm ${LUONG.nhietCoc} °C`, ds.length ? 'đã ngâm xong' : B.data.anim ? 'đang ngâm…' : 'chưa ngâm'],
            ],
          };
        },
      },
    },
  ],
};
