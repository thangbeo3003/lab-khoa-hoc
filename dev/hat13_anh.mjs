// Dựng ảnh từng mô hình bằng bộ vẽ 2D thật với DOM giả. Không đo bố cục CSS hoặc WebGL.
// Node với @napi-rs/canvas và sharp, có thể đặt NODE_PATH tới thư mục chứa hai thư viện.
import {element,noop} from './hat13_dom.mjs';
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {moi,phuongAn} from '../src/kit/hat/bai/giao_an.js';
const require=createRequire(import.meta.url), {createCanvas}=require('@napi-rs/canvas'), sharp=require('sharp');
const out=process.argv[2]||'../../codex_handoff/HAT_13/qa_mo_hinh';
mkdirSync(out,{recursive:true});
const frames=[], W=542,H=320;
function make(tag){
  if(tag!=='canvas')return element(tag);
  const cv=createCanvas(W,H);
  Object.assign(cv,{nodeType:1,style:{},children:[],addEventListener:noop,setAttribute:noop,tag});
  return cv;
}
Object.assign(globalThis,{window:{},location:new URL('http://127.0.0.1:5183/?mode=2d'),
  document:{head:element('head'),createElement:make,createTextNode:text=>({textContent:text}),querySelectorAll:()=>[]},
  devicePixelRatio:1,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},Image:class{},
  requestAnimationFrame:f=>frames.push(f)});
const {dung}=await import('../src/kit/hat/bai/san.js');
let now=performance.now();
function frame(){now+=50;for(const f of frames.splice(0))f(now)}
const xi=await sharp('assets/flat/vat_den_xi.webp').resize(320).png().toBuffer();
async function svg(xml){
  xml=xml.replace(/<image href="[^"]+vat_den_xi.webp"/,'<image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="data:image/png;base64,'+xi.toString('base64')+'"');
  return sharp(Buffer.from(xml)).resize(W,H,{fit:'contain',background:'#00000000'}).png().toBuffer();
}
const layers=[],cw=315,ch=186;
const alt=process.argv.includes('--views');
const cacGoc={'10-15':['Lewis'],'10-29':[null,'Cấu tạo'],'11-26':['Cấu tạo','Đặc khít'],'12-26':['Mắt xích'],'12-27':['Cầu nối'],'12-31':['Đặc khít','Ẩn khung'],'12-39':['Tách lớp'],'12-50':['Đa diện','Hai hướng Pt–Cl']};
const label=(text,left,top)=>layers.push({input:Buffer.from('<svg width="315" height="30" xmlns="http://www.w3.org/2000/svg"><text x="8" y="22" font-family="Arial" font-weight="bold" font-size="16" fill="#182556">'+text+'</text></svg>'),left,top});
let j=0;
for(const slug of 'h10_cau_hinh_e h10_sigma_pi h10_lien_ket_h h10_octet h11_nitrogen h11_dong_phan h12_saccharose h12_dien_di h12_polymer h12_cao_su h12_mang_kim_loai h12_hop_kim h12_hinh_hoc_phuc'.split(' ')){
 frames.length=0;
 const {bai:b}=await import('../src/lessons/'+slug+'/du_lieu_hat.js');
 const stage=element('div'),shell={state:{data:{}},els:{stage},save:noop,refresh:noop,rerenderPanel:noop};
 const lesson=dung(shell,b),ds=shell.state.data.hat13;
 for(const i of [1,2,3]){
   const m=b.ds[i],chon=i===1?({'CHEM10-15':4,'CHEM12-39':2,'CHEM12-50':2,'CHEM12-31':1,'CHEM11-13':1,'CHEM11-26':1,'CHEM12-27':1}[b.code]??0):i===2&&m.mau?1:0;
   const s=ds[i]={...moi(),phienBan:2,v:m.trenSan?2.6:m.v0??0,chon,thu:(m.mau||[0]).map((_,j)=>j),t:i===3&&m.them?.5:1,xong:true,kiem:true};
   s.dau=s.doan=phuongAn(m,s);
   if(m.dauHieu){s.dauHieu=m.dauHieu.dung;s.lyDo=m.lyDo.dung}
   lesson.enter(i);frame();frame();
   const nom=alt&&cacGoc[b.code.slice(4)]?.[i-1];
   if(nom){
     stage.querySelector('.h13-kieu').children.find(el=>el.textContent===nom).onclick();
     frame();frame();
   }
   const scene=stage.querySelector('.ve'),life=stage.querySelector('.h13-thuc'),pi=stage.querySelector('.h13-pi-ve');
   const inputs=life.hidden?scene.children.filter(c=>c.tag==='canvas').map(cv=>({input:cv.toBuffer('image/png')})):[{input:await svg(life.html)}];
   if(!pi.hidden)inputs.push({input:await svg(pi.html)});
   const png=await sharp({create:{width:W,height:H,channels:3,background:life.hidden?'#e7ebee':'#f9fbff'}}).composite(inputs).png().toBuffer();
   const left=(cw+5)*(i-1),top=(ch+35)*(j%5);
   label(b.code.slice(4)+' · '+(nom||m.ten),left,top);
   layers.push({left,top:top+30,input:await sharp(png).resize(cw,ch).png().toBuffer()});
 }
 j++;
 if(j%5===0||j===13){
   await sharp({create:{width:3*(cw+5),height:(j%5||5)*(ch+35),channels:3,background:'#ffffff'}}).composite(layers).png().toFile(out+(alt?'/goc-':'/anh-')+Math.ceil(j/5)+'.png');
   layers.length=0;
 }
}
console.log('13 bài · 26 cảnh thí nghiệm 2D và 13 cảnh vận dụng SVG · '+out);
