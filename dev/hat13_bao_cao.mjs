// Chạy từ app sau khi chạy bộ kiểm thử. Dữ liệu lấy từ chính cấu hình bài.
import {writeFileSync,readFileSync} from 'node:fs';
import {doiSong} from '../src/kit/hat/bai/doi_song.js';
import {cachXem} from '../src/kit/hat/bai/giai_thich.js';
import {hocThuat} from '../src/kit/hat/bai/hoc_thuat.js';
import {moi} from '../src/kit/hat/bai/giao_an.js';
const slugs='h10_cau_hinh_e h10_sigma_pi h10_lien_ket_h h10_octet h11_nitrogen h11_dong_phan h12_saccharose h12_dien_di h12_polymer h12_cao_su h12_mang_kim_loai h12_hop_kim h12_hinh_hoc_phuc'.split(' ');
const folder=new URL('../../../codex_handoff/HAT_13/',import.meta.url);
let html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>13 bài mô hình hạt · Báo cáo theo màn</title><style>
*{box-sizing:border-box}body{margin:auto;max-width:1190px;padding:30px 4%;font:16px/1.5 system-ui,sans-serif;background:#f6f8fc;color:#172642}
h1,h2,p{margin:0 0 .65em}h1{font-size:clamp(26px,4vw,42px);line-height:1.17;letter-spacing:-.04em}
small{font-weight:650;color:#4b5981}main{margin-top:24px}section{border-top:1px solid #c9d1e3;padding:25px 0}
section>div{display:grid;grid-template-columns:48% 1fr;gap:4%;align-items:center}nav{display:flex;gap:7px;flex-wrap:wrap}
a{color:#4031bc;text-underline-offset:3px}nav a{padding:6px 11px;background:#e5e3fe;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600}
nav a:first-child{background:#4c3dda;color:white}img{width:100%;background:#fbfcff;border-radius:13px;border:1px solid #dde3f1}
summary{cursor:pointer;color:#3731a3;font-weight:600;padding:12px 0}li{margin:10px 0}em{font-style:normal;color:#09654c;font-weight:600}b{font-weight:650}
@media(max-width:700px){section>div{display:block}body{font-size:15px}h2{font-size:20px}}</style>
<header><small>LAB KHOA HỌC &nbsp; / &nbsp; HỒ SƠ GIÁO VIÊN &nbsp; / &nbsp; 13.12.2026</small>
<h1>13 bài mô hình hạt</h1>
<p><em>65 màn trong mã</em> · 52 nhiệm vụ có chấm · 13 màn giải thích với 39 cách xem · 6 bài tách vật.</p>
<p>Đã kiểm luồng thao tác bằng bộ điều khiển 2D với giao diện giả lập. Các hình dưới đây kết xuất từ mã minh hoạ. Chưa nghiệm thu trực tiếp 2D và 3D trên trình duyệt, hiệu năng, độ nét hay thao tác học sinh. Mục tiêu đối chiếu theo hồ sơ bài và mục 8b, chưa có duyệt chuyên môn độc lập.</p>
<p>Trang sách theo danh mục Kết nối tri thức. Phần mở rộng được ghi riêng. Bấm tên màn để xem kiến thức và đáp án dành cho người kiểm. Các liên kết mở bài dùng máy chủ cục bộ cổng 5183.</p>
<nav>${['10','11','12'].map(n=>`<a href="#lop${n}">Hoá ${n}</a>`).join('')}</nav></header><main>`;
let khoi;
for(const slug of slugs){
 const dir=new URL('../src/lessons/'+slug+'/',import.meta.url);
 const {bai:b}=await import(new URL('du_lieu_hat.js',dir));
 const {meta}=await import(new URL('giao_an.js',dir));
 const {book}=meta,id=b.code.slice(4),k=id.slice(0,2),m=b.ds[3],nd=hocThuat[b.code];
 const facts=readFileSync(new URL('facts.md',dir),'utf8').split('## Quan sát và vận dụng · 0f').at(-1).trim();
 const url='http://127.0.0.1:5183/index.html?bai='+b.code+'&amp;mode=';
 const s={...moi(),v:2.6,dau:0,t:id==='12-27'?.5:id==='11-26'?.55:1};
 const src=Buffer.from(doiSong(b.code,s,b.ve(3,s),false)).toString('base64');
 const man=(x,i)=>`<li><b>${x.ten}</b> ${nd.man.includes(i)?' · Mở rộng':''}<br>${x.q}<br><em>${x.lam}</em><br>${x.chot}</li>`;
 if(k!==khoi){html+=`<h2 id="lop${k}">Hoá ${k}</h2>`;khoi=k}
 html+=`<section id="bai${id}"><small>${b.code} &nbsp; · &nbsp; Bài ${book.lesson}, tr. ${book.pages} &nbsp; · &nbsp; 5/5 màn ${b.tachLop?' · Có tách vật':''}</small>
 <h2>${b.ten}</h2><div><img alt="${m.ten}" src="data:image/svg+xml;base64,${src}"><article>
 <p><b>Mục tiêu</b><br>${nd.mucTieu}</p><p><b>Vận dụng · ${m.ten}</b><br>${m.hd}</p>
 <nav><a href="${url}3d&amp;buoc=4">Vận dụng 3D</a><a href="${url}2d&amp;buoc=4">Vận dụng 2D</a><a href="${url}3d&amp;buoc=1">Mở đầu</a></nav>
 </article></div>
 <details><summary>Xem 5 màn, kiến thức và giới hạn</summary><ol>
 ${b.ds.slice(0,3).map(man).join('')}<li><b>Giải thích</b> · ${cachXem[id].map(a=>a.ten).join(' / ')}<br>${b.chot}</li>${man(m,3)}</ol>
 <p><b>Kiểm bằng chứng</b> · ${m.dauHieu.q} ${m.dauHieu.chon[m.dauHieu.dung]}. ${m.lyDo.q} ${m.lyDo.chon[m.lyDo.dung]}.</p>
 <p>${facts}</p><p><b>Đọc thêm · ${nd.ten}</b><br>${nd.noiDung} ${m.them?.chot||''}</p>
 <a href="../../lab_khoa_hoc_20261118/app/src/lessons/${slug}/facts.md">Dữ liệu và nguồn</a> · <a href="../../lab_khoa_hoc_20261118/thiet_ke_bai/${b.code}.md">Đề gốc</a></details></section>`;
}
html+='</main></html>';
writeFileSync(new URL('TRANG_THAI_13_BAI.html',folder),html);
// Máy chủ chỉ phục vụ app. Hồ sơ ngoài app vẫn nằm trong bản mở từ thư mục bàn giao.
writeFileSync(new URL('hat13_trang_thai.html',import.meta.url),html
 .replaceAll('../../lab_khoa_hoc_20261118/app/','../')
 .replace(/ · <a href="[^"]+">Đề gốc<\/a>/g,''));
