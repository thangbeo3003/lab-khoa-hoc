/* Mọi phép đo diễn ra trong hệ toạ độ của mẫu, trước khi chiếu và phóng.
   thang là mẫu số công khai, dùng cùng giá trị cho hai đối chứng.
   Khi thiếu thang, giữ đơn vị gốc, kể cả đại lượng có dấu. */
export function theoDoi({id,ten,moc,hienTai,thang,donVi,nguon,nhip,le=0}){
  if(!id||!ten||!nguon||![moc,hienTai].every(Number.isFinite))
    throw Error('Thiếu đối tượng, nguồn hoặc giá trị quan sát');
  if(thang!==undefined&&(!Number.isFinite(thang)||thang<=0))
    throw Error('Thang so sánh phải dương');
  if(thang===undefined&&!donVi)throw Error('Cần đơn vị của đại lượng');
  const he=thang===undefined?1:100/thang;
  const giaTri=hienTai*he, banDau=moc*he;
  const so=x=>Number(x.toFixed(le)).toString().replace('.',',');
  return {id,ten,nguon,nhip,giaTri,banDau,chenhLech:giaTri-banDau,
    chu:so(giaTri),chuMoc:so(banDau),donVi:thang===undefined?donVi:'%'};
}

/* Đo dọc trục giữa hai mốc cố định hoặc khoảng cách giữa chúng.
   Không dùng sai khác điểm ảnh của hai hình chiếu làm số liệu. */
export function khoangDo(a,b,truc){
  if(!a||!b||a.length!==b.length||a.length<2||![...a,...b].every(Number.isFinite))
    throw Error('Thiếu mốc đo');
  const d=a.map((v,i)=>b[i]-v);
  if(truc===undefined)return Math.hypot(...d);
  if(!Number.isInteger(truc)||truc<0||truc>=d.length)throw Error('Sai trục đo');
  return d[truc];
}
