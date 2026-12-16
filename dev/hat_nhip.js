// Bản duyệt riêng dùng cùng dữ liệu bài. t là giây trên thanh tua.
import { canhTinhThe, canhCum, LAN_CAN_TAM } from '../src/lessons/h10_lien_ket_ion/mo_hinh.js';
import { capTheoGio, mangTheoGio, cumTheoGio } from '../src/lessons/h10_lien_ket_ion/chuyen_dong.js';

export const man = [
  ['Na–Cl','Một electron đi đâu?', 'Theo dõi chấm cam từ Na sang Cl.',3.6,[
    [0,'Đưa hai nguyên tử lại gần','Na có một electron ở lớp ngoài cùng.'],
    [1.2,'Dừng ở khoảng cách gần','Chấm cam còn nằm trên lớp ngoài của Na.'],
    [1.6,'Chuyển một electron','Cl nhận đúng chấm cam vừa rời Na.'],
    [2.8,'Quan sát hai ion','Na⁺ còn hai lớp electron. Lớp ngoài của Cl⁻ có tám electron.']]],
  ['C–H','Hai electron gặp nhau ở đâu?', 'Theo dõi một electron của H và một của C.',3.6,[
    [0,'Đưa H lại gần C','H ở bên trái, C ở bên phải.'],
    [1.2,'Nhận diện hai electron','Một chấm cam và một chấm xanh.'],
    [1.6,'Góp chung một cặp','Hai chấm đi theo hai nhánh và cùng ở giữa hai hạt nhân.'],
    [2.8,'So với trung điểm','Cặp electron ở gần giữa, chỉ hơi lệch về C.']]],
  ['O–H','Cặp electron lệch về đâu?', 'So vị trí của cặp electron chung với cảnh C–H.',3.6,[
    [0,'Đưa H lại gần O','Giữ H bên trái như ở cảnh C–H.'],
    [1.2,'Nhận diện hai electron','Mỗi nguyên tử góp một electron.'],
    [1.6,'Góp chung một cặp','Hai chấm cùng dịch về phía O.'],
    [2.8,'Quan sát sự phân cực','O mang một phần điện tích âm, H mang một phần điện tích dương.']]],
  ['Tinh thể NaCl','Ion nào ở sát Na⁺ tâm?', 'Quan sát vị trí ban đầu khi tách từng lớp của khối.',6.4,[
    [0,'Xếp mạng','Các ion trái dấu ở xen kẽ theo ba chiều.'],
    [1.6,'Quan sát khối','Tìm Na⁺ ở giữa khối.'],
    [2.2,'Nhấc lớp trên','Theo dõi Cl⁻ nằm ngay trên Na⁺ tâm.'],
    [3.5,'Nhấc lớp giữa','Tìm Cl⁻ ở lớp đáy, ngay dưới vị trí cũ của Na⁺.'],
    [4.8,'Đối chiếu các vị trí','Các số đánh dấu những ion kề Na⁺ trước khi bóc.']]],
  ['Nước và methane','Cụm nào tách trước?', 'So sánh hai cụm tại cùng nhiệt độ trong mô hình.',7.2,[
    [0,'Giữ ở 100 K','Hai cụm đều còn tập trung.'],
    [0.8,'Tăng đến 200 K','Các phân tử CH₄ tách dần khỏi nhau.'],
    [2.1,'Tăng đến 300 K','H₂O vẫn thành cụm. CH₄ đã tách.'],
    [4.6,'Tăng đến 400 K','Các nét đứt giữa các phân tử nước biến mất.'],
    [6.7,'Nhìn vào từng phân tử','Liên kết O–H và C–H bên trong phân tử vẫn còn.']]]
];
export function canh(i,t) {
  if (i===3) {
    const m=mangTheoGio(t);
    return canhTinhThe({...m,dem:LAN_CAN_TAM.slice(0,m.so)}, {theoLop:true});
  }
  if (i===4) {
    const m=cumTheoGio(t);
    return canhCum({...m,Tmuc:Math.round(m.T)});
  }
  const c=capTheoGio(['NaCl','CH','OH'][i],t);
  delete c.lewis;
  delete c.keo;
  return c;
}
