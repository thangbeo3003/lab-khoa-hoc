/* global document */
import { taoQuanSat, kep, em } from '../../kit/hat/quan_sat.js';
import { canCanhIon, catMang, nhietDo, xoayLop } from './can_canh.js';
import { veGhiChu } from './ghi_chu.js';
import { MANG, THU_TU_TAN, SO_LOP_BOC } from './mo_hinh.js';
import { giayCap, GIAY_CUM, GIAY_MANG, mucKeo, giayKeo, tenCap, doiNhiet, cumTheoGio } from './chuyen_dong.js';
import { MAU_CAP } from './ket_qua_cap.js';
import { NHIET_K2 } from './khoanh_khac.js';

// Mỗi thao tác có một đoạn tua độc lập. Dữ liệu chấm vẫn do lesson giữ.
export function quanSatBai({ san, kinh, view, d, A, act }) {
  const ui = taoQuanSat(san,kinh), gio = ui.gio;
  let xemVo=false, chiCap=false;
  const ketQua=document.createElement('button');
  ketQua.type='button';
  ketQua.className='hat-san-pham';
  ketQua.hidden=true;
  const ten=document.createElement('strong'), moTa=document.createElement('small');
  ketQua.append(ten,moTa);
  kinh.dai.after(ketQua);
  function hienKetQua() {
    xemVo=chiCap=sach=A.cauTao=false;
    lewis=0;
    if(gio.doan?.id==='cap') gio.tua(1);
  }
  ketQua.onclick=()=>{ if(canh?.ketQua?.t>=1) chiCap=true; else hienKetQua(); };
  let theo = 'Cl', luc = true, truc = 2, ion = null, lewis = 0, sach = false, goc = 0, dichGoc = 0;
  let xoay = null, gocMay = null;
  let keo = null, tinhThe = false, canh = null;
  const nut = (ten,bam,bat) => ({ten,bam,bat});
  function dong() {
    ui.dong(); xemVo=chiCap=false; A.soCap=null; theo = 'Cl'; luc = true; truc = 2; ion = null; lewis = 0; sach = false; A.cauTao=false; goc=dichGoc=0;
    keo = null; tinhThe = false; xoay = gocMay = null;
  }
  function mo(id,giay,ten,dat,tu=0) {
    gio.mo({id,giay,ten,dat},tu);
  }
  function nhiet(dich, k) {
    const dau = A[k], moc = [dau,...NHIET_K2.filter(x=>x>Math.min(dau,dich)&&x<Math.max(dau,dich)).sort((a,b)=>dich>dau?a-b:b-a),dich];
    mo('nhiet',1.35*(moc.length-1),()=> 'Đun đồng thời · Muối và sáp', t=>{ A[k]=nhietDo(moc,t); });
  }
  function tan(tu=0) {
    const cap=A.tan.slice(-2);
    mo('tan',4.4,t=>{
      if (!theo) return 'Toàn cảnh · Muối tan trong nước';
      const dau = theo==='Cl'?'H δ⁺':'O δ⁻', nhan = theo==='Cl'?'Cl⁻':'Na⁺';
      return t<.05?'Theo dõi '+nhan:t<.42?dau+' quay về '+nhan:t<.9?nhan+' rời mạng':'Nước bao quanh '+nhan;
    },t=>{for (const h of cap) h.t=t;},tu);
  }
  function moCap(id, phat=false) {
    const x=d.cap[id];
    if (!x.doan) return;
    const tu=x.tua ?? (x.lk ? 1 : giayKeo(x.kc)/giayCap(id));
    mo('cap',giayCap(id),u=>{
      const s=u*giayCap(id), cap=A.soCap||id;
      if(s>=3.7 && (chiCap||xemVo||(sach&&(cap==='NaCl'||s<9.5)))) return tenCap(cap,3);
      if(s>=9.5 && sach) return A.cauTao?'Công thức cấu tạo':'Công thức Lewis';
      return tenCap(cap,s);
    },u=>{
      // Phát lại luôn kết thúc bằng cấu trúc đầy đủ.
      if(u===0 && gio.chay) xemVo=chiCap=sach=A.cauTao=false;
      if(gio.chay && x.tua*giayCap(id)<3.04 && u*giayCap(id)>=3.04) xemVo=chiCap=sach=A.cauTao=false;
      x.tua=u;
      x.kc=mucKeo(u*giayCap(id));
    },tu);
    if (!phat) gio.tua(tu);
  }
  function keoCap(id,p) {
    if (!d.cap[id].doan) return;
    if (gio.doan?.id!=='cap') moCap(id);
    // Kéo nhanh tới đích vẫn dành thời gian cho electron rời vị trí cũ.
    const t=gio.t*giayCap(id);
    if (p>=1) {
      if (t>=2.8) return;
      gio.tua(Math.max(1.6,t)/giayCap(id));
      gio.doi();
    } else gio.tua(giayKeo(kep(p))/giayCap(id));
  }
  function moCum(dau=null,tu=0,phat=true) {
    const dich=d.cum.T;
    d.cum.dau=dau;
    mo('cum',dau?2.1:GIAY_CUM,()=>{
      const {T,tachCH4:a,tachH2O:b}=A.cum;
      const nhan=b>0 && b<1?'Quan sát H₂O':a>0 && a<1?'Quan sát CH₄':'So sánh hai cụm';
      return Math.round(T)+' K · '+nhan;
    },u=>{
      d.cum.tua=u;
      A.cum=dau?doiNhiet(dau,dich,u*2.1):cumTheoGio(u*GIAY_CUM);
    },tu);
    if (!phat) gio.tua(tu);
  }
  function moMang(tu=0) {
    goc=dichGoc=0;
    mo('mang',GIAY_MANG,u=>{
      const t=u*GIAY_MANG;
      return t<1.6?'Xếp mạng':t<2.2?'Tìm Na⁺ tâm':t<3.5?'Nhấc lớp trên':t<4.8?'Nhấc lớp giữa':'Đối chiếu các ion đã đếm';
    },()=>{},tu);
  }
  function luu() {
    return {id:gio.doan?.id,t:gio.t,cham:gio.toc!==1,truc,goc,sach,xemVo,chiCap,cauTao:A.cauTao,soCap:A.soCap};
  }
  function khoiPhuc(viTri) {
    if (!viTri) return;
    const {id,t}=viTri;
    if (id==='mang') moMang(t);
    else if (id==='xep') batDau('xep');
    else if (id==='lop'||id==='cat') batDau('boc',id);
    if (id && gio.doan?.id===id) gio.tua(t);
    if (viTri.cham) gio.cham();
    truc=viTri.truc;goc=dichGoc=viTri.goc;
    chiCap=!!viTri.chiCap; xemVo=!!viTri.xemVo; sach=viTri.sach;lewis=Number(sach);A.cauTao=viTri.cauTao;A.soCap=viTri.soCap;
  }
  function batDau(id,key) {
    if (id==='soi') mo('soi',4.2,t=> t<.24?'Bề mặt hạt muối · mm':t<.6?'Bậc tinh thể · µm':'Mạng ion · nm',t=>{A.k1Z=t;});
    if (id==='nhiet') nhiet(d.k2.T,'k2Tc');
    if (id==='k2T') nhiet(d.gk.k2T,'gT');
    if (id==='go_muoi') mo('go',3.2,t=>t<.25?'Búa chạm hạt muối':t<.55?'Lớp trên trượt':t<.75?'Các ion cùng dấu đối diện':'Tinh thể tách lớp',t=>{A.k3m=t;});
    if (id==='go_nen') mo('go',2.4,t=>t<.25?'Búa chạm sáp':'Các mạch trượt lên nhau',t=>{A.k3n=t;});
    if (id==='noi_dd'||id==='noi_ran') {
      ion=null;
      mo('dien',5,()=>id==='noi_dd'?'Chọn ion để xem hướng dịch chuyển':'Ion dao động tại chỗ',t=>{A.dien=5*t;});
    }
    if (id==='do') mo('do',1.6,t=>t<.5?'Thả muối vào nước':'Nước tiếp xúc với tinh thể',t=>{A.k5do=t;},A.k5do);
    if (id==='tha') tan();
    if (id==='xep') mo('xep',1.6,t=> t<.38?'Quan sát ba lớp ion':t<.65?'Ghép lớp dưới':t<1?'Ghép lớp trên':'Kéo lớp trên lên để nhấc',t=>{A.xep=t;});
    if (id==='boc') {
      goc=dichGoc=0;
      if (key==='lop') {
        const k=d.tt.lop-1;
        A.cat=0; A.boc.fill(0); A.boc.fill(1,0,k);
        mo('lop',1.3,t=>t<.35?'Nhấc lớp':t<.75?'Tách lớp':'Kéo lớp đã tách xuống để ghép',t=>{A.boc[k]=t;});
      } else if (key==='cat') {
        A.boc.fill(0);
        mo('cat',1.25,()=> 'Mặt cắt · Kéo để đổi độ sâu',t=>{A.cat=t;});
      } else gio.dong();
    }
    if (['xem','lai','soi_nen','doan_k2'].includes(id)) dong();
  }
  function buoc(dt) {
    if (gio.doan) {
      if (gio.chay) gio.buoc(dt);
      else gio.doan.dat(gio.t);
    }
    goc=Math.min(dichGoc,goc+dt*Math.PI);
    lewis += Math.sign(Number(sach)-lewis)*Math.min(dt*1.8,Math.abs(Number(sach)-lewis));
  }
  function canhTan() {
    if (!A.tan.length || !theo || A.k5do<1) return null;
    const soTruoc=A.tan.length-2, id=THU_TU_TAN[soTruoc+(theo==='Cl'?0:1)];
    return canCanhIon(id,A.tan.at(-1).t,soTruoc);
  }
  function chuanBi(c, isTT) {
    tinhThe = isTT && !A.xemVat && A.xep>=1;
    if (!gio.doan && !A.xemVat) {
      /* Khôi phục thanh tua khi đổi mode hoặc quay lại một cảnh đã làm. */
      if(c.k5 && A.tan.length) tan(1);
      else if(c.k5 && d.vd.do) {batDau('do');gio.tua(1);}
      else if(c.k1!=null) {batDau('soi');gio.tua(1);}
      else if(c.k4 && (d.gk.k4.dd||d.gk.k4.ran)) {batDau(c.k4.dd?'noi_dd':'noi_ran');gio.tua(1);}
      else if(c.k3 && (d.gk.k3.muoi||d.gk.k3.nen)) {
        batDau(d.gk.k3.nen?'go_nen':'go_muoi');gio.tua(1);
      } else if(tinhThe && d.tt.boc!=='khong') {batDau('boc',d.tt.boc);gio.tua(1);}
    }
    if (gio.doan?.id!=='mang' && tinhThe && d.tt.boc==='cat') catMang(c,truc,A.cat*.5);
    if (gio.doan?.id!=='mang' && tinhThe && d.tt.boc==='lop' && goc) {
      xoayLop(c,d.tt.lop,goc*em((A.boc[d.tt.lop-1]-.75)*4));
    }
    if(c.k4?.dd && !ion) ion=c.hat.find(h=>h.el==='Na')?.id;
    if (c.k3 && !luc) {c.mui=[];c.chip=c.chip.filter(x=>x.id!=='day');}
    if (c.k4?.dd || c.k5?.do===1) c.chamDuoc=true;
    if (c.lewis) {
      c.xemVo=xemVo;
      c.chiCap=chiCap || ((sach || lewis>0) && (c.loaiCap==='NaCl'||c.giay<9.5));
      // Công thức Lewis hiển thị trên cùng lớp chú thích cho cả hai bộ vẽ.
      c.congThuc=c.lewis; delete c.lewis;
      if (!c.congThuc.some(x=>x.q||x.chung)) A.cauTao=false;
    }
    if (!isTT && !c.cum) xoay = gocMay = null;
    if (gocMay && (isTT || c.cum)) c.cam = gocMay;
    else if ((isTT && c.khongVien) || c.k1!=null) {
      const doc = san.clientWidth < .94 * san.clientHeight;
      const yaw = doc ? 8 : 26, pitch = doc ? 32 : 15;
      const tach = c.tachLop || 0;
      c.cam = { yaw:yaw+(15-yaw)*tach, pitch:pitch+(32-pitch)*tach };
    }
    if (c.k5 && !c.theo && c.k5.do===0 && san.clientWidth < san.clientHeight) c.cam={yaw:8,pitch:32};
    canh=c;
    return c;
  }
  function bam(hid) {
    const h=canh?.hat.find(x=>x.id===hid);
    if (!h || !['Na','Cl'].includes(h.el)) return false;
    if (canh.k4?.dd) {ion=h.id;return true;}
    if (canh.k5 && A.tan.slice(-2).some(x=>x.id===hid)) {theo=h.el;tan();return true;}
    return false;
  }
  function ve(c) {
    ketQua.hidden=!(c.capId && c.giay>=2.8);
    if(!ketQua.hidden) {
      const m=MAU_CAP[c.loaiCap], xong=c.ketQua?.t>=1;
      const tieude=c.ketQua ? m.ten : 'Xem '+m.ten.split(' · ')[0]+' →';
      const chu=c.ketQua ? (sach ? m.mota : c.ketQua.chia?.chu || m.mota) : 'Cấu trúc đầy đủ';
      if(ten.textContent!==tieude) ten.textContent=tieude;
      if(moTa.textContent!==chu) moTa.textContent=chu;
      ketQua.classList.toggle('da-hien',!!c.ketQua);
      ketQua.title=xong?'Xem riêng cặp hạt':'Xem cấu trúc đầy đủ';
    }
    const ns=[], an = c.kieu==='vat' && !c.khoanh;
    if (c.k5 && A.tan.length && A.k5do>=1) {
      for (const [el,ten] of [['Cl','Cl⁻'],['Na','Na⁺'],[null,'Toàn cảnh']])
        ns.push(nut(ten,()=>{theo=el; if (el) tan();},theo===el));
    }
    if (c.k4?.dd) for(const [el,ten] of [['Cl','Cl⁻'],['Na','Na⁺']]) {
      ns.push(nut(ten,()=>{ion=c.hat.find(x=>x.el===el).id;},c.hat.some(x=>x.id===ion&&x.el===el)));
    }
    if (c.k3||c.theo) ns.push(nut(c.k3?'Lực':'Tương tác',()=>{luc=!luc;},luc));
    if (c.capId && c.capId!=='NaCl' && d.cap.CH.hien && d.cap.OH.hien) {
      const khac=c.capId==='OH'?'CH':'OH';
      ns.push(nut(A.soCap?'Quay lại':'So với '+(khac==='CH'?'C–H':'O–H'),()=>{
        A.soCap=A.soCap?null:khac;
      },!!A.soCap));
    }
    if (c.cum) ns.push(nut('100 → 400 K',()=>act('day_nhiet')));
    if (tinhThe && d.tt.daBoc) ns.push(nut(gio.doan?.id==='mang'?'Về khối':'Xem cả lượt',()=>{
      if (gio.doan?.id==='mang') gio.dong(); else moMang();
    }));
    if (gio.doan?.id!=='mang' && tinhThe && d.tt.boc==='cat') ['Dọc','Ngang','Trước'].forEach((s,i)=>ns.push(nut(s,()=>{truc=i;},truc===i)));
    if (gio.doan?.id!=='mang' && tinhThe && d.tt.boc==='lop') ns.push(nut('Xoay lớp',()=>{dichGoc+=Math.PI/4;}));
    if(c.capId && c.giay>=2.8) ns.push(nut(c.ketQua?'Cặp hạt':'Kết quả',()=>{
      if(c.ketQua) { gio.tua(1); chiCap=true; } else hienKetQua();
    }));
    if(c.congThuc && (c.giay===0 || c.giay>=3.04)) ns.push(nut('Lớp electron',()=>{xemVo=!xemVo;sach=false;},xemVo&&!sach));
    if(c.congThuc) ns.push(nut('Lewis',()=>{sach=!sach||!!A.cauTao;A.cauTao=false;},sach&&!A.cauTao));
    if (c.congThuc?.some(x=>x.chung)) ns.push(nut('Cấu tạo',()=>{sach=!sach||!A.cauTao;A.cauTao=sach;},sach&&!!A.cauTao));
    const goiY = an?'Chọn dự đoán rồi soi vật thật':tinhThe?'Kéo lớp trên lên để nhấc, kéo xuống để ghép':c.khoanh?.uuTienHat?'Bấm Xếp để xem ba lớp ion ghép lại':c.k5?'Kéo hạt muối vào cốc sau khi dự đoán':c.congThuc?(c.hienVo?'Quan sát electron lớp ngoài cùng':'Quan sát cặp hạt'):'Quan sát mô hình';
    ui.ve({goiY,nutThem:ns});
    if(!sach) A.cauTao=false;
    if (c.suivi || c.theo || c.k1!=null || c.k4?.dd || c.k5 || c.matCat || (lewis && c.congThuc) || c.k3?.cap || (tinhThe && d.tt.boc==='lop')) {
      ui.lopPhu((ctx,w,h)=>veGhiChu(ctx,w,h,c,kinh,view,{ion,luc,lewis:em(lewis),cauTao:A.cauTao}));
    } else ui.lopPhu(null);
  }
  // Chỉ bắt khi nắm đúng lớp. Kéo chỗ trống vẫn xoay máy quay.
  san.addEventListener('pointerdown',e=>{
    if(gio.doan?.id==='mang' || !tinhThe || e.target!==view.canvas || !e.isPrimary || e.button!==0) return;
    const h=MANG.hat.find(x=>x.id===view.hatTai(e)); if(!h) return;
    const n=d.tt.boc==='lop'?d.tt.lop:0, k=MANG.canh-1-h.lop;
    if(k>=SO_LOP_BOC || (k!==n && k!==n-1)) return;
    keo={y:e.clientY,k,cu:k===n-1,bat:false};
    san.setPointerCapture(e.pointerId);e.stopPropagation();
  },true);
  san.addEventListener('pointermove',e=>{
    if(!keo)return;
    const dy=(keo.y-e.clientY)/(keo.cu?-1:1);
    if(!keo.bat && dy<7) return;
    if(!keo.bat) {
      if(!keo.cu) act('boc','lop');
      else batDau('boc','lop');
      keo.bat=true;
    }
    const v=kep(dy/Math.max(65,san.clientHeight*.22));
    gio.tua(keo.cu?1-v:v);
  });
  function tha(e) {
    if(!keo) return;
    const k=keo;keo=null;
    if(!k.bat) {if(e.type==='pointerup') view.chamTai(e);return;}
    if(gio.t>=.48) {if(!gio.chay && gio.t<1)gio.doi();}
    else {
      if(k.k===0) act('boc','khong');
      else {d.tt.lop=k.k;gio.dong();goc=dichGoc=0;}
    }
  }
  // Kính thí nghiệm giữ vật đứng yên. Xoay riêng mô hình sau khi đã
  // nhường thao tác cho bóc lớp, chụm hai ngón và kéo khung phóng.
  if (view.camera) {
    view.canvas.addEventListener('pointerdown', e => {
      if (!canh?.khoanh?.xoay || kinh.phong.z > 1 || !e.isPrimary || e.button !== 0) return;
      xoay = { id:e.pointerId, x:e.clientX, y:e.clientY, ...canh.cam };
      view.canvas.setPointerCapture(e.pointerId);
    });
    view.canvas.addEventListener('pointermove', e => {
      if (xoay?.id !== e.pointerId) return;
      const dx = e.clientX - xoay.x, dy = e.clientY - xoay.y;
      if (Math.hypot(dx,dy) < 6) return;
      gocMay = { yaw:xoay.yaw - dx*.42, pitch:Math.max(-85,Math.min(85,xoay.pitch + dy*.42)) };
    });
    view.canvas.addEventListener('lostpointercapture', () => { xoay = null; });
    view.canvas.addEventListener('pointercancel', () => { xoay = null; });
  }
  san.addEventListener('pointerup',tha);san.addEventListener('pointercancel',tha);
  return { batDau,dong,hienKetQua,buoc,canhTan,chuanBi,ve,bam,gio,moCap,keoCap,moCum,luu,khoiPhuc };
}
