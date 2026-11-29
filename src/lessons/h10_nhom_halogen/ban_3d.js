// KHAI BÀN 3D của bài Nhóm halogen: bàn ống nghiệm (đồ ở kit/ban_ong_nghiem_3d.js) và tủ hút (kit/tu_hut_3d.js, kit/dung_cu_tu_hut_3d.js). Bài chỉ đặt chỗ và khung nhìn.
import { makeTeachingHood } from '../../kit/tu_hut_3d.js';
import { makeHoodStand, makeHoodFlask, makeHoodFunnel, makeHoodWash, makeHoodTrap } from '../../kit/dung_cu_tu_hut_3d.js';
import { cachXep } from '../../kit/bo_cuc_ban.js';
import { makeBenchBottle, makeRankBottle, makeTube, makeBenchSink, makeTubeStand, makeTray, makeWasteCup, STAND_X, TRAY_Y, arrange } from '../../kit/ban_ong_nghiem_3d.js';
export { connectBenchHands } from '../../kit/ban_ong_nghiem_3d.js';
const cfgOf = (B) => cachXep(B.d.bo_cuc, B.opts.step);

export function benchDeclaration(decl) {
  return { ...decl, benches: decl.benches.map(b => {
    if (b.id === 'prep') {
      // Tủ hút của bàn mới thấp và hẹp hơn phòng cũ để bộ dụng cụ chiếm phần lớn khung (27/11); phòng cũ (?ban=phong) giữ cỡ trong giáo án.
      // Các món đứng sát nhau hơn (toạ độ ngang × KX) để cả bộ to lên trong khung; khoảng cách, ống dẫn và chỗ nhấc cốc đều tính lại từ toạ độ mới.
      const KX = .8, HOOD = { w: 5.6, h: 3.1, open: .92 }, at = id => b.items.find(it => it.id === id).at;
      // Đồng hồ "khí độc trong phòng" đứng NGOÀI tủ, sát vách phải (trước đây đứng chắn trước tủ nên khung phải lùi ra xa).
      const near = it => it.id === 'meter' ? {...it, at: [HOOD.w/2 + .72, .25], ry: -.3}
        : ({...it, at: [it.at[0]*KX, ...it.at.slice(1)], ...(it.away ? { away: [it.away[0]*KX, it.away[1]] } : {})});
      const stand = at('stand'), flask = at('flask');
      const solid3d = { stand: makeHoodStand, sideflask: makeHoodFlask, dropfunnel: makeHoodFunnel, gaswash: makeHoodWash };
      return {
        ...b, top:0x384f57, backdrop:0xe1e8e8, view: {...b.view, target: [0.15, 1.5, 0.4], w: 5.6, h: 3.2, el: 10},
        items:b.items.map(it => it.kind === 'hood' ? it : near(it)).map(it => {
          if (it.kind === 'hood') { const opts = {...it.opts, ...HOOD}; return {...it, opts, make3d:makeTeachingHood, tagAt:[opts.w/2-.44,opts.h+.22,opts.d/2+.09]}; }
          if (it.kind === 'stand') return {...it, make3d:makeHoodStand, opts:{...it.opts, grip:[(flask[0]-stand[0])*KX, flask[1]-stand[1]]}};
          if (solid3d[it.kind]) return {...it, make3d:solid3d[it.kind]};
          if (it.id === 'trap') return {...it, make3d:makeHoodTrap};
          return it;
        })
      };
    }
    if (b.id !== 'cl' && b.id !== 'bri') return b;
    // Bàn ống nghiệm: bố cục theo ảnh của chủ (bảng bo_cuc của giáo án). Vị trí từng món do atBy trả theo bước; đế và khay mỗi cách xếp một bộ, bước nào hiện bộ đó.
    const L = b.bo_cuc, keys = Object.keys(L), plan = Object.fromEntries(keys.map(k => [k, arrange(L[k])]));
    const atBy = id => B => plan[cfgOf(B)].pos[id] || null, first = id => plan.macdinh.pos[id] || Object.values(plan).map(p => p.pos[id]).find(Boolean);
    const sets = keys.flatMap(k => [
      { id: 'de_' + k, kind: 'rack', at: [STAND_X, 0], opts: {}, make3d: () => makeTubeStand(plan[k].stand), show: B => String(cfgOf(B)) === k },
      ...plan[k].trays.map((t, n) => ({ id: `khay_${k}_${n}`, kind: 'shelf', at: [t.x, 0], opts: {}, make3d: () => makeTray(t), show: B => String(cfgOf(B)) === k })),
    ]);
    const RANK_X = 3.2, RANK_Z = 2.0; // bước 6: ba lọ xếp hạng và kệ xếp hạng ở dải bàn phía trước chậu rửa, không che ống và khay
    return { ...b, w: 9.2, view: {...b.view, target: [b.view.target[0], 1.3, .2], h: 2.5, swing: 75, elMin: 5, elMax: 60, el: 13, az: 0}, top: 0x697f86, backdrop: 0xe2e9e8, nativeGlass: true,
      steps: b.steps.map(s => /^rank[123]$/.test(s.id) ? {...s, slot: [RANK_X + (+s.id.slice(4) - 2) * .7, RANK_Z]} : s),
      items: [...sets, ...b.items.filter(it => it.kind !== 'rack')].map(it => {
      if (it.kind === 'sink') return {...it, at:[3.2,.45], opts:{...it.opts, photo:false, w:1.56}, make3d:makeBenchSink, tagAt:[.26,2.14,-.3]};
      if (it.id === 'waste') return {...it, at:[1.6,.72], make3d:makeWasteCup}; // cốc thải (trước) và bình tia (sau) gom sát chậu rửa
      if (it.id === 'wash') return {...it, at:[2.14,-.62]};
      if (it.id === 'shelf') return {...it, at:[RANK_X, RANK_Z]};
      if (it.kind === 'dropper' && it.opts?.pip) return {...it, make3d:makeBenchBottle, tagAt:[0,1.33,0], at: first(it.id) || it.at, atBy: atBy(it.id), ringY: TRAY_Y + .012};
      if (it.kind === 'bottle' && /^r(Cl|Br|I)$/.test(it.id)) return {...it, at:[RANK_X + ({ rCl: -1, rBr: 0, rI: 1 })[it.id] * .7, 1.38], make3d:makeRankBottle, tagAt:[0,.98,0]};
      if (it.kind === 'tube') return {...it, make3d:makeTube, at: first(it.id) || it.at, atBy: atBy(it.id)};
      return it;
    }) };
  }) };
}

// A gesture only selects the pair. The lesson engine validates it, animates the
// measured transfer, updates the vessel and persists the action in its usual log.
