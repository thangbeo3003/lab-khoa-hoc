import * as T from 'three';
import { canvasTexture } from './materials.js';

import { vatLieu } from './chat_lieu.js';
// CHẤT LIỆU khối đặc lấy từ chuẩn chung (kit/chat_lieu.js, DEFINE_CHAT_LIEU.md, 28/11); thuỷ tinh, chất lỏng, nhãn giấy giữ bộ riêng theo mục 3 của chuẩn.
const V = vatLieu();
const finish = (color, metalness = .1) => new T.MeshStandardMaterial({ color, metalness, roughness:.56 });

function fascia() {
  const map = canvasTexture(1792,128,(ctx,w,h)=>{
    ctx.fillStyle='#1e3c48'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#e4efee'; ctx.font='600 67px sans-serif'; ctx.textBaseline='middle';
    ctx.fillText('TỦ HÚT',66,h/2);
    ctx.fillStyle='#122b35';
    for (let i=0;i<19;i++) {
      ctx.beginPath(); ctx.roundRect(w-440+i*19,33,7,62,3); ctx.fill();
    }
  });
  return new T.MeshBasicMaterial({map,toneMapped:false});
}

function liner() {
  const map=canvasTexture(512,320,(ctx,w,h)=>{
    const light=ctx.createLinearGradient(0,0,0,h);
    light.addColorStop(0,'#b3c8cd'); light.addColorStop(.17,'#e3ebe9');
    light.addColorStop(.65,'#cbd9d9'); light.addColorStop(1,'#9db0b4');
    ctx.fillStyle=light; ctx.fillRect(0,0,w,h);
    const edges=ctx.createLinearGradient(0,0,w,0);
    edges.addColorStop(0,'#42606b55'); edges.addColorStop(.12,'#42606b00');
    edges.addColorStop(.88,'#42606b00'); edges.addColorStop(1,'#42606b55');
    ctx.fillStyle=edges; ctx.fillRect(0,0,w,h);
  });
  return new T.MeshBasicMaterial({map,toneMapped:false});
}

