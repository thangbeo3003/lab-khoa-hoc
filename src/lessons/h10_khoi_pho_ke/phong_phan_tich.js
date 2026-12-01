import * as T from 'three';

/* Kích thước trong phòng tính bằng mét, mặt bàn chính ở y = 0. */
export function phongPhanTich({box, cylinder, tube, M, display}) {
  const finish = (base, color) => {
    const mat = base.clone();
    mat.color.set(color);
    return mat;
  };
  const wall = finish(M.son2, '#ecede7');
  const laminate = finish(M.sonToi, '#465255');
  laminate.roughness = .38;
  const drawer = finish(M.son, '#c4cbc5');
  const pane = M.kinhToi.clone();
  const sky=document.createElement('canvas');
  sky.width=256; sky.height=256;
  const ctx=sky.getContext('2d');
  const light=ctx.createLinearGradient(0,0,110,256);
  light.addColorStop(0,'#a4c2d6');
  light.addColorStop(.55,'#dae8ee');
  light.addColorStop(1,'#fff4de');
  ctx.fillStyle=light;ctx.fillRect(0,0,256,256);
  pane.emissiveMap=new T.CanvasTexture(sky);
  pane.emissiveMap.colorSpace=T.SRGBColorSpace;
  pane.color.set('#738d9c');
  pane.emissive.set('#ffffff');
  pane.emissiveIntensity=.95;
  const glass = M.kinhToi.clone();
  glass.color.set('#c0d7cf');
  glass.transparent = true;
  glass.opacity = .52;
  glass.depthWrite = false;
  const rubber = finish(M.toi, '#303535');

  box(0,-.92,-.3,7,.08,5,M.betong);
  box(0,1.25,-1.75,7,4.4,.10,wall);
  box(-.48,1.04,-1.68,3.45,1.28,.08,M.sonToi);
  box(-.48,1.04,-1.625,3.39,1.22,.035,pane);
  for (const x of [-1.02,.10]) box(x,1.04,-1.59,.032,1.24,.035,M.son2);
  box(-.48,.39,-1.59,3.56,.055,.21,M.son);
  box(-.48,1.03,-1.59,3.39,.021,.04,M.son2);
  for(let i=0;i<6;i++) {
    const blind=box(-.48,1.59-i*.053,-1.57,3.40,.012,.079,M.son);
    blind.rotation.x=.32;
  }
  box(.085,.78,-1.55,.018,.115,.035,M.thep);
  box(0,-.005,-1.37,5.8,.055,.68,laminate);
  for (const x of [-2.25,-1.5,-.75,0,.75,1.5,2.25]) {
    box(x,-.46,-1.40,.74,.83,.54,drawer);
    box(x,-.15,-1.12,.72,.18,.025,drawer);
    box(x,-.13,-1.09,.23,.018,.032,M.thep);
  }

  box(0,-.029,.02,2.94,.058,1.08,laminate);
  box(0,-.065,.02,2.90,.016,1.045,M.thep);
  for (const x of [-1.24,1.24]) {
    box(x,-.46,.02,.38,.78,.90,drawer);
    box(x,-.835,.02,.34,.07,.82,rubber);
    for (const y of [-.19,-.43,-.67]) {
      box(x,y,.484,.36,.227,.028,drawer);
      box(x,y+.067,.51,.17,.015,.032,M.thep);
    }
  }

  /* Máy tính thu phổ, dùng cùng tín hiệu với màn hình trên thiết bị. */
  box(1.04,.012,-.12,.34,.024,.18,M.toi);
  box(1.04,.19,-.16,.058,.35,.041,M.thep);
  box(1.04,.45,-.15,.48,.295,.035,M.toi);
  box(1.04,.456,-.128,.455,.253,.008,display);
  box(1.04,.012,.15,.34,.018,.12,M.sonToi);
  for(let i=0;i<4;i++) box(1.04,.023,.113+i*.025,.30,.005,.014,rubber);
  tube([[1.05,.32,-.17],[1.04,.09,-.25],[.92,.013,-.29],[.67,.018,-.27]],.006,rubber);

  /* Giá lọ mẫu có nắp và nhãn đặt cạnh đầu nạp. */
  const cap=finish(M.xanh,'#536878');
  const centers=[-1.27,-1.07,-.87];
  for(const z of [.28,.39])box(-1.07,.035,z,.59,.06,.07,M.thep);
  for(const [i,x] of centers.entries()){
    const key='vial:'+['Cl','Cu','Mg'][i],z=.34;
    cylinder(x,.15,z,.055,.23,glass,key);
    cylinder(x,.135,z,.056,.082,M.son,key);
    cylinder(x,.279,z,.037,.038,glass,key);
    cylinder(x,.308,z,.046,.035,cap,key);
  }
  return centers;
}
