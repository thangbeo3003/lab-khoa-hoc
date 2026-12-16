// Chọn bằng mã hạt ổn định, không chọn theo thứ tự sâu sau xoay.
// Diễn biến là hàm thuần của thanh tua, không tích luỹ độ dời giữa các khung.
export function kichBan(code,i,s,c){
  const can=(ten,ids,tyLe,vao=.30,ra=.72,le=.43)=>({ten,ids,tyLe,vao,ra,le,tron:code==='CHEM10-15'||code==='CHEM10-29'});
  if(code==='CHEM12-14'&&i===1)
    return can('Cầu O và nước',['G0','F0','og','ow',...c.hat.slice(-2).map(h=>h.id)],2.12,.24,.79);
  if(code==='CHEM12-26'&&i===2)
    return can('Nhóm tạo amide và nước',['c','n','o2','h2','h3'],1.56,.30,.77);
  if(code==='CHEM12-26'&&i===1){
    const cs=c.hat.filter(h=>h.el==='C'),j=2*Math.floor(cs.length/4);
    return can('Chỗ nối hai mắt xích',cs.slice(j-2,j+2).map(h=>h.id),1.95,.38,.79);
  }
  if(code==='CHEM10-29'&&[1,2,3].includes(i)){
    if(i===3)return {...can('Nước quanh các ion',['h0','h1'],1.36,.27,.73),leToan:.06};
    const e=c.e.filter(h=>h.chuyen).map(h=>h.id);
    if(i===1)return can('Electron từ Na sang Cl',['h0','h1',...e],1.24,.27,.73,.48);
    return {...can(i===2?'Vùng dùng chung':'Electron đang chuyển',i===2?c.e.filter(h=>Math.abs(h.p[1])<1.35).map(h=>h.id):e,1.64,.27,.73),
      leToan:i===3?.06:.03};
  }
  if(code==='CHEM10-15'&&i===1&&[3,4].includes(s.chon))
    return can('Liên kết giữa hai C',['h0','h1'],1.52,.30,.62);
  if(code==='CHEM12-27'&&i===1&&s.chon){
    const j=s.chon===1?4:2;
    return can('Cầu nối hai mạch',['-1-'+j,'1-'+j,...c.hat.slice(-2).map(h=>h.id)],1.70,.36,.82);
  }
  return null;
}
const muot=u=>{const v=Math.min(1,Math.max(0,u));return v*v*(3-2*v)};
export function canCanh(c,W,H,s){
  const p=c.kichBan;
  if(!p||s.tatCan||s.t<=.045||s.t>=.97)return;
  const u=muot((s.t-.045)/(p.vao-.045))*muot((.97-s.t)/(.97-p.ra));
  const ds=[...c.hat,...c.e];
  const nhom=ds.filter(h=>p.ids.includes(h.id));
  if(!nhom.length||nhom.length!==p.ids.length)return;
  const tam=[0,1].map(j=>(Math.max(...nhom.map(h=>h.p[j]+(h.r??.12)))+
                        Math.min(...nhom.map(h=>h.p[j]-(h.r??.12))))/2);
  // Tính biên theo phối cảnh 6°, kể cả phần hạt nhô về phía máy.
  const goc=c.fit.px;let px=goc*p.tyLe;
  for(const h of nhom)for(const [j,n] of [W,H].entries()){
    const a=n*p.le,z=Math.max(0,h.p[2])*2*Math.tan(Math.PI/60)/H;
    px=Math.min(px,a/(Math.abs(h.p[j]-tam[j])+(h.r??.12)+a*z));
  }
  /* Với phân tử nhỏ, cả hạt ngoại vi cũng là bằng chứng. Không đẩy H hay e ra ngoài. */
  const tron=p.tron;
  if(tron){
    px=Math.min(px,goc*1.075);
    tam.fill(0);
    for(const h of ds)for(const [j,n] of [W,H].entries()){
      const a=n/2-2,z=Math.max(0,h.p[2])*2*Math.tan(Math.PI/60)/H;
      px=Math.min(px,a/(Math.abs(h.p[j])+(h.r??.12)+a*z));
    }
  }
  // Nội suy trên toạ độ màn hình, giữ đích trong khung kể cả khi tua ngược.
  c.fit.px=goc+u*(Math.max(goc,px)-goc);
  const k=u*Math.max(goc,px)/c.fit.px;
  for(const h of [...c.hat,...c.e,...c.vung,...c.ghi,...c.vong]){
    const v=h.p||h.tam;v[0]-=tam[0]*k;v[1]-=tam[1]*k;
  }
  c.can={ten:p.ten,ids:tron?ds.map(h=>h.id):p.ids,he:c.fit.px/goc,u};
}