export function makeTeachingHood({w,d,h,open=.67}) { // open: cửa kính kéo lên tới phần nào của chiều cao tủ
  const g=new T.Group(), frame=V.son2, dark=V.toi, trim=V.thep; // vỏ tủ, khung, viền: chuẩn chất liệu chung
  const front=d/2, rear=-d/2, opening=h*open;
  function panel(width,height,depth,x,y,z,material) {
    const m=new T.Mesh(new T.BoxGeometry(width,height,depth),material);
    m.position.set(x,y,z); g.add(m); return m;
  }
  function face(width,height,x,y,z,material) {
    const m=new T.Mesh(new T.PlaneGeometry(width,height),material);
    m.position.set(x,y,z); g.add(m); return m;
  }
  panel(w,h,.10,0,h/2,rear,frame);
  face(w-.12,h-.04,0,h/2,rear+.055,liner());
  for (const s of [-1,1]) {
    const x=s*(w/2-.08);
    panel(.16,h,d,x,h/2,0,frame);
    panel(.18,h,.13,x,h/2,front,dark);
    panel(.032,h-.06,.035,x-s*.066,h/2,front+.075,trim);
  }
  panel(w+.08,.51,d+.10,0,h+.22,0,frame);
  face(w+.065,.47,0,h+.22,front+.065,fascia());
  panel(w+.06,.055,d+.10,0,h+.49,0,dark);
  const light=new T.MeshBasicMaterial({color:0xf3f9ef,toneMapped:false});
  panel(w-.42,.034,.11,0,h-.065,front-.13,light);
  const glass=new T.MeshPhysicalMaterial({color:0x8dbabe,transparent:true,opacity:.14,
    depthWrite:false,metalness:.06,roughness:.16,side:T.DoubleSide});
  const sash=face(w-.29,h-opening,0,(h+opening)/2,front-.01,glass);
  sash.renderOrder=2;
  const reflection=canvasTexture(512,128,(ctx,width,height)=>{
    const gleam=ctx.createLinearGradient(0,0,width,height*.9);
    gleam.addColorStop(0,'#ffffff00'); gleam.addColorStop(.20,'#ffffff00');
    gleam.addColorStop(.23,'#ffffff3b'); gleam.addColorStop(.33,'#ffffff0b');
    gleam.addColorStop(.35,'#ffffff2a'); gleam.addColorStop(.37,'#ffffff00');
    gleam.addColorStop(1,'#ffffff00'); ctx.fillStyle=gleam; ctx.fillRect(0,0,width,height);
  });
  const highlight=face(w-.31,h-opening-.02,0,(h+opening)/2,front+.001,
    new T.MeshBasicMaterial({map:reflection,transparent:true,depthWrite:false,toneMapped:false}));
  highlight.renderOrder=3;
  highlight.raycast=()=>{};
  // Khối lòng tủ (không vẽ ra): kit/labset.js đo hộp bao các lớp có renderOrder 1–6 để dựng lớp khí màu khi khí thoát ra.
  // Cửa kính kéo cao thì dải kính còn rất mỏng, nên khai thêm khối này để khí màu phủ cả lòng tủ chứ không chỉ một dải sát nóc.
  const volume=panel(w-.4,h-.12,d-.3,0,h/2,0,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
  volume.renderOrder=1; volume.raycast=()=>{};

  panel(w-.28,.075,.105,0,opening,front,dark);
  panel(1.12,.085,.16,0,opening-.025,front+.065,trim);
  const indicatorX=w/2-.44, indicatorY=h+.22;
  panel(.64,.30,.042,indicatorX,indicatorY,front+.065,dark);
  const lens=new T.MeshBasicMaterial({color:0x87979e,toneMapped:false});
  const lamp=new T.Mesh(new T.CircleGeometry(.080,32),lens);
  lamp.position.set(indicatorX,indicatorY,front+.09); g.add(lamp);
  g.userData={w,d,h,on:false,setOn(value){
    this.on=!!value;
    lens.color.set(this.on ? '#67f1b2' : '#87979e');
  }};
  return g;
}

/* E36 (06/12, chủ xem 11-03 bàn cu: "sao kiểu backgorund thế này khó nhìn… r cả nền hộp nữa ấy / với rule vật liệu thật đâu rồi").
   TỦ HÚT CỦA BÀN THEO LỚP (kit/labset.js, E32) dựng theo chuẩn chất liệu (DEFINE_CHAT_LIEU): vỏ và nóc thép sơn xám nhạt (son2), cột trước xám đậm (toi), nẹp thép (thep),
   lòng tủ ốp tấm xám xanh (cùng tấm ốp tủ Halogen) ở vách sau và hai vách bên để đồ thuỷ tinh nổi trên nền, sàn tủ epoxy đen (matBan) như mặt bàn và như ảnh tủ 2D,
   cửa kính kéo lên 2/3, đèn trần, quạt hút trên nóc (quay khi bật), bảng công tắc quạt ở cột phải (chip tủ neo ở đây, E32). Khế ước như makeHood: userData { w, d, h, on, setOn, update } */
/* E40 (06/12, kho đồ F12; chủ "Sửa luôn"): vỏ tủ theo ảnh 2D hood (Codex): khung, cột trước, nẹp, bảng công tắc đều thép sơn xám nhạt; không còn cột và nẹp đen */
export function makeTuHutBan({ w = 7.4, d = 3.2, h = 5.2, open = 0.67 } = {}) {
  const g = new T.Group(), M = vatLieu(), front = d / 2, rear = -d / 2, opening = h * open;
  const box = (bw, bh, bd, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); g.add(o); return o; }; /* vỏ tủ không nhận, không đổ bóng (như tủ Halogen): tự đổ bóng làm nóc sẫm và lòng tủ tối */
  const face = (fw, fh, x, y, z, m, ry = 0) => { const o = new T.Mesh(new T.PlaneGeometry(fw, fh), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const lop = liner();
  box(w, h, 0.1, 0, h / 2, rear, M.son2); /* vách sau */
  face(w - 0.34, h - 0.08, 0, h / 2, rear + 0.055, lop); /* tấm ốp lòng tủ */
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.08);
    box(0.16, h, d, x, h / 2, 0, M.son2); /* vách bên */
    face(d - 0.12, h - 0.08, x - s * 0.081, h / 2, 0, lop, -s * Math.PI / 2); /* ốp vách bên, mặt hướng vào lòng tủ */
    box(0.2, h, 0.14, x, h / 2, front, M.son2); /* cột trước: thép sơn xám nhạt như ảnh 2D (E40; trước là cột đen) */
    box(0.035, h - 0.06, 0.035, x - s * 0.075, h / 2, front + 0.08, M.thep); /* nẹp thép */
  }
  const san = new T.Mesh(new T.PlaneGeometry(w - 0.32, d - 0.1), M.matBan.clone()); /* sàn tủ epoxy đen, dưới bóng tiếp xúc của món (y 0,006) */
  san.material.polygonOffset = true; san.material.polygonOffsetFactor = -1; san.rotation.x = -Math.PI / 2; san.position.set(0, 0.003, 0); g.add(san);
  box(w + 0.08, 0.52, d + 0.1, 0, h + 0.24, 0, M.son2); /* nóc */
  box(w + 0.1, 0.05, 0.05, 0, h + 0.49, front + 0.06, M.thep); /* nẹp mép trên mặt trước (nóc giữ sơn xám nhạt, như ảnh tủ 2D) */
  box(w + 0.1, 0.05, 0.05, 0, h - 0.0, front + 0.06, M.thep); /* gờ dưới nóc */
  const quat = new T.Group(); quat.position.set(0, h + 0.53, -0.2); g.add(quat); /* ống quạt hút + cánh quạt */
  const ong = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.4, 32, 1, true), M.thep); ong.position.y = 0.2; quat.add(ong);
  const coi = new T.Group(); coi.position.y = 0.36; quat.add(coi);
  for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(0.36, 0.02, 0.13), M.thep); b.position.x = 0.19; b.rotation.x = 0.35; const tay = new T.Group(); tay.rotation.y = (i * 2 * Math.PI) / 3; tay.add(b); coi.add(tay); }
  coi.add(new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.06, 16), M.thep));
  const den = new T.MeshBasicMaterial({ color: 0xf3f9ef, toneMapped: false }); box(w - 0.5, 0.035, 0.11, 0, h - 0.07, front - 0.14, den); /* đèn trần trong tủ */
  const glass = new T.MeshPhysicalMaterial({ color: 0x8dbabe, transparent: true, opacity: 0.14, depthWrite: false, metalness: 0.06, roughness: 0.16, side: T.DoubleSide });
  const sash = face(w - 0.3, h - opening, 0, (h + opening) / 2, front - 0.01, glass); sash.renderOrder = 2;
  const ref = canvasTexture(512, 128, (ctx, cw, ch) => { const gl = ctx.createLinearGradient(0, 0, cw, ch * 0.9); gl.addColorStop(0, '#ffffff00'); gl.addColorStop(0.2, '#ffffff00'); gl.addColorStop(0.23, '#ffffff3b'); gl.addColorStop(0.33, '#ffffff0b'); gl.addColorStop(0.35, '#ffffff2a'); gl.addColorStop(0.37, '#ffffff00'); gl.addColorStop(1, '#ffffff00'); ctx.fillStyle = gl; ctx.fillRect(0, 0, cw, ch); });
  const hl = face(w - 0.32, h - opening - 0.02, 0, (h + opening) / 2, front + 0.001, new T.MeshBasicMaterial({ map: ref, transparent: true, depthWrite: false, toneMapped: false })); hl.renderOrder = 3; hl.raycast = () => {};
  box(w - 0.28, 0.08, 0.11, 0, opening, front, M.thep); /* thanh dưới cửa kính */
  box(1.1, 0.085, 0.16, 0, opening - 0.03, front + 0.07, M.thep); /* tay kéo cửa */
  /* khối lòng tủ không vẽ: labset đo hộp bao lớp renderOrder 1–6 để phủ khí màu cả lòng tủ (như tủ Halogen) */
  const vol = box(w - 0.4, h - 0.12, d - 0.3, 0, h / 2, 0, new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); vol.renderOrder = 1; vol.raycast = () => {};
  const px = w / 2 - 0.45, py = h * 0.6; /* bảng công tắc quạt (chip tủ neo ở đây, E32) */
  box(0.5, 0.36, 0.06, px, py, front + 0.1, M.son2); /* E40: bảng công tắc sơn xám như vỏ tủ, đèn xanh khi bật */
  const lens = new T.MeshBasicMaterial({ color: 0x87979e, toneMapped: false }), lamp = new T.Mesh(new T.CircleGeometry(0.08, 24), lens); lamp.position.set(px, py, front + 0.135); g.add(lamp);
  let spin = 0, bat = false;
  g.userData = { w, d, h, on: false, chuan: true, /* setOn gọi qua userData của món (labset chép các khoá sang), nên ghi on vào this */
    setOn(v) { bat = !!v; this.on = bat; lens.color.set(bat ? '#67f1b2' : '#87979e'); },
    update(dt) { if (bat) { spin += dt * 8; coi.rotation.y = spin; } } };
  return g;
}
