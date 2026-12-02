import * as T from 'three';
import { vatLieu } from '../../kit/chat_lieu.js';
import { gopLuoiTinh, danhDauSong } from './gop_luoi.js';

// 1 đơn vị = 8 m. Cao độ ray và miệng thùng cùng được dùng để nối máng rót.
export const TRACK = { start: -3, end: 19.4, z: 2.15, gauge: .18, y: -.48, top: .059 };
export const TORPEDO_LENGTH = 2.5;
export const TORPEDO_MOUTH = .596;

const V = vatLieu();
const surface = (color, roughness, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const STEEL = surface('#505754', .69, .44), EDGE = surface('#626d6e', .65, .34);
const WALL = surface('#7d8989', .8, .12), ROOF = surface('#657376', .79, .21);
const CONCRETE = surface('#aaa89c', .94), DARK = surface('#333a3b', .85), GLASS = surface('#61767e', .36, .16);

function part(group, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function box(group, material, [width, height, depth], position) {
  return part(group, new T.BoxGeometry(width, height, depth), material, ...position);
}

function brace(group, a, b, width, material = STEEL) {
  const origin = new T.Vector3(...a), end = new T.Vector3(...b), direction = end.clone().sub(origin);
  const mesh = box(group, material, [width, direction.length(), width], origin.lerp(end, .5).toArray());
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

function ribs(group, count, dimensions, start, step, material) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(...dimensions), material, count);
  const matrix = new T.Matrix4();
  for (let i = 0; i < count; i++) {
    matrix.makeTranslation(start[0] + i*step[0], start[1] + i*step[1], start[2] + i*step[2]);
    mesh.setMatrixAt(i, matrix);
  }
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}

function roof(group, width, depth, eave, rise) {
  const slope = Math.atan2(rise, depth/2);
  const half = Math.hypot(rise, depth/2) + .06;
  const w = width + .12, count = Math.floor(w/.096);
  for (const side of [-1, 1]) {
    const panel = new T.Group();
    panel.position.set(0, eave + rise/2, side*depth/4);
    panel.rotation.x = side*slope;
    group.add(panel);
    box(panel, ROOF, [w, .025, half], [0, 0, 0]);
    ribs(panel, count, [.014, .012, half], [-w/2 + .046, .018, 0], [.096, 0, 0], EDGE);
    box(group, EDGE, [w, .034, .031], [0, eave-.008, side*(depth/2+.03)]);
  }
  box(group, EDGE, [w, .037, .058], [0, eave+rise+.01, 0]);
}

// Kho 19 × 10 m, mép mái 6,1 m. Cửa cuốn rộng 3,7 m và cửa người đi rộng 1,2 m.
export function makeNhaKhoKyThuat() {
  const g = new T.Group(), w = 2.38, d = 1.24, eave = .76, rise = .19;
  const z = d/2, plinth = .12;
  g.name = 'NhaKhoKyThuat';
  box(g, CONCRETE, [w+.04, .035, d+.18], [0, .017, .062]);
  roof(g, w, d, eave, rise);

  for (const side of [-1, 1]) {
    box(g, CONCRETE, [.042, plinth, d], [side*w/2, plinth/2, 0]);
    box(g, WALL, [.04, eave-plinth, d], [side*w/2, (eave+plinth)/2, 0]);
    ribs(g, 17, [.013, eave-plinth, .014], [side*(w/2+.025), (eave+plinth)/2, -d/2+.06], [0, 0, .071], EDGE);
    const gable = new T.Shape([new T.Vector2(-d/2, 0), new T.Vector2(d/2, 0), new T.Vector2(0, rise)]);
    const fill = part(g, new T.ShapeGeometry(gable), WALL, side*w/2, eave, 0);
    fill.rotation.y = side*Math.PI/2;
  }
  box(g, CONCRETE, [w, plinth, .05], [0, plinth/2, -z]);
  box(g, WALL, [w, eave-plinth, .045], [0, (eave+plinth)/2, -z]);
  ribs(g, 32, [.014, eave-plinth, .013], [-w/2+.04, (eave+plinth)/2, -z-.027], [.073, 0, 0], EDGE);

  const pier = (min, max, top) => {
    const width = max-min, mid = (min+max)/2;
    box(g, CONCRETE, [width, plinth, .05], [mid, plinth/2, z]);
    box(g, WALL, [width, top-plinth, .045], [mid, (top+plinth)/2, z]);
    ribs(g, Math.max(1, Math.floor(width/.067)), [.013, top-plinth, .013], [min+.031, (top+plinth)/2, z+.025], [.067, 0, 0], EDGE);
  };
  const bay = [.42, .88], door = [-.77, -.62], glass = [-.38, .24];
  pier(-w/2, door[0], eave);
  pier(door[1], glass[0], eave);
  pier(glass[1], bay[0], eave);
  pier(bay[1], w/2, eave);
  for (const [opening, low, high] of [[door, .28, .32], [bay, .52, .58], [glass, .42, .57]]) {
    const [min, max] = opening, mid = (min+max)/2;
    if (opening === glass) pier(min, max, low);
    box(g, WALL, [max-min, eave-high, .045], [mid, (eave+high)/2, z]);
    box(g, DARK, [max-min+.018, high-(opening === glass ? low : .02), .032],
        [mid, (high+(opening === glass ? low : .02))/2, z-.026]);
  }
  for (const x of bay) box(g, EDGE, [.022, .58, .04], [x, .29, z+.008]);
  box(g, STEEL, [.51, .064, .084], [.65, .55, z+.018]);
  box(g, EDGE, [.428, .485, .019], [.65, .267, z-.018]);
  ribs(g, 16, [.423, .009, .012], [.65, .047, z-.006], [0, .0285, 0], WALL);
  for (const x of [.385, .915]) box(g, V.vang, [.024, .14, .027], [x, .071, z+.075]);
  box(g, EDGE, [.142, .268, .028], [-.695, .153, z]);
  box(g, DARK, [.014, .018, .012], [-.647, .135, z+.021]);
  for (let i = 0; i < 4; i++) box(g, GLASS, [.143, .124, .017], [-.301+i*.154, .495, z+.002]);
  for (const x of [-w/2+.042, w/2-.044]) box(g, EDGE, [.027, .72, .027], [x, .36, z+.043]);
  gopLuoiTinh(g);
  return g;
}

// Nhà đúc có mái nhẹ, nhịp chính để thoáng để quan sát cửa tháo và máng gang.
export function makeNhaDucNgoai() {
  const g = new T.Group(), w = 2.03, d = 1.12, eave = 1.18, rise = .145;
  g.name = 'NhaDucKhungThep';
  roof(g, w, d, eave, rise);
  for (const z of [-d/2, d/2]) {
    for (const x of [-w/2, w/2]) {
      box(g, CONCRETE, [.13, .066, .13], [x, .033, z]);
      box(g, EDGE, [.038, eave, .038], [x, eave/2, z]);
      brace(g, [x, eave-.25, z], [x-Math.sign(x)*.23, eave-.035, z], .021);
    }
    box(g, STEEL, [w, .047, .045], [0, eave-.03, z]);
  }
  for (const x of [-w/2, 0, w/2]) {
    brace(g, [x, eave-.038, -d/2], [x, eave-.038, d/2], .026);
    for (const z of [-d/2, d/2]) brace(g, [x, eave-.04, z], [x, eave+rise-.023, 0], .026);
  }
  gopLuoiTinh(g);
  g.userData = { top: eave + rise };
  return g;
}

export function makeToaGangNgoai(paint) {
  const g = new T.Group(), y = .337, radius = .222;
  const shell = paint?.clone() ?? V.sonToi.clone();
  shell.color.set('#94796a');
  shell.roughness = .78;
  const rim = surface('#594d44', .74, .42), wheel = surface('#383d3e', .55, .65);
  g.name = 'ToaGangNguLoi';
  const profile = [[0,-1.00], [.113,-1.00], [.126,-.90], [radius,-.60], [radius,.60], [.126,.90], [.113,1.00], [0,1.00]];
  const barrel = part(g, new T.LatheGeometry(profile.map(([r,x]) => new T.Vector2(r,x)), 48), shell, 0, y, 0);
  barrel.rotation.z = -Math.PI/2;
  barrel.name = 'VoToaGang';
  for (const x of [-.59, -.31, .31, .59]) {
    const seam = part(g, new T.TorusGeometry(radius+.002, .007, 5, 36), rim, x, y, 0);
    seam.rotation.y = Math.PI/2;
  }
  for (const side of [-1, 1]) {
    const x = side*.91, inner = side*.70;
    box(g, STEEL, [.56, .072, .34], [x, .204, 0]);
    box(g, rim, [.24, .16, .37], [inner, .263, 0]);
    const pivot = part(g, new T.CylinderGeometry(.118, .118, .07, 24), EDGE, side*1.01, y, 0);
    pivot.rotation.z = Math.PI/2;
    box(g, STEEL, [.085, .063, .16], [side*1.15, .18, 0]);
    box(g, DARK, [.068, .047, .094], [side*(TORPEDO_LENGTH-.068)/2, .18, 0]);
    for (const z of [-TRACK.gauge/2, TRACK.gauge/2]) {
      box(g, STEEL, [.49, .040, .042], [x, .148, z+Math.sign(z)*.032]);
      for (const dx of [-.165, 0, .165]) {
        const r = .057;
        const w = part(g, new T.CylinderGeometry(r, r, .025, 24), wheel, x+dx, TRACK.top+r, z);
        w.rotation.x = Math.PI/2;
        const hub = part(g, new T.CylinderGeometry(.023, .023, .018, 16), EDGE,
          x+dx, TRACK.top+r, z+Math.sign(z)*.016);
        hub.rotation.x = Math.PI/2;
        box(g, DARK, [.062, .022, .042], [x+dx, .171, z]);
      }
    }
    for (const z of [-.21,.21]) box(g, EDGE, [.38, .024, .08], [side*.71, .252, z]);
  }
  // Miệng có viền gạch và lòng tối. Đáy đổi màu khi dòng gang vào thùng.
  for (const x of [-.133,.133]) box(g, rim, [.044,.045,.244], [x, TORPEDO_MOUTH-.024, 0]);
  for (const z of [-.102,.102]) box(g, rim, [.24,.045,.043], [0, TORPEDO_MOUTH-.024, z]);
  const hot = new T.MeshStandardMaterial({ color: '#2a2624', emissive: '#000000', roughness: .94 });
  box(g, hot, [.224,.006,.165], [0, y+radius+.004, 0]).name = 'LongMiengRot';
  gopLuoiTinh(g);
  g.userData = { top: TORPEDO_MOUTH, set({ hung = 0 }) {
    hot.emissive.set(hung ? '#ff6a00' : '#000000');
    hot.color.set(hung ? '#ff9a3c' : '#2a2624');
  } };
  return g;
}

// Máng hở có lòng chịu lửa, miệng thu ngay dưới lỗ tháo và bệ chịu lực trên sân.
export function makeMangGang() {
  const g = new T.Group(), finish = TRACK.y+TORPEDO_MOUTH+.016;
  g.name = 'MangRotGang';
  const route = [[0,.223,.699],[0,.214,.91],[.62,.193,1.13],[1.33,.172,1.51],[2.27,.149,1.94],[2.9,finish,TRACK.z]];
  const curve = new T.CatmullRomCurve3(route.map((p) => new T.Vector3(...p)));
  g.userData.levels = route.map((p) => p[1]);
  const lining = surface('#6b5547', .97), border = surface('#5d5a52', .83, .28);
  const sections = 48;
  function strip(profile, material) {
    const positions = [], indices = [];
    for (let i=0; i<=sections; i++) {
      const k = i/sections, point = curve.getPointAt(k), tangent = curve.getTangentAt(k);
      const side = new T.Vector3(-tangent.z,0,tangent.x).normalize();
      const taper = 1.13-.28*k;
      for (const [across, y] of profile) {
        positions.push(point.x+across*taper*side.x,point.y+y,point.z+across*taper*side.z);
      }
      const n = profile.length;
      if (i<sections) for (let j=0;j<n-1;j++) {
        const a=i*n+j;
        indices.push(a,a+n,a+1,a+1,a+n,a+n+1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    material.side = T.DoubleSide;
    return part(g,geo,material);
  }
  strip([[-.094,.033],[-.075,-.047],[.075,-.047],[.094,.033]],border);
  strip([[-.078,.041],[-.049,-.021],[.049,-.021],[.078,.041]],lining);
  const sleeve = EDGE.clone(); sleeve.side = T.DoubleSide;
  const mouth = part(g,new T.CylinderGeometry(.056,.078,.139,24,1,true),sleeve,0,.223,.736);
  mouth.rotation.x = Math.PI/2;
  mouth.name = 'CuaThaoCoDinh';
  const socket = part(g,new T.TorusGeometry(.060,.011,7,24),STEEL,0,.223,.795);
  socket.name = 'VienCuaThao';
  for (const k of [.18,.46]) {
    const base = curve.getPointAt(k), height = base.y-.051;
    box(g,CONCRETE,[.25,.046,.23],[base.x,.023,base.z]);
    box(g,STEEL,[.117,height-.046,.096],[base.x,(height+.046)/2,base.z]);
    box(g,EDGE,[.21,.023,.123],[base.x,height+.009,base.z]);
  }
  const liquid = new T.MeshBasicMaterial({ color:'#ffb04d' });
  const flow = strip([[-.042,-.008],[.042,-.008]],liquid);
  flow.name = 'DongGangVaoToa'; flow.visible = false; flow.castShadow = false;
  danhDauSong(flow);
  gopLuoiTinh(g);
  return { group:g, flow, steps:sections };
}
