// BỘ MÁY CHUNG của Luồng 1 (LUONG_1_BAI_HOC.md mục 2.21 đến 2.23): MỘT phòng lab, NHIỀU bàn.
// Mỗi bàn là một bộ thí nghiệm đầy đủ, dựng từ TỦ ĐỒ theo tệp khai của bài (giao_an.js). Bài mới không viết lại gì ở đây.
// Ba lớp: TỦ ĐỒ (hình của từng món + động tác của chính món đó: rót, thả, xúc, châm, làm ấm, rửa)
//         → GIÁO ÁN (món nào lên bàn nào, giữ vai gì trong các việc: chuẩn bị, chọn điều kiện, khởi động, đo, ghi, làm lại)
//         → BỘ MÁY (tệp này: dựng phòng và bàn, vòng sáng cho món đến lượt, hoạt cảnh tay, trạng thái từng bàn, đồng hồ của lần chạy).
// Toạ độ của món tính theo bàn (gốc ở giữa mặt bàn). Đơn vị: 1 = 10 cm.
//
// BẢNG LỆNH B (25/11): giáo án (chem.frame, chem.show, các việc) chỉ được gọi những lệnh dưới đây, KHÔNG chạm vật thể 3D (obj, userData, scale...).
// Bộ máy 2D sau này dựng lại đúng bảng lệnh này là chạy được cùng một tệp giáo án.
//   B.tag(id, chữ)            đổi chữ trên nhãn của món id
//   B.clock(giây)             đặt số trên đồng hồ bấm giây của bàn
//   B.read(id)                đọc lượng đang có trong món đo id (ống đong: mL), 0 nếu chưa có
//   B.gas(id, mL)             đặt lượng khí trong bộ thu khí id (xi-lanh đo khí)
//   B.vessel[id].tint(màu, k, { opacity, rough })  màu dung dịch: k = 0 nước trong, k = 1 đúng màu. opacity, rough là gợi ý riêng của 3D (độ đục, độ nhám), bộ máy 2D được bỏ qua
//   B.vessel[id].solid(k)     phần chất rắn còn lại trong bình, k từ 0 tới 1 (gần 0 thì ẩn hẳn)
//   B.vessel[id].coat(k, màu) lớp kim loại bám lên mẩu rắn trong bình (Cu đỏ phủ đinh Fe), k từ 0 (màu gốc) tới 1 (05/12, E15)
//   B.vessel[id].bubbles = k  độ sủi bọt, k từ 0 tới 1
//   B.vessel[id].look(hex, opacity)  đặt thẳng màu dung dịch theo mã màu chuỗi (ví dụ kết quả look(t).hex của kho hoá học free/tubechem.js)
//   B.switch(id, bật)         bật/tắt một món có công tắc: quạt tủ hút (hood), khoá phễu nhỏ giọt (dropfunnel)
//   B.fizz(id, k)             sủi bọt trong bình cầu, bình rửa khí, cốc (k từ 0 tới 1)
//   B.haze(id, k, hex)        khí có màu đầy trong một món (bình thu khí, cả tủ hút khi khí thoát ra), k từ 0 tới 1
//   B.flow(k, hex)            khí chạy trong các ống dẫn khí của bàn (bàn khai pipes), k từ 0 tới 1
//   B.meter(id, k)            kim đồng hồ khí độc (gasmeter) từ 0 tới 1: dưới 0,4 An toàn, tới 0,75 Cảnh báo, trên nữa Nguy hiểm
//   B.screen(id, cảnh)        cảnh của tivi phản ứng (redoxtv): { a, b, react, products, title, note }, null = chờ chọn
//   B.say(chữ)                hiện một dòng báo ở đỉnh cảnh
//   B.pipe(từ, tới, nối)      hiện hoặc cất đoạn ống dẫn khí giữa hai món (bàn khai pipesOff: true thì ban đầu chưa nối đoạn nào)
//   B.vessel[id].ppt(k, hex)  lớp kết tủa dưới đáy ống (k từ 0 tới 1, 0 = không có)
//   B.home(id, ...)           đặt các món về chỗ cũ ngay
//   B.undo(việc, ...)         bỏ dấu "đã làm" của các việc (để làm lại, ví dụ xếp hạng sai)
//   B.data                    chỗ giáo án tự cất trạng thái của bàn (ống nghiệm của kho hoá học, quạt bật hay tắt...); xoá sạch mỗi lần bàn về đầu
//   B.level, B.st, B.run, B.solo, B.opts   chỉ đọc: mức đang đặt, việc đã làm, lần chạy, chế độ một bình, tuỳ chọn bài học đặt cho bàn (lab.setup)
// KHAI (không phải lệnh):
//   việc 'drop' khai chất rắn được thả bằng solid: { chem, form, size, color, scale, rot } (chem = mã chất trong kho, ví dụ 'Mg'; không có chem thì là đá vôi theo form
//   'vien' | 'vun' ghi ở pieces; size là số hoặc hàm (B) => số; scale, rot = { x, y, z } là gợi ý riêng của 3D). Bộ máy tự dựng, giáo án không gọi hàm dựng hình.
//   bàn khai init(B) (chạy mỗi lần bàn về đầu: đổ sẵn dung dịch vào ống của kho hoá học...), touch(B, id) (chạm món: trả về lời nhắc thì chặn), pipes: [[từ, tới], ...] ống dẫn khí giữa hai món.
//   món khai thêm (26/11): role (một dòng vai trò, hiện khi chạm món), show(B) (món chỉ hiện khi hàm trả về true; tính lại mỗi lần bàn về đầu, theo B.opts.step của bài).
//   guard(B, o) nhận thêm lựa chọn o (ví dụ lọ nào đang được đặt lên kệ). Thứ tự khi việc xong: đánh dấu đã làm, ghi mức (B.level), rồi mới chạy apply.
//   lab.preset chạy xong ngay cả các lần chạy (role 'start'), để dựng lại bàn khi nạp lại trang. lab.on('act', (bàn, việc, k)) báo mỗi việc vừa xong (k = số thứ tự lựa chọn hoặc con số tự chọn); lab.on('rinse', bàn).
//   việc khai thêm: apply(B, o) chạy khi việc xong (gọi kho hoá học, đặt màu, cất kết quả); guard(B) trả về lời nhắc thì chặn việc; free: true làm được cả khi đang chạy;
//   verb mới: 'press' (bấm công tắc), 'drip' (lọ nhỏ giọt tới miệng ống, nhỏ vài giọt: into = [id ống]), 'move' (nhấc món ra chỗ away [x, z] rồi đặt lại), 'none' (không hoạt cảnh).
//   chem.frame trả về { done: true, end: true } thì lần chạy KẾT THÚC hẳn (bàn làm tiếp được, không cần rửa).
//   lab.mode3d = { room, props, overview }: phần chỉ có nghĩa ở 3D (căn phòng ảnh, đồ tạo không khí, khung toàn cảnh). view của bàn và at của món vẫn nằm ở chỗ cũ.
// LUẬT THAO TÁC 26/11 (lab_khoa_hoc_20261118/LUAT_THAO_TAC.md, T1 đến T11, H1 đến H8). Lệnh mới và khai mới, bộ máy 2D theo cùng nghĩa:
//   B.vessel[id].mL(x)        đặt mực dung dịch theo thể tích thật x mL (CABINET.tube.ml = 15 mL ở mức đầy của hình). Không phóng to thể tích (H2): thấy rõ nhờ cận cảnh.
//   món 'dropper' khai opts.pip: true = lọ có ỐNG HÚT rút ra được (lọ đứng yên, chỉ ống hút đi); opts.clear: true = lọ thuỷ tinh trong (dung dịch muối), không có thì lọ nâu.
//   việc verb 'drip' với nguồn là lọ opts.pip (T1, T2): rút ống hút thẳng lên, đưa tới ngay trên miệng ống into[0], thẳng đứng, đầu ống hút cách miệng 0,7 cm, không chạm;
//     nhỏ giọt: số giọt = o.v (việc có range) hoặc count(B) (khai) hoặc n; 5 giọt đầu cách 0,28 s, sau nhanh dần, cả loạt giọt sau giọt 6 gói trong 1 s;
//       mỗi giọt dropMl mL (khai, mặc định 0,05 = DROP_ML của kho); bộ đếm "Tên lọ · 7/20 giọt" cạnh ống; mực ống dâng theo từng giọt; giọt có màu drop (khai, mã màu chuỗi).
//     ml: x (khai) = lấy x mL bằng ống hút, mỗi lần hút drawMl mL (mặc định 1): hút trong lọ, đưa tới, bóp thành dòng nhỏ, bộ đếm "1 mL", "2 mL", trả về lọ, hút lần nữa.
//     during(B, o, k) (khai): gọi mỗi khi lượng trong ống đổi, k từ 0 tới 1, để giáo án đổi màu dần theo kho hoá học (chỉ gọi lệnh B). Xong luôn trả ống hút về ĐÚNG lọ.
//   bàn khai rinse.waste = id cốc thải (món 'beaker', opts.sort để xếp thứ tự vẽ): Làm lại theo T8: đổ dung dịch vào cốc thải (dòng đúng màu, mực cốc thải dâng, màu hoà theo
//     thể tích; cốc thải giữ qua các lần làm lại, sức chứa rinse.wasteMl mặc định 50 mL) → ra vòi, nước máy chảy, hứng rồi đổ đi 2 lần → tráng nước cất bằng bình tia → về giá.
//   bàn khai closeup: true = CẬN CẢNH (H1, H2): lúc ống hút đang làm việc hoặc lúc làm lại, khung tự phóng tới cụm món đang dùng (lọ, ống, đỉnh ống hút; hoặc ống, cốc thải,
//     vòi, bình tia), xong (và hết lần chạy ngắn sau đó) thì lùi về khung chuẩn. Người dùng tự xoay hoặc phóng thì thôi. Chỉ màn từ 900 px (màn hẹp chưa có, xem H8).
//   E21–E23 (05/12, đợt 04): ống 'tube' khai opts.kin: true = ống hàn kín chứa khí: đầu vòm kín, vessel.gas(hex, k, { opacity }) cho khí đầy lòng ống (không dùng mL/tint), Làm lại không đổ, không rửa ống kín;
//     cốc 'beaker' khai opts.da: true hoặc hàm (B) → true/false = có đá nổi ở mặt nước (theo opts.fill); việc 'drip' khai ml là hàm (B) → số mL tính theo bàn lúc làm.
//   món 'rack' và 'sink' khai opts.photo: true = giá gỗ và chậu có vòi theo ảnh assets/flat (H7, cùng bộ đồ với 2D). Món 'beaker' khai opts.h (cỡ cốc), opts.fill (mực ban đầu).
//   E24–E30 (05/12, đợt 05, FINAL_DANG_BAN mục 7): 'beaker' khai opts: { vessel: true, cap } = cốc là bình phản ứng; món mới 'bowl' (bát sứ, 60 mL), 'foamcup' (cốc xốp có nắp, 250 mL),
//     'rod' (đũa thuỷ tinh). Bình miệng rộng: fill = phần THỂ TÍCH của cap, đổi mL bằng B.vessel[id].fillOf(mL). B.temp(id, °C) = số nhiệt kế.
//     verb 'stir': tool (đũa), into hoặc vessel, dur 1,5–4 s; item: id bếp + temp = đưa bình lên bếp rồi khuấy; role 'start' = đũa khuấy suốt lượt (LUAT_THAO_TAC T13).
//     verb 'tip' với tool là 'dish' (đĩa cân, opts.color = màu mẫu): đổ mẫu vào bình. vessel.foam(k, hex) cột xốp dâng, vessel.spatter(k) giọt bắn, B.canhBao(lời | null) dải đỏ cảnh báo.
import * as THREE from 'three';
import { createStage } from './stage.js';
import { makeRoom, makeIsland } from './room.js';
import { QUALITY, PAL, solidMat, liquidMat, canvasTexture } from './materials.js';
let FOAM_BUB_TEX = null;
function foamBubTex() {
  if (FOAM_BUB_TEX || typeof document === 'undefined') return FOAM_BUB_TEX;
  FOAM_BUB_TEX = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      const x = ((i * 53) % 113) + 7, y = ((i * 37) % 113) + 7, r = 3 + (i % 4) * 1.8;
      c.strokeStyle = 'rgba(182,198,214,0.68)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
      c.fillStyle = 'rgba(220,231,242,0.42)'; c.fill();
    }
  });
  FOAM_BUB_TEX.wrapS = FOAM_BUB_TEX.wrapT = THREE.RepeatWrapping; FOAM_BUB_TEX.repeat.set(2, 3);
  return FOAM_BUB_TEX;
}
import { makeFlask, makeTestTube, makeBottle, makeWatchGlass, makeSolid, makeHotplate, makeTube } from './labware.js';
import { makeSchoolRack, makeAlcoholLamp, makeDropperBottle, makeSpatula, makeChemSolid, makeTubeHolder, makeWashBottle, makeBeaker } from './labware2.js';
import { makeTuHutBan } from './tu_hut_3d.js';
import { makeNenB, apBanB, makeBanNoi } from './nen_ban_b.js'; /* E37 (06/12): nền bàn hình B ở 3D = nền 2D */
const E37_TAT = typeof location !== 'undefined' && /[?&]e37=0/.test(location.search);
const E40_TAT = typeof location !== 'undefined' && /[?&]e40=0/.test(location.search); /* E40: 8 món 3D theo ảnh 2D (kho đồ F12); &e40=0 xem khối cũ */
const E39_TAT = typeof location !== 'undefined' && /[?&]e39=0/.test(location.search); /* E39: đèn bàn hình B; &e39=0 xem đèn cũ */
const QS0 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
import { makeHood, makeStand, makeSideFlask, makeDropFunnel, makeGasWash, makeBeakerPhoto, makeGasMeter, makeRedoxTV, makeShelf, makeDropPip, makeRackPhoto, makeSinkPhoto } from './labware_l1.js';
import { makeXPaper, makeTimer, makeFocusRing, makeParticleLens, makeGasSyringe, makeSink, makeThermometer, makePost, makeMeasuringCylinder, makeBalance, makeStool, makeCoatStand, makeTrolley, makeParticleTV } from './labware_l1.js';
import { Bubbles } from './fx.js';
import { makeCocPhanUng, makeBatSu, makeCocXop, makeDiaSu } from './binh_rong.js'; /* E24, E26, E27 (05/12, đợt 05): bình miệng rộng làm bình phản ứng */
import { makeGlassRod } from './labware2.js';
import { makeBuret, makeBuretClamp, makePipette, makePower, makeMeter, makeElectrode, makeWire, makeSaltBridge, makeLed, makeCell, makeIonColumn, makeFruit } from './ho_dung_cu_06.js'; /* 7b (06/12, đợt 06): họ chuẩn độ, mạch điện hoá, món lẻ */
import { chuanHoaViec, dauDay, dayCua, daNoi, chanMachHo, luongChay, lechCau } from './ho_06_chung.js';
import { makeBurner, makeLoop, makeSpectroscope, makeCobalt, makeDeflag, makeGasJar, makeCondenser, makeSepFunnel, makeTrough, makeBinhCat } from './ho_dung_cu_07.js'; /* 7b (06/12, đợt 07): họ ngọn lửa, lắp bộ, chậu Na */
import { taoHo07 } from './ho_07_3d.js';
import { CABINET_NT, taoHoNguyenTu3d } from './ho_nguyen_tu_3d.js'; /* BM_05 (CHEM10-07): họ nguyên tử (Thomson + Rutherford) */
// BỐ CỤC THEO LỚP + CHUẨN CHẤT LIỆU (03/12/2026, DEFINE_SAP_XEP_BAN mục 8, DEFINE_CHAT_LIEU mục 7): bàn có món khai lop thì toạ độ lấy từ xepLop (chung với 2D):
// lớp → z (sau ở mép sau, trước ở mép trước), tầng → y (chai trên kệ đứng ở mặt kệ); kệ hoá chất là khối thật (ke_hoa_chat.js); góc nhìn mặc định nâng 22–28°;
// mặt bàn rộng, sâu theo bộ dụng cụ; mọi khối đặc dựng bằng mã đổi sang vai của vatLieu() (doiChatLieu). Chip: chỉ món dùng ở bước, chai trên kệ một chip mỗi nhóm.
// Bàn không khai lop: như cũ.
import { coLop, xepLop, monDung, coDinh, PHONG_THUC, laBinh, laMonChinh } from './bo_cuc_ban.js';
const E34_TAT = typeof location !== 'undefined' && /[?&]e34=0/.test(location.search);
import { vatLieu, doiChatLieu } from './chat_lieu.js';
import { makeKeHoaChat, KE3 } from './ke_hoa_chat.js';
import { PHONG_MOI, NEN_THAM, NEN_GIAY, PM, apPhongCach, toBanDao, sanGiay, anhSang, hungBong } from './phong_cach_moi.js'; /* làm thử 04/12, chỉ chạy với ?phong-cach=moi */
const Z_LOP = { sau: -2.0, giua: 0.1, truoc: 1.75 }; // đơn vị bàn: tâm mỗi lớp theo chiều sâu (bàn sâu 6, mép trước ở z = 3)
/* đồ đo khai trạm (lớp trước, tram là tên trạm hoặc mảng trạm, trừ cụm rửa) đứng sát mép trước lớp giữa, không ở giữa lớp trước: nhìn chếch 25° thì lớp trước tụt xuống màn,
   đồng hồ cách bình nó đo quá 1,5 bề rộng bình (B3, bàn 2 ở 3D: 30 px > 28,5). 03/12, LOGIC_FINAL_BAN_THI_NGHIEM mục 4 */
const Z_DO = 1.25;

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const ease = (k) => k * k * (3 - 2 * k), lin = (k) => k;
const STONE = 0x8d8676; // đá vôi xám be: trên mặt bàn sáng và trong dung dịch đều thấy rõ
const WATER = new THREE.Color(PAL.water), TMP = new THREE.Color();
const SY = 2.25; // độ cao trục xi-lanh đo khí

// ---------- Món ghép sẵn ----------
// Bộ đo khí của MỘT bình: xi-lanh nằm ngang trên trụ đỡ + nút cao su có ống dẫn. Đặt cùng chỗ với bình. dir = phía xi-lanh chìa ra.
function makeGasRig({ dir = 1 } = {}) {
  const g = new THREE.Group(), dark = solidMat(PAL.metalDark, 0.55);
  const syringe = put(makeGasSyringe({ dir }), dir * 0.45, SY, 0);
  const post = put(makePost({ h: SY + 0.45 }), dir * 1.15, 0, -0.42);
  const arm = put(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.3), dark), dir * 1.15, SY, -0.28);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.026, 10, 28), dark); ring.rotation.y = Math.PI / 2; put(ring, dir * 1.15, SY, 0);
  const P = V3(dir * 0.13, SY, 0), plug = put(new THREE.Group(), P.x, P.y, P.z); // nút + ống dẫn xoay quanh đầu vòi xi-lanh để mở miệng bình
  const stopper = put(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 28), solidMat(PAL.rubber, 0.85)), -P.x, 1.49 - SY, 0); stopper.castShadow = true;
  plug.add(stopper, makeTube([[0, 1.58], [0, SY - 0.34], [dir * 0.04, SY - 0.1], [dir * 0.13, SY]].map(([x, y]) => [x - P.x, y - P.y, 0]), 0.028));
  g.add(syringe, post, arm, ring, plug);
  g.userData = { setVolume: syringe.userData.setVolume, setOpen: (k) => { plug.rotation.z = dir * 0.8 * k; g.userData.open = k; }, open: 0 };
  return g;
}
// Kẹp gỗ giữ một ống nghiệm thẳng đứng phía trên đèn cồn, cán kẹp gác lên trụ đỡ phía sau. y = độ cao chỗ kẹp.
function makeClamp({ y = 2.55 } = {}) {
  const g = new THREE.Group(), holder = makeTubeHolder(), wrap = new THREE.Group();
  holder.rotation.x = Math.PI / 2; wrap.rotation.y = Math.PI / 2; wrap.position.y = y; wrap.add(holder);
  g.add(put(makePost({ h: y + 0.45 }), 0.22, 0, -1.0), wrap, put(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.12), solidMat(PAL.metalDark, 0.55)), 0.1, y, -1.0));
  return g;
}
/* Cốc thuỷ tinh khối thật (makeBeaker) có cùng lệnh với cốc ảnh (makeBeakerPhoto) để làm CỐC THẢI của chuỗi rửa T8: top, setLevel(k phần chiều cao), setColor(màu) */
function makeBeakerKhoi({ h = 0.85, fill = 0 } = {}) {
  const max = 250, b = makeBeaker({ r: h * 0.36, h, max }), U = b.userData;
  U.top = h; U.setLevel = (k) => U.setVolume(Math.max(0, ((k * h - 0.035) / (0.76 * h)) * max)); U.setColor = (c) => { U.liquid.material.color.set(c); };
  if (fill) U.setLevel(fill);
  return b;
}
/* Kẹp gắp (panh) thép (03/12, LUAT_THAO_TAC T5: hạt, dây, thanh lấy bằng kẹp; cùng dáng ảnh tongs của 2D): hai càng mảnh, ĐẦU GẮP ở gốc toạ độ của món.
   Nghỉ thì nằm ngang trên mặt bàn (càng chĩa sang trái); setUp(true) dựng thẳng, đầu gắp chúc xuống để gắp và thả. */
function makeTongs({ L = 1.4 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), m = solidMat(0xb9c0c8, 0.32, { metalness: 0.75 });
  [-1, 1].forEach((s) => { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, L, 0.03), m); arm.position.set(s * 0.03, L / 2, 0); arm.rotation.z = -s * 0.025; arm.castShadow = true; body.add(arm); });
  const setUp = (on) => { body.rotation.z = on ? 0 : Math.PI / 2; body.position.set(on ? 0 : L / 2, on ? 0 : 0.03, 0); g.userData.up = !!on; };
  g.add(body); g.userData = { L, setUp, up: false }; setUp(false);
  return g;
}
/* E25 (05/12, đợt 05): đũa thuỷ tinh 20 cm. Nghỉ thì nằm ngang trên bàn (đầu đũa ở gốc món, thân chạy về +x); setUp(true) dựng thẳng, ĐẦU DƯỚI ở gốc món để khuấy */
function makeDua({ L = 2.0 } = {}) {
  const g = new THREE.Group(), r = makeGlassRod({ L, r: 0.03 });
  const setUp = (on) => { r.rotation.z = on ? 0 : -Math.PI / 2; r.position.set(on ? 0 : -L / 2, on ? 0 : 0.03, 0); g.userData.up = !!on; };
  g.add(r); g.userData = { L, setUp, up: false }; setUp(false);
  return g;
}
// Mặt kính đồng hồ có sẵn chất rắn: form = 'vien' | 'vun' (đá vôi) hoặc chem = mã chất trong kho (ví dụ 'Mg'), n = số mẩu.
function makeDish({ form = null, chem = null, n = 1, color = null, makeSample = makeSolid } = {}) { /* color (E29, 05/12): màu chất rắn vun (tinh thể muối trắng…), mặc định đá vôi */
  const d = E40_TAT ? makeWatchGlass() : makeDiaSu(), U = d.userData; /* E40: đĩa sứ như ảnh 2D (&e40=0 xem mặt kính cũ) */
  U.setContent = (on) => {
    U.holder.clear(); if (!on) return;
    if (form) U.holder.add(makeSample(form, { color: color ?? STONE }));
    if (chem) for (let i = 0; i < n; i++) { const m = makeChemSolid(chem); m.position.set((i - (n - 1) / 2) * 0.2, 0, (i % 2) * 0.12 - 0.06); m.rotation.y = 0.3 + i * 0.7; U.holder.add(m); }
  };
  U.setContent(true);
  return d;
}

// ---------- TỦ ĐỒ ----------
// make: dựng hình. r: bán kính vòng sáng dưới chân món (có r = chạm được). top: độ cao đặt nhãn. vessel: món chứa phản ứng.
import { applyGlassLook } from './glasslook.js';
export const CABINET = {
  flask: { make: (o) => makeFlask(o), r: 0.6, top: 1.5, vessel: true },
  tube: { make: () => makeTestTube({ h: 1.6, r: 0.08 }), r: 0.34, top: 1.66, vessel: true, ml: 15 }, // ml: số mL khi dung dịch tới mức đầy của hình (lòng ống Ø 14 mm: 1 mL cao 6,5 mm)
  bottle: { make: (o) => makeBottle(o), r: 0.5, top: 1.3 },
  jar: { make: (o) => makeBottle({ h: 0.8, r: 0.33, fill: 0.5, wide: true, contentOpacity: 1, ...o }), r: 0.48, top: 1.05 },
  dropper: { make: (o) => (o.pip ? makeDropPip(o) : makeDropperBottle(o)), r: 0.42, top: 1.05 }, // opts.pip: lọ có ống hút rút ra được (luật thao tác T1, T2); opts.clear: lọ thuỷ tinh trong
  dish: { make: (o) => makeDish(o), r: 0.55, top: 0.26 },
  spatula: { make: () => makeSpatula(), r: 0.42, top: 0.2 },
  tongs: { make: (o) => makeTongs(o), r: 0.42, top: 0.25 }, // kẹp gắp: việc 'drop' khai tool = id kẹp thì gắp từng mẩu (T5)
  lamp: { make: () => makeAlcoholLamp(), r: 0.5, top: 1.3 },
  hotplate: { make: () => { const p = makeHotplate(); p.scale.setScalar(0.7); return p; }, r: 0.95, top: 0.5 },
  timer: { make: () => makeTimer(), r: 0.5, top: 0.58 },
  sink: { make: (o) => (o.photo ? makeSinkPhoto(o) : makeSink(o)), r: 0.95, top: 1.9 }, // opts.photo: chậu và vòi theo ảnh assets/flat (như 2D)
  wash: { make: () => makeWashBottle(), r: 0.42, top: 1.72 }, // bình tia nước cất: tráng dụng cụ sau khi rửa
  cylinder: { make: (o) => makeMeasuringCylinder({ r: 0.15, h: 2.1, max: 100, ...o }), r: 0.42, top: 2.15 }, // ống đong 100 mL
  balance: { make: (o) => makeBalance(o), r: 0.82, top: 0.42 }, // cân điện tử (opts.digits: số chữ số thập phân)
  xpaper: { make: (o) => makeXPaper(o) },
  rack: { make: (o) => (o.photo ? makeRackPhoto(o) : makeSchoolRack()) }, // opts.photo: giá gỗ theo ảnh assets/flat (như 2D)
  thermo: { make: (o) => makeThermometer(o) },
  gasrig: { make: (o) => makeGasRig(o), top: SY + 0.27 },
  clamp: { make: (o) => makeClamp(o) },
  lens: { make: (o) => makeParticleLens(o), tick: true, top: 3.7 },
  tv: { make: (o) => makeParticleTV(o), tick: true, top: 3.6 }, // tivi treo tường chiếu mô hình hạt
  // thêm 26/11 cho bài Nhóm halogen (đồ thuỷ tinh dùng ảnh assets/flat, xem labware_l1.js)
  hood: { make: (o) => makeHood(o), r: 0.6, top: 5.9, tick: true }, // tủ hút: chạm để bật/tắt quạt
  stand: { make: (o) => makeStand(o) },
  sideflask: { make: (o) => (o.vessel ? makeBinhCat(o) : makeSideFlask(o)), r: 0.5, top: 1.5, tick: true, vopt: true, cap: 250 }, // bình cầu có nhánh (chạm được: nối ống). 7b đợt 07: opts.vessel = bình cất có mực (cap mL), opts.voiNhon = đầu nhánh vuốt nhọn
  dropfunnel: { make: (o) => makeDropFunnel(o), r: 0.36, top: 1.4, tick: true }, // phễu nhỏ giọt: chạm để mở/khoá
  gaswash: { make: (o) => makeGasWash(o), r: 0.42, top: 1.2, tick: true }, // bình rửa khí (chạm được: nối ống)
  beaker: { make: (o) => (o.vessel ? makeCocPhanUng(o) : o.khoi ? makeBeakerKhoi(o) : makeBeakerPhoto(o)), r: 0.5, top: 0.95, tick: true, cap: 250 }, /* E24 (05/12): opts.vessel = cốc là bình phản ứng (B.vessel, rót, màu, bọt, cắm nhiệt kế), sức chứa opts.cap mL (mặc định 250) */ // cốc. opts.khoi (03/12, bàn theo lớp: khối thật, không tấm ảnh): cốc thuỷ tinh dựng bằng mã, cùng lệnh setLevel/setColor của cốc thải
  gasmeter: { make: (o) => makeGasMeter(o), top: 1.8 }, // đồng hồ khí độc trong phòng
  redoxtv: { make: (o) => makeRedoxTV(o), tick: true, top: 3.6 }, // tivi chiếu một cặp chất gặp nhau
  shelf: { make: (o) => makeShelf(o), top: 0.3 }, // kệ xếp hạng 3 ô (sáng lime khi xếp đúng: B.switch)
  ke: { make: (o) => makeKeHoaChat(o), top: 5 },
  /* 05/12 đợt 05 (FINAL E24–E28): bát sứ, cốc xốp có nắp là bình phản ứng miệng rộng (sức chứa opts.cap mL); đũa thuỷ tinh nằm ngang trên bàn lúc nghỉ, động tác 'stir' */
  bowl: { make: (o) => makeBatSu(o), r: 0.5, top: 0.45, vessel: true, cap: 60 },
  foamcup: { make: (o) => makeCocXop(o), r: 0.48, top: 1.15, vessel: true, cap: 250 },
  rod: { make: () => makeDua(), r: 0.4, top: 0.2 },
  /* 7b (06/12, đợt 06, FINAL 7b.2): G1 chuẩn độ, G2 mạch điện hoá, G5 món lẻ (kit/ho_dung_cu_06.js) */
  buret: { make: (o) => makeBuret(o), r: 0.26, top: 4.6, vessel: true, cap: 25 },
  pipette: { make: (o) => makePipette(o), r: 0.42, top: 0.35 },
  power: { make: (o) => makePower(o), r: 0.95, top: 1.2 },
  meter: { make: (o) => makeMeter(o), r: 0.7, top: 1.5 },
  electrode: { make: (o) => makeElectrode(o), r: 0.22, top: 1.3, tick: true },
  wire: { make: (o) => makeWire(o) },
  saltbridge: { make: () => makeSaltBridge(), r: 0.3, top: 0.22 },
  led: { make: () => makeLed(), r: 0.3, top: 0.5 },
  cell: { make: (o) => makeCell(o), r: 0.55, top: 1.2, vessel: true, cap: 250 },
  ioncolumn: { make: (o) => makeIonColumn(o), r: 0.3, top: 3.1, vessel: true, cap: 50 },
  fruit: { make: () => makeFruit(), r: 0.5, top: 0.62 },
  /* 7b (06/12, đợt 07, FINAL 7b.2): G3 ngọn lửa, G4 lắp bộ, G5 chậu (kit/ho_dung_cu_07.js, động tác ở kit/ho_07_3d.js) */
  burner: { make: (o) => makeBurner(o), r: 0.45, top: 1.75, tick: true },
  loop: { make: (o) => makeLoop(o), r: 0.45, top: 0.25 },
  spectroscope: { make: () => makeSpectroscope(), r: 0.5, top: 0.35 },
  cobalt: { make: () => makeCobalt(), r: 0.32, top: 0.63 },
  deflag: { make: () => makeDeflag(), r: 0.45, top: 0.45, tick: true },
  gasjar: { make: (o) => makeGasJar(o), r: 0.48, top: 1.2 },
  condenser: { make: (o) => makeCondenser(o), r: 0.5, top: 0.45, tick: true },
  sepfunnel: { make: (o) => makeSepFunnel(o), r: 0.4, top: 3.5, vessel: true, cap: 125 },
  trough: { make: (o) => makeTrough(o), r: 1.15, top: 1.0, vessel: true, cap: 500 }, // 03/12: kệ hoá chất ở mép sau bàn theo lớp (dựng lại theo bề ngang khi xếp bàn)
};
Object.assign(CABINET, CABINET_NT); /* BM_05: 6 món họ nguyên tử (kit/ho_nguyen_tu_3d.js) */

// ĐỒ TẠO KHÔNG KHÍ: đặt quanh phòng, không chạm được, không thuộc bàn nào (giáo án khai ở mode3d.props = [{ kind, at: [x, z], ry }]).
export const PROPS = { stool: makeStool, coatstand: makeCoatStand, trolley: makeTrolley };
const FLOOR_Y = -9; // độ cao sàn so với mặt bàn (room.js)

// Chuỗi động tác chạy theo thời gian của khung hình (không dùng hẹn giờ). flush(): làm xong ngay phần còn lại.
function makeSeq() {
  let q = null;
  const api = {
    play(steps, onDone) { q = { steps, i: 0, t: 0, onDone }; if (steps[0].start) steps[0].start(); },
    tick(dt) {
      while (q) {
        const st = q.steps[q.i]; q.t += dt;
        const k = Math.min(1, q.t / st.dur); if (st.fn) st.fn((st.ease || ease)(k));
        if (k < 1) break;
        dt = q.t - st.dur; q.i++; q.t = 0;
        if (q.i >= q.steps.length) { const d = q.onDone; q = null; if (d) d(); break; }
        if (q.steps[q.i].start) q.steps[q.i].start();
      }
    },
    flush() { let n = 0; while (q && n++ < 50) api.tick(1e3); },
    busy: () => !!q,
  };
  return api;
}

export function createLab(host, decl) {
  /* E41 (06/12): hộp thân món = mọi mesh TRỪ bóng đổ (userData.bong, kit/materials.js contactShadow) và phần bối cảnh noFit; Box3.setFromObject tính cả bóng */
  const BT = new THREE.Box3();
  const hopThan = (obj, out) => { out.makeEmpty(); obj.updateWorldMatrix(true, true); obj.traverse((o) => { if (!o.isMesh || o.userData.bong || o.userData.noFit) return; BT.makeEmpty().expandByObject(o, false); /* như setFromObject cũ (kể cả phần đang ẩn), chỉ bỏ bóng */ if (!BT.isEmpty()) out.union(BT); }); if (out.isEmpty()) out.setFromObject(obj); return out; };
  QUALITY.fresnel = true; QUALITY.edge = true; // thuỷ tinh: giữa thân trong, mép đậm
  const M3 = decl.mode3d || decl; // phần chỉ có nghĩa ở 3D (room, props, overview); giáo án cũ khai thẳng ở decl vẫn đọc được
  const stage = createStage(host, { leader: true, oversample: decl.oversample ?? 1.75, smooth: true, maxRatio: 1.75 }), { scene } = stage; // vẽ dày gấp 1,75 lần điểm ảnh thật: thuỷ tinh nét hơn, bớt lấp lánh
  const WALL = decl.wall ?? 0x768297, TOP = (M3.room && M3.room.top) ?? decl.top ?? 0x929dab; // nền tối hơn dụng cụ một bậc (chủ 19/11)
  scene.background.set(WALL);
  // mode3d.room = { photo: thư mục ảnh bốn bức tường } thì phòng dùng ảnh phòng lab thật (như bản 1); không khai thì phòng trơn.
  const ROOM = M3.room || {}, room = makeRoom({ kind: 'plain', wall: WALL, photo: ROOM.photo || null, hd: !stage.mobile });
  scene.add(room);
  if (PHONG_MOI) { room.visible = false; const yG = NEN_GIAY ? -0.004 : -0.32; scene.add(sanGiay(yG - 0.002), hungBong(yG)); anhSang(scene); } /* giấy ngay dưới đồ (chuẩn #plant) hoặc dưới tấm thảm (&nen=tham) */ /* phong cách mới: không phòng, sàn giấy kem có lưới */
  // Tường ảnh hơi tối lại khi áp sát một bàn, để dụng cụ thuỷ tinh nổi lên trên nền nhiều chi tiết
  const wallMats = []; if (ROOM.photo) room.traverse((o) => { if (o.material && o.material.isMeshBasicMaterial && o.material.map) wallMats.push(o.material); });
  let wallK = 1;
  stage.setEnvironment('./assets/env/pano_lab.jpg');

  const benches = {}, list = [], updaters = [], cb = {};
  const FIT = { on: false, pend: 0, moved: false, sig: '', ref: 0, pts: [], ext: [], age: 9, key: '', slow: 0, cam: new THREE.PerspectiveCamera(), last: V3(), ctr: V3(), g: null, drag: false, hold: 0 };
  let active = null, names = true, hands = true, handsMsg = '', tagFocus = false, tagT = 0;
  const say = (t) => { if (cb.say) cb.say(t); };
  /* E30 (05/12, đợt 05 CHEM11-03): dải cảnh báo an toàn ĐỎ đè lên đầu cảnh (thao tác sai nguy hiểm, kèm hướng dẫn sơ cứu). Giáo án gọi B.canhBao(chữ); Làm lại tự ẩn */
  let cbEl = null;
  const canhBao = (t) => { if (!t) { if (cbEl) cbEl.hidden = true; return; } if (!cbEl) { cbEl = document.createElement('div'); cbEl.className = 'lk-canhbao'; cbEl.setAttribute('role', 'alert'); Object.assign(cbEl.style, { position: 'absolute', left: '50%', top: '10px', transform: 'translateX(-50%)', maxWidth: 'min(92%, 640px)', background: '#c62828', color: '#fff', font: '600 14px/1.4 "IBM Plex Sans", system-ui, sans-serif', padding: '8px 14px', borderRadius: '8px', boxShadow: '0 4px 14px rgba(0,0,0,.25)', zIndex: 5, pointerEvents: 'none', whiteSpace: 'pre-line', textAlign: 'center' }); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(cbEl); } cbEl.textContent = t; cbEl.hidden = false; };
  const emit = (B) => { syncRings(B); if (B.lop) syncTags(B); if (B.d.chem && B.d.chem.show) B.d.chem.show(B); if (cb.change) cb.change(B.id); };

  // ---------- Món chứa phản ứng (bình, ống nghiệm) ----------
  function makeVessel(item) {
    const o = item.obj, U = o.userData, flask = item.kind === 'flask', liquid = U.liquid;
    const kin = !flask && !!(item.spec.opts || {}).kin, rong = !!U.hOfFill, flaskVol = flask && !!(item.spec.opts && (item.spec.opts.cap || item.spec.opts.ml)), isTube = item.kind === 'tube' && !kin; /* rong (E24): bình miệng rộng (binh_rong.js); flaskVol (BM_06 M02c): bình tam giác khai cap tính mực thật theo hình nón cụt; isTube (BM_06 M03): ống nghiệm đồng bộ chiều cao mL với 2D nhưng giữ setFill(1) = 0,62 cho prefill */ /* E21 (05/12, đề 11-01): ống hàn kín chứa khí */
    if (!flask) U.setLevel(kin ? U.h - 0.03 : U.fullLevel ?? 0.62);
    const level = flaskVol ? U.hOfFrac(1) : U.level, H = flask ? U.H : U.h, R = flask ? U.RN : U.r;
    liquid.material.transparent = true; liquid.renderOrder = 3;
    const solids = new THREE.Group(); solids.position.y = flask ? 0.055 : rong ? U.y0 + 0.01 : 0.12; o.add(solids);
    const pptM = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.82, R * 0.6, flask ? 0.08 : 0.16, 20), solidMat(0x2f2a33, 0.9)); pptM.geometry.translate(0, (flask ? 0.08 : 0.16) / 2, 0); pptM.position.y = flask ? 0.05 : 0.07; pptM.visible = false; pptM.renderOrder = 4; o.add(pptM);
    const powder = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.035, 24), solidMat(0x1c1c1e, 1)); powder.position.y = rong ? U.y0 + 0.02 : 0.065; powder.visible = false; o.add(powder);
    /* 05/12 (LF 5.23): lớp trên của ống HAI LỚP (chỉ ống nghiệm), trụ chất lỏng riêng nối tiếp lớp dưới; baseC giữ màu lớp dưới do tint/look đặt */
    /* review 05/12: lớp trên vẽ SAU lớp dưới (renderOrder 3.5), dựng theo lòng ống (đáy tròn tâm y = R, bán kính trong R − 0,012) nên không nhô khỏi thành ống khi ít chất lỏng */
    const rIn = rong ? (y) => Math.max(0.002, U.rAt(y) - 0.002) : (y) => { const rr = R - 0.012, d = R - y; return d > 0 ? Math.sqrt(Math.max(0, rr * rr - d * d)) : rr; };
    const hOf = (k) => (flaskVol ? U.hOfFrac(k) : rong ? U.hOfFill(k) : isTube ? 0.05 + (level - 0.05) * k : level * k); /* độ cao mặt chất lỏng (đơn vị bàn, từ gốc món) ứng phần fill k */
    const topM = flask ? null : new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.5)); if (topM) { topM.visible = false; topM.renderOrder = 3.5; o.add(topM); }
    let topY = [-1, -1]; const topGeo = (y0, y1) => { if (Math.abs(y0 - topY[0]) < 1e-4 && Math.abs(y1 - topY[1]) < 1e-4) return; topY = [y0, y1]; const p = [new THREE.Vector2(0, y0)]; for (let i = 0; i <= 10; i++) { const y = y0 + ((y1 - y0) * i) / 10; p.push(new THREE.Vector2(Math.max(0.002, rIn(y)), y)); } p.push(new THREE.Vector2(0, y1)); topM.geometry.dispose(); topM.geometry = new THREE.LatheGeometry(p, 24); };
    /* vạch ranh giới hai lớp: VÒNG mảnh sát thành ống như đường kẻ 2D (đĩa đặc sẽ che màu lớp trên) */
    const edgeM = topM ? new THREE.Mesh(new THREE.TorusGeometry(R - 0.014, 0.0035, 6, 32), liquidMat(PAL.water, 0.7)) : null; if (edgeM) { edgeM.geometry.rotateX(Math.PI / 2); edgeM.visible = false; edgeM.renderOrder = 4; o.add(edgeM); }
    /* giọt nhũ tương lúc lắc (LF 5.23b, như 2D): 14 hạt hai màu, hiện theo mixK */
    const drops = topM ? new THREE.Group() : null, dropG = new THREE.SphereGeometry(0.011, 8, 6), dropT = liquidMat(PAL.water, 0), dropB = liquidMat(PAL.water, 0);
    if (drops) { for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(dropG, i % 2 ? dropT : dropB); m.userData.f = [((i * 0.6180339) % 1), ((i * 0.7548776) % 1) * Math.PI * 2, 0.35 + 0.55 * ((i * 0.5698403) % 1)]; drops.add(m); } drops.visible = false; drops.renderOrder = 5; o.add(drops); }
    const baseC = new THREE.Color(PAL.water), topC = new THREE.Color(PAL.water), mixC = new THREE.Color(), DUST0 = flask ? 1 : Math.min(1, ((rong ? U.rAt(U.y0 + 0.02) : R) - 0.015) / 0.24);
    const n = flask ? 54 : 24, bub = new Bubbles(stage.mobile ? Math.round(n * 0.6) : n, flask ? { y0: 0.08, y1: level - 0.01, radius: U.rAt } : rong ? { y0: U.y0 + 0.02, y1: level - 0.01, radius: (y) => U.rAt(y) * 0.75 } : { y0: 0.12, y1: level - 0.01, radius: () => R * 0.75 }, { size: flask ? 0.03 : 0.016 });
    bub.mesh.renderOrder = 5; bub.mesh.material.opacity = 0.95; o.add(bub.mesh);
    if (kin) { const gM = new THREE.MeshPhysicalMaterial({ color: 0xd3e3e8, transparent: true, opacity: 0.35, roughness: 0.05, transmission: 0.6, thickness: 0.01, depthWrite: false }), cap = new THREE.Mesh(new THREE.SphereGeometry(R + 0.006, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), gM), nib = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), gM); cap.scale.y = 0.9; cap.position.y = H - 0.025; nib.position.y = H - 0.025 + (R + 0.006) * 0.9 + 0.01; cap.renderOrder = nib.renderOrder = 6; o.add(cap, nib); } /* E21: vòm thuỷ tinh kín + núm hàn trên miệng ống */
    /* E30 (05/12, đợt 05 CHEM11-03): CỘT XỐP (than đường phồng) foam(k, màu): khối xốp đen sần dâng từ đáy, k = 1 cao 1,15 lần thân bình (trồi khỏi miệng);
       SÔI BẮN spatter(k): giọt bắn khỏi mặt thoáng (k từ 0 tới 1 là độ dữ). Cả hai về 0 khi clear() (Làm lại) */
    const fY0 = rong ? U.y0 : flask ? 0.06 : 0.12, fR = (rong ? U.rAt(U.y0 + 0.05) : flask ? U.RN || R : R) * 0.9, fGeo = new THREE.CylinderGeometry(fR * 0.95, fR, 1, 28, 10);
    { const p = fGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), n = 1 + 0.045 * Math.sin(a * 5 + y * 9) + 0.03 * Math.sin(a * 11 - y * 17); p.setX(i, x * n); p.setZ(i, z * n); if (y > 0.49) p.setY(i, y + 0.018 * Math.sin(a * 3) + 0.014 * Math.cos(a * 7)); } fGeo.translate(0, 0.5, 0); fGeo.computeVertexNormals(); }
    const foamM = new THREE.Mesh(fGeo, solidMat(0x1c1d21, 0.92)); foamM.position.y = fY0; foamM.visible = false; foamM.castShadow = true; foamM.renderOrder = 4.2; o.add(foamM);
    const foamRing = new THREE.Mesh(new THREE.TorusGeometry(fR * 0.97, 0.0045, 6, 28), liquidMat(0x7c98ad, 0.72)); foamRing.geometry.rotateX(Math.PI / 2); foamRing.visible = false; foamRing.renderOrder = 4.3; o.add(foamRing);
    const spl = new THREE.Group(), splG = new THREE.SphereGeometry(0.018, 8, 6), splM = liquidMat(0xe8f0f4, 0.85); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(splG, splM); m.userData.f = [(i * 0.618) % 1, (i * 0.754) % 1, (i * 0.57) % 1]; spl.add(m); } spl.visible = false; spl.renderOrder = 5; o.add(spl);
    let splK = 0, splT = 0;
    const syncFoam = () => {
      const kk = v.foamK || 0; foamM.visible = kk > 0.005; if (!foamM.visible) { foamRing.visible = false; return; }
      const tuDay = !!(v.foamOpts && v.foamOpts.tuDay) || !!v.coBotDay || powder.visible; /* BM_04 (mục 9) + BM_06 (M04): bọt nổi từ mặt thoáng chất lỏng lên; ca cột xốp từ bột đáy (E30 than hoá đường) giữ dâng từ đáy kể cả khi bột đã hoá than hết */
      const wantMap = tuDay ? null : foamBubTex();
      if (foamM.material.map !== wantMap) { foamM.material.map = wantMap; foamM.material.needsUpdate = true; }
      const yS = tuDay ? fY0 : (v.fill > 0.01 ? hOf(v.fill) : fY0), span = tuDay ? H * 1.15 - fY0 : Math.max(0.05, H * 0.96 - yS);
      const rS = !tuDay && rong ? clamp((rIn(Math.min(H * 0.92, yS + 0.02)) * 0.92) / Math.max(0.02, fR), 0.4, 1.8) : 1;
      foamM.position.y = yS; foamM.scale.set(rS, Math.max(0.001, kk * span), rS);
      foamRing.visible = !tuDay && v.fill > 0.01; if (foamRing.visible) { foamRing.position.y = yS; foamRing.scale.set(rS, rS, 1); }
    };
    const v = {
      item, o, liquid, solids, powder, H, R, level, fill: 0, klr: 1, alkali07: false, bubbles: 0, foamK: 0, foamOpts: null,
      topK: 0, topA: 0.5, mixK: 0, baseR: 0.05,
      setFill(k) {
        v.fill = k; liquid.visible = k > 0.01;
        const kb = v.topK > 0 ? k * (1 - v.topK) : k; /* có lớp trên: lớp dưới chỉ tới ranh giới */
        if (flaskVol && U.fillToHeightFlask) { liquid.scale.y = 1; U.fillToHeightFlask(hOf(kb)); }
        else if (U.fillToHeight && !kin) { liquid.scale.y = 1; U.fillToHeight(hOf(kb)); }
        else liquid.scale.y = Math.max(kb, 0.01);
        if (topM) { topM.visible = v.topK > 0 && k > 0.01; if (topM.visible) topGeo(hOf(kb), hOf(k)); edgeM.position.y = hOf(kb); edgeM.scale.set(Math.max(0.05, rIn(hOf(kb))) / (R - 0.012), 1, Math.max(0.05, rIn(hOf(kb))) / (R - 0.012)); edgeM.visible = topM.visible && v.mixK < 0.95; }
        if (v.foamK > 0.005) syncFoam();
      },
      /* tô lại hai lớp theo mix: 0 tách rõ, 1 trộn đục (cả hai về màu trộn theo tỉ lệ thể tích, đục hơn) */
      paint() {
        if (!topM || !v.topK) { if (drops) drops.visible = false; return; }
        mixC.copy(baseC).lerp(topC, v.topK); const m = liquid.material, t = topM.material; m.color.copy(baseC).lerp(mixC, v.mixK); t.color.copy(topC).lerp(mixC, v.mixK); t.opacity = Math.min(0.92, v.topA + 0.12 * v.mixK); m.roughness = t.roughness = v.baseR + (0.4 - v.baseR) * v.mixK; edgeM.material.color.copy(baseC).multiplyScalar(0.72); edgeM.material.opacity = 0.7 * (1 - v.mixK); edgeM.visible = topM.visible && v.mixK < 0.95;
        drops.visible = topM.visible && v.mixK > 0.04; if (!drops.visible) return;
        dropT.color.copy(topC); dropB.color.copy(baseC).multiplyScalar(0.85); dropT.opacity = dropB.opacity = 0.9 * Math.min(1, v.mixK * 1.5);
        const yT = hOf(v.fill), y0 = rong ? U.y0 + (yT - U.y0) * 0.3 : Math.min(yT * 0.5, R * 0.6); drops.children.forEach((d) => { const [fy, a, fr] = d.userData.f, y = y0 + (yT - y0 - 0.012) * fy, r = rIn(y) * fr * 0.8; d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.setScalar(0.6 + 0.4 * v.mixK); });
      },
      layer(k, hex, opacity = 0.5) {
        if (!topM) { console.error('layer(): bình cầu chưa có hai lớp ở 3D (LF 5.23); chỉ dùng cho ống nghiệm'); return; }
        v.topK = k > 0.001 ? Math.min(0.95, k) : 0; topC.set(hex ?? PAL.water); v.topA = Math.max(0.2, Math.min(0.92, opacity));
        if (!v.topK && v.mixK) { v.mixK = 0; liquid.material.color.copy(baseC); liquid.material.roughness = v.baseR; } /* bỏ lớp lúc đang trộn: lớp dưới về đúng màu, độ nhám gốc */
        v.setFill(v.fill); v.paint();
      },
      mix(k) { v.mixK = Math.max(0, Math.min(1, k || 0)); v.paint(); },
      dust(k, hex) { powder.visible = k > 0.01; if (powder.visible) v.coBotDay = true; const q = DUST0 * Math.max(0.35, Math.sqrt(Math.max(0, k))); powder.scale.set(q, 1, q); if (hex != null) powder.material.color.set(hex); }, /* bột dưới đáy theo màu chất (05/12), vừa lòng ống */
      mL(x) { v.setFill(v.fillOf(x)); }, // đặt mực theo thể tích thật (mL): không phóng to thể tích (luật hiển thị H2), khớp chiều cao mL của 2D
      fillOf: (x) => (isTube ? ((x / (item.K.ml || 15)) * (H - 0.17)) / (level - 0.05) : x / (item.K.ml || 15)), cap: item.K.ml || 15, /* E24 + BM_06 (M03): đổi mL ra fill */
      mouth: () => V3(o.position.x, o.position.y + H, o.position.z),
      surfaceY: () => o.position.y + hOf(Math.max(v.fill, 0.06)),
      // k: 0 = nước trong, 1 = đúng màu color. opacity, rough: độ đục và độ nhám ở k = 1 (gợi ý riêng của 3D)
      tint(color, k, { opacity = 0.5, rough = 0.05 } = {}) { const m = liquid.material; m.color.copy(WATER).lerp(TMP.set(color), k); m.opacity = THREE.MathUtils.lerp(U.clearOpacity ?? 0.5, opacity, k); m.roughness = 0.05 + (rough - 0.05) * k; m.envMapIntensity = rough > 0.4 ? 1.2 - k : 1.2; baseC.copy(m.color); v.baseR = m.roughness; v.paint(); },
      // Phần chất rắn còn lại trong bình (k từ 0 tới 1): mẩu rắn nhỏ dần theo căn bậc ba của lượng còn lại, gần hết thì ẩn hẳn
      solid(k) { solids.visible = k > 0.004; solids.scale.setScalar(Math.max(0.08, Math.cbrt(Math.max(k, 0)))); },
      /* 05/12 (E15, đợt 03 CHEM10-17, CHEM12-35) + BM_04 (mục 22): lớp kim loại bám lên mẩu rắn trong ống (Cu đỏ phủ đinh Fe, Ag trắng xám phủ dây Cu), k từ 0 tới 1.
         Mẩu kim loại có vân texMat (tex_copper, tex_iron) có color = 0xffffff nhân với map nên chỉ lerp color vẫn ra màu vân gốc: dựng thêm vỏ lớp phủ coatShell ôm sát bề mặt
         và pha từ màu nền fallback (gỡ map khi lớp phủ dày), Làm lại (coat(0)) trả lại nguyên vân gốc */
      coat(k, hex) {
        v.coatK = Math.max(0, Math.min(1, k || 0)); if (hex != null) v.coatC = new THREE.Color(hex);
        solids.traverse((m) => {
          if (!m.isMesh || !m.material || !m.material.color || m.userData.isCoatShell) return;
          if (!m.userData.coat0) {
            const srcMat = m.material, fb = srcMat.userData && srcMat.userData.fallback != null ? new THREE.Color(srcMat.userData.fallback) : srcMat.color.clone();
            m.material = srcMat.clone();
            const shMat = new THREE.MeshStandardMaterial({ color: v.coatC || fb, roughness: 0.38, metalness: 0.65, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, side: srcMat.side });
            const sh = new THREE.Mesh(m.geometry, shMat); sh.userData.isCoatShell = true; sh.userData.noFit = true; sh.visible = false; sh.renderOrder = (m.renderOrder || 0) + 0.1; m.add(sh);
            m.userData.coat0 = { srcMat, base: fb, r: srcMat.roughness, me: srcMat.metalness, sh, shMat };
          }
          const o = m.userData.coat0, on = v.coatK > 0.01 && !!v.coatC;
          m.material.userData.coated = on;
          if (!on) {
            const origMap = o.srcMat.map || (o.srcMat.userData && o.srcMat.userData.texMap) || null;
            if (m.material.map !== origMap) { m.material.map = origMap; m.material.needsUpdate = true; }
            m.material.color.copy(origMap ? TMP.set(0xffffff) : o.base);
            if (o.r != null) m.material.roughness = o.r;
            if (o.me != null) m.material.metalness = o.me;
            o.sh.visible = false;
            return;
          }
          const op = Math.min(1, Math.pow(v.coatK, 0.72) * 1.06);
          o.sh.visible = true; o.shMat.color.copy(v.coatC); o.shMat.opacity = op;
          if (o.shMat.transparent !== (op < 0.99)) { o.shMat.transparent = op < 0.99; o.shMat.needsUpdate = true; }
          if (v.coatK > 0.35 && m.material.map) { m.material.map = null; m.material.needsUpdate = true; }
          m.material.color.copy(o.base).lerp(v.coatC, v.coatK);
          if (o.r != null) m.material.roughness = o.r + (0.55 - o.r) * v.coatK;
          if (o.me != null) m.material.metalness = o.me + (0.6 - o.me) * v.coatK;
        });
      },
      gas(hex, k = 1, { opacity } = {}) { const m = liquid.material; v.setFill(1); m.color.set(hex); m.opacity = opacity != null ? Math.max(0.04, Math.min(0.92, opacity)) : 0.06 + 0.6 * Math.max(0, Math.min(1, k)); m.roughness = 0.4; m.envMapIntensity = 0.3; baseC.copy(m.color); }, /* E21: khí trong ống kín (opts.kin), như gas() của 2D */
      look(hex, opacity = 0.5) { const m = liquid.material; m.color.set(hex); m.opacity = Math.max(0.35, Math.min(0.92, opacity)); m.roughness = 0.05; m.envMapIntensity = 1.2; baseC.copy(m.color); v.baseR = 0.05; v.paint(); }, // màu theo kho hoá học (mã màu chuỗi)
      ppt(k, hex) { pptM.visible = k > 0.01; pptM.scale.y = Math.max(0.05, Math.min(1, k)); if (hex) pptM.material.color.set(hex); }, // lớp kết tủa dưới đáy
      foam(k, hex, opts) { v.foamK = Math.max(0, Math.min(1, k || 0)); if (opts !== undefined) v.foamOpts = opts; if (hex != null) foamM.material.color.set(hex); syncFoam(); },
      spatter(k) { splK = Math.max(0, Math.min(1, k || 0)); spl.visible = splK > 0.01; },
      sides(cL, cR, op) { if (U.setSides) U.setSides(cL, cR, op); }, /* BM_01: hai ngăn màu riêng khi cell có màng ngăn */
      clear() { v.klr = 1; v.alkali07 = false; v.coBotDay = false; v.foamOpts = null; v.foam(0); v.spatter(0); if (U.setSides) U.setSides(null); if (v.coatK) v.coat(0); v.topK = 0; v.mixK = 0; if (topM) { topM.visible = false; edgeM.visible = false; drops.visible = false; } v.tint(0xffffff, 0); solids.clear(); solids.scale.setScalar(1); solids.visible = true; powder.visible = false; powder.scale.set(1, 1, 1); powder.material.color.set(0x1c1c1e); v.bubbles = 0; v.ppt(0); },
    };
    /* 05/12 (E16, đợt 03 CHEM10-17): bọt khí nổi tới MẶT CHẤT LỎNG hiện tại (trước đây tới miệng bình nên phải chặn bọt khi bình dưới nửa: ống 3 mL / 15 mL không có bọt ở 3D, 2D vẫn có). Ngưỡng như 2D (fill > 0,05) */
    const BY0 = bub.region.y0;
    updaters.push((dt) => { if (!spl.visible) return; splT += dt; const yS = hOf(v.fill), rr = rong ? U.rAt(yS) : R; spl.children.forEach((m) => { const [a, b, c] = m.userData.f, ph = (splT * (1.2 + b) + a) % 1, ang = a * 6.283 + c * 3, r0 = rr * 0.6 * b, sp = 0.25 + 0.55 * splK; m.position.set(Math.cos(ang) * (r0 + ph * sp * 0.5), yS + (sp * 1.6 * ph - 2.2 * ph * ph * sp) , Math.sin(ang) * (r0 + ph * sp * 0.5)); m.visible = m.position.y > yS - 0.01; }); }); /* E30: giọt bắn bay vòng cung khỏi mặt thoáng */
    updaters.push((dt) => { const yT = hOf(v.fill); bub.region.y1 = Math.max(0.02, yT - 0.01); bub.region.y0 = Math.min(BY0, yT * 0.4); bub.update(dt, v.fill > 0.05 ? v.bubbles : 0); });
    return v;
  }

  // ---------- Dựng một bàn từ tệp khai ----------
  function build(d) {
    const root = put(new THREE.Group(), d.at[0], 0, d.at[1]); scene.add(root);
    const LOPB = coLop(d), M = LOPB ? vatLieu() : null; // bàn theo lớp: mặt bàn dựng sau khi xếp (rộng theo bộ dụng cụ), chất liệu theo vai
    // d.island === false: chỗ này không có bàn (ví dụ tivi treo tường); cả cụm vẫn chạm được để tới gần
    if (d.island === false) stage.pickable(root, d.id); else if (!LOPB) { const island = makeIsland({ w: d.w || 8.4, d: d.d || 4.6, top: d.top ?? TOP }); root.add(island); stage.pickable(island, d.id); toBanDao(island); }
    const g = new THREE.Group(); root.add(g); // dụng cụ của bàn (mờ đi khi đang xem bàn khác)
    const B = { id: d.id, d, root, g, items: {}, vessel: {}, rings: {}, tags: [], st: {}, level: { ...(d.ref || {}) }, off: new Set((d.steps || []).filter((s) => s.off).map((s) => s.id)), run: null, seq: makeSeq(), loaded: false, rinsing: false, picks: true, solo: null, want: {}, tagEls: {}, pulse: {} }; // want: con số học sinh đang đặt cho các việc có lượng tự chọn (giữ qua lần rửa)
    B.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 1, 10), liquidMat(PAL.water, 0.75)); B.stream.visible = false; B.stream.renderOrder = 3; g.add(B.stream);
    /* bàn theo lớp: chip dài xuống dòng ở dấu " · " cuối (tên trên, số đo dưới), như 2D (chủ 03/12 "sắp xếp chữ cho gọn"): chip hẹp lại, đứng sát món */
    const gon = (t) => { const i = LOPB && typeof t === 'string' && t.length > 22 ? t.lastIndexOf(' · ') : -1; return i > 0 ? t.slice(0, i) + '\n' + t.slice(i + 3) : t; };
    const shownText = {}; B.tag = (itemId, text) => { if (shownText[itemId] !== text) { shownText[itemId] = text; const gt = gon(text), el = B.tagEls[itemId]; if (el) { el._rawTxt = gt; el._gonGia = false; } stage.setTag(d.id + '/' + itemId, { text: gt }); } }; // chỉ ghi lại khi chữ đổi
    // BẢNG LỆNH B (xem đầu tệp): đồng hồ, đọc món đo, bộ thu khí
    B.clock = (t) => { const it = Object.values(B.items).find((x) => x.kind === 'timer'); if (it) it.obj.userData.setTime(t); };
    B.read = (id) => { const it = B.items[id]; return (it && it.obj.userData.mL) || 0; };
    B.gas = (id, mL) => { const it = B.items[id]; if (it) it.obj.userData.setVolume(mL); };
    const U_ = (id) => (B.items[id] ? B.items[id].obj.userData : {});
    B.switch = (id, on) => { const U = U_(id); if (U.setOn) U.setOn(!!on); };
    B.fizz = (id, k) => { const U = U_(id); if (U.setFizz) U.setFizz(k); };
    B.temp = (id, t) => { const U = U_(id); if (U.setTemp) U.setTemp(t); }; /* E25 (05/12, đợt 05): giáo án đặt số nhiệt kế (hoặc bếp) trong chem.frame / init, như 2D */
    B.canhBao = (t) => canhBao(t); /* E30: dải cảnh báo an toàn đỏ trên cảnh (t = null: ẩn), như 2D */
    B.meter = (id, k) => { const U = U_(id); if (U.set) U.set(k); };
    B.screen = (id, sc) => { const U = U_(id); if (U.setScene) U.setScene(sc); };
    B.haze = (id, k, hex) => { const it = B.items[id]; if (it) hazeOf(it).set(k, hex); };
    B.flow = (k, hex) => B.pipes.forEach((p) => p.set(k, hex));
    B.say = (t) => say(t); B.data = {}; B.opts = {}; B.pipes = [];
    B.pipe = (a, b, on) => { const p = B.pipes.find((x) => x.key === a + '>' + b); if (p) p.show(on); };
    B.home = (...ids) => ids.forEach((id) => { const it = B.items[id]; if (it) { it.obj.position.copy(it.home); it.obj.rotation.set(0, it.spec.ry || 0, 0); } });
    B.undo = (...sids) => sids.forEach((sid) => { delete B.st[sid]; });
    B.lop = LOPB; B.keTags = []; B.keChung = new Set();
    chuanHoaViec(d); B.noi = {}; /* 7b.2: titrate muc → options; B.noi[id dây] = phần dây đã nối */
    B.doc = (id, v, un) => { const it = B.items[id]; if (!it) return; const U = it.obj.userData; (B.docs = B.docs || {})[id] = [v, un]; if (U.setDoc) U.setDoc(v, un); else if (U.setValue) U.setValue(v); else if (U.setOn) U.setOn(v); }; /* G2.5: số trên mặt nguồn, vôn kế, cân; độ sáng LED */
    B.coat = (id, k, hex) => { const U = U_(id); if (U.setCoat) U.setCoat(k, hex); }; /* 7b.2: lớp kim loại bám lên điện cực */
    B.ngoai = (id) => !!(B.items[id] && B.items[id].ngoai); /* 7b.2: cầu muối, điện cực đang nhấc ra (lift) */
    B.daNoi = (id) => daNoi(B, id);
    d.items.forEach((it) => {
      const a = it.at || [0, 0] /* 7b: dây nối không khai at */, pos = a.length === 3 ? V3(a[0], a[1], a[2]) : V3(a[0], 0, a[1]);
      const hinhB = LOPB && PHONG_THUC && !PHONG_MOI && !E40_TAT, inHost = it.in && B.items[it.in];
      const thSide = it.kind === 'thermo' && inHost && inHost.kind === 'sideflask'; /* BM_04 (mục 21) + BM_06 (M05b): nhiệt kế trong bình cầu nhánh (nhúng đáy hoặc đo hơi ở cổ nhánh) */
      const thDoHoi = thSide && it.at && it.at.length >= 3 && it.at[1] > 0.5;
      if (thDoHoi) pos.set(0, 1.58, 0);
      const thXop = it.kind === 'thermo' && inHost && inHost.kind === 'foamcup'; /* BM_06 (M05a): nhiệt kế cắm đúng lỗ giữa nắp cốc xốp đục, thang đọc 0–70 °C nhô trên nắp */
      if (thXop) { pos.x = 0; pos.z = 0; }
      const K0 = CABINET[it.kind], K = (it.kind === 'beaker' && it.opts && it.opts.vessel) ? { ...K0, vessel: true, ml: it.opts.cap || it.opts.ml || K0.cap } : (K0.vopt && it.opts && it.opts.vessel) ? { ...K0, vessel: true, ml: it.opts.cap || K0.cap } /* 7b đợt 07: bình cất có mực */ : K0.vessel && (K0.cap || (it.opts && it.opts.cap)) ? { ...K0, ml: (it.opts && (it.opts.cap || it.opts.ml)) || K0.cap } : K0;
      const makeOpts = it.kind === 'ke' ? { ...(it.opts || {}), M: M || vatLieu() }
        : it.kind === 'sink' && LOPB && PHONG_THUC && !PHONG_MOI && !E37_TAT ? { ...(it.opts || {}), su: true } /* E37: chậu sứ như 2D */
        : (it.kind === 'bottle' || it.kind === 'jar') && hinhB ? { ...(it.opts || {}), nutMai: true } /* E40 + BM_06 (M01): chai/lọ nút mài thuỷ tinh thật như 2D */
        : ((it.kind === 'dropper' && it.opts && it.opts.pip) || it.kind === 'dropfunnel' || it.kind === 'gaswash') && hinhB ? { ...(it.opts || {}), khoi: true } /* BM_06 (M02): khối thuỷ tinh 3D thật, bỏ photoBoard 2D xoay phẳng */
        : thSide ? { h: thDoHoi ? 1.95 : 2.55, nutY: 2.33 - pos.y, ...(it.opts || {}) }
        : thXop ? { h: 2.0, yDoc: 1.08 - pos.y, ...(it.opts || {}) }
        : it.opts || {};
      const obj = (it.make3d || K.make)(makeOpts, K);
      if (it.kind === 'hotplate' && LOPB && PHONG_THUC && !PHONG_MOI && !E40_TAT) obj.traverse((o) => { const m = o.material; if (m && m.color && !m.transparent && m.color.r + m.color.g + m.color.b > 2.4) m.color.multiplyScalar(0.36); });
      obj.position.copy(pos); if (it.ry) obj.rotation.y = it.ry;
      if (it.opts && it.opts.label === false && obj.userData.label) obj.userData.label.visible = false; // lọ không nhãn (bình thu khí: để thấy khí bên trong)
      (it.in ? B.items[it.in].obj : g).add(obj);
      const touch = !!K.r && it.pick !== false, item = { id: it.id, kind: it.kind, K, obj, home: pos.clone(), rx0: obj.rotation.x, spec: it, touch, pickOn: touch };
      B.items[it.id] = item;
      if (it.kind === 'spatula') { // chủ 21/11 ("thìa k ai để ở bàn cả"): thìa không nằm trên mặt bàn mà cắm trong một cốc thuỷ tinh khô: lòng thìa ở đáy cốc, cán tựa miệng cốc
        const dir = V3(Math.cos(it.ry || 0), 0, -Math.sin(it.ry || 0)), cup = makeBeaker(); // dir: hướng cán thìa trên mặt bàn
        cup.position.copy(pos).addScaledVector(dir, 0.13); cup.rotation.y = (it.ry || 0) + Math.PI; g.add(cup); stage.pickable(cup, d.id + '/' + it.id); // mỏ cốc quay về phía ngược cán
        item.cup = cup; item.dir = dir; /* bàn theo lớp dời thìa thì dời cả cốc */
        item.home.y = 0.045; item.up = item.home.clone().setY(0.95); item.rest = 1.05; obj.position.copy(item.home); obj.rotation.z = item.rest; // up: điểm nhấc thìa ra khỏi cốc; rest: góc dựng cán (rad)
        updaters.push((dt) => { // ở trong cốc thì cán dựng lên; mang đi thì thìa ngả gần ngang để giữ bột
          const dx = obj.position.x - item.home.x, dz = obj.position.z - item.home.z, goal = dx * dx + dz * dz < 0.0025 ? item.rest : 0.3;
          if (obj.rotation.z !== goal) { obj.rotation.z += (goal - obj.rotation.z) * Math.min(1, dt * 10); if (Math.abs(goal - obj.rotation.z) < 0.004) obj.rotation.z = goal; }
        });
      }
      if (K.vessel) B.vessel[it.id] = makeVessel(item);
      if (it.kind === 'beaker' && it.opts && it.opts.da) { /* E22 (05/12, đề 11-01): cốc nước đá (opts.da: true hoặc hàm (B) → true/false): 4 viên đá khối thật nổi ở mặt nước, như 2D */
        const hc = it.opts.h || 0.85, rc = hc * 0.3, e = rc * 0.42, yc = hc * (it.opts.fill ?? 0.5), ice = new THREE.Group(), mI = new THREE.MeshStandardMaterial({ color: 0xeaf5fb, transparent: true, opacity: 0.8, roughness: 0.12, metalness: 0 });
        [[-0.45, 0.1, 0.2], [0.05, -0.4, -0.5], [0.45, 0.2, 0.9], [-0.1, 0.45, -1.1]].forEach(([x, z, r]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(e, e * 0.85, e), mI); c.position.set(x * rc, yc, z * rc); c.rotation.set(0.15 * r, r, 0.1); c.renderOrder = 4; ice.add(c); });
        obj.add(ice); const daOn = () => !!(typeof it.opts.da === 'function' ? it.opts.da(B) : it.opts.da); ice.visible = daOn(); updaters.push(() => { ice.visible = daOn(); });
      }
      if (touch) { stage.pickable(obj, d.id + '/' + it.id); const ring = put(makeFocusRing(d.color, K.r), pos.x, it.ringY ?? 0.014 /* ringY: món đứng trên giá nâng thì vòng sáng nằm ở mặt giá */, pos.z); g.add(ring); B.rings[it.id] = ring; }
      if (it.tag) {
        const off = it.tagAt ? V3(...it.tagAt) : item.rest ? V3(Math.cos(it.ry || 0) * 0.5, 1.5, -Math.sin(it.ry || 0) * 0.5) : V3(0, K.top || 1, 0), w = V3(), id = d.id + '/' + it.id; // thìa dựng trong cốc: nhãn ở phía trên cán
        item.tagOff = off; /* E32: tủ hút bàn theo lớp dời neo chip xuống bảng công tắc quạt */
        const gt0 = gon(it.tag), el = stage.addTag(id, gt0, () => obj.getWorldPosition(w).add(off), { color: d.color, onClick: touch ? () => hand(B, it.id) : undefined });
        el._rawTxt = gt0; el._gonGia = false;
        el.classList.add('is-part'); if (!touch) el.tabIndex = -1; if (LOPB) el.querySelector('span').style.whiteSpace = 'pre-line';
        B.tags.push([id, it.id]); B.tagEls[it.id] = el; item.tagOff = off;
      }
      if ((K.tick || it.opts?.photo) && obj.userData.update) updaters.push((dt) => obj.userData.update(dt));
      if (it.kind === 'lamp') { let tt = 0; updaters.push((dt) => { tt += dt; obj.userData.flicker(tt); }); }
    });
    B.M = M; if (LOPB) xepLop3d(B, d, M, root);
    ho06Init(B); datHo06(B);
    ho7.init(B); ho7.dat(B, true); /* 7b đợt 07: đèn, dây, sinh hàn, bộ lắp, vatNoi */
    hoNt.init(B); B.datHoNt = () => hoNt.dat(B); hoNt.dat(B); /* BM_05: B.tia, B.alpha, B.laVang, cáp cao thế, lá vàng đồng tâm */
    (d.pipes || []).forEach(([a, b]) => { if (B.items[a] && B.items[b]) { const p = makePipe(B, B.items[a], B.items[b]); p.key = a + '>' + b; B.pipes.push(p); } }); // ống dẫn khí nối hai món
    const vs = Object.values(B.vessel); B.cx = vs.length ? vs.reduce((s, v) => s + v.item.home.x, 0) / vs.length : 0;
    // Nhãn tên bàn cho toàn cảnh
    stage.addTag(d.id, d.name, V3(d.at[0], d.tagY || 3.3, d.at[1]), { color: d.color, onClick: () => cb.pick && cb.pick(d.id) });
    const mkView = (v) => ({ swing: 38, elMin: 5, elMax: 58, ...v, ...(LOPB && !(v.el >= 22 && v.el <= 28) ? { el: 25 } : {}), target: [d.at[0] + v.target[0], v.target[1], d.at[1] + v.target[2]], fov: v.fov || 28 }); /* bàn theo lớp: nâng góc nhìn 22–28° để ba lớp tách nhau (luật 8.3.7) */
    B.view = mkView(d.view); B.viewSolo = d.viewSolo ? mkView(d.viewSolo) : B.view;
    benches[d.id] = B; list.push(B);
    reset(B);
  }

  // ---------- Bàn theo lớp: xếp bằng xepLop (bề ngang thật của khối 3D), dựng mặt bàn, đổi chất liệu theo vai, chip nhóm chai trên kệ ----------
  function xepLop3d(B, d, M, root) {
    const its = Object.values(B.items), bx = new THREE.Box3(), rongOf = {};
    its.forEach((it) => { if (it.kind === 'ke' || it.spec.in) { rongOf[it.id] = 0; return; } hopThan(it.obj, bx); /* E41: bề ngang chỉ tính thân món, bỏ bóng đổ (bóng đồng hồ rộng 1,1 so với thân 0,61 đẩy đồng hồ xa trạm, 12-07 B3) */ rongOf[it.id] = bx.isEmpty() ? 0.6 : Math.min(it.kind === 'pipette' || it.kind === 'cathode_tube' ? 4 : 3, bx.max.x - bx.min.x); /* 7b: pipette dài 3,7; BM_05: cathode_tube dài 3,4 */
      /* E43 (06/12, chuỗi 8: 12-12 3D 850 đèn cồn che ống 1 11,5 %, B10): bề ngang theo VAI. Đồ của trạm (khai tram) đứng sát trạm nên tính thân (E41, B3); dụng cụ lớp trước KHÔNG trạm đứng ngoài dải trạm, phối cảnh kéo nó về phía bình nên giữ cả viền bóng làm khoảng cách (như trước E41) */
      if (it.spec.lop === 'truoc' && it.spec.tram == null) { bx.setFromObject(it.obj); if (!bx.isEmpty()) rongOf[it.id] = Math.min(it.kind === 'pipette' ? 4 : 3, Math.max(rongOf[it.id], bx.max.x - bx.min.x)); } });
    its.forEach((it) => { if (it.kind === 'electrode' && !it.spec.in) rongOf[it.id] = (it.obj.userData.H || 1) + 0.12; if (it.kind === 'saltbridge') rongOf[it.id] = 0.3; });
    ho7.rong(B, rongOf); /* 7b đợt 07: chừa chỗ chuỗi lắp bên phải bình gốc; giá kẹp sinh hàn không chiếm chỗ */ /* 7b: điện cực chưa cắm nằm trên bàn; cầu muối úp giữa hai cốc, không chiếm chỗ của dải */
    const KO = { khe: 0.3, kheChai: 0.14, leKe: KE3.tru + 0.2, cot: KE3.tru, du07: (sp) => (B.du07 && B.du07[sp.id]) || 0 }, rong = (sp) => rongOf[sp.id] ?? 0.6; /* kệ gọn bên trái dải trạm (03/12 tối), cot: trụ giữa kệ chia nhịp mẫu | thuốc thử; du07: chỗ chuỗi lắp bên phải bình gốc */
    const zOf = (sp) => (sp.at.length === 3 ? sp.at[2] : sp.at[1]);
    const beNgang = (L) => { let a = Infinity, b = -Infinity; its.forEach((it) => { if (!it.spec.lop || L.x[it.id] == null) return; const w = it.kind === 'ke' ? L.ke.w : L.tu && it.id === L.tu.id ? L.tu.w : rongOf[it.id]; a = Math.min(a, L.x[it.id] - w / 2); b = Math.max(b, L.x[it.id] + w / 2); }); return [a, b]; };
    /* ĐẶT CHỖ (chạy lại được, 04/12 chủ "DUYỆT LÀM LUÔN"): món đang cất theo bước (show(B) false, như bếp điện bàn 1) không chiếm chỗ; reset() gọi lại khi món hiện hay ẩn.
       Mặt bàn (island), B.hx dựng MỘT lần theo bề ngang lúc mọi món đều hiện (dưới), nên bàn không đổi cỡ khi xếp lại */
    B.khoaAn = () => d.items.filter((sp) => sp.lop && sp.show && !sp.show(B)).map((sp) => sp.id).join('/');
    B.datLop = () => {
      const L = xepLop(d, rong, { ...KO, an: (sp) => !!sp.show && !sp.show(B) }), z0 = {}; B.boCuc = L; B.anKey = B.khoaAn(); /* z0: trong một cột giữ độ lệch sâu của giáo án (ống trong lỗ giá) */
      its.forEach((it) => { const k = L.cot[it.id]; if (k && it.spec.lop) z0[k] = Math.min(z0[k] ?? Infinity, zOf(it.spec)); });
      const [x0, x1] = beNgang(L), dx = -(x0 + x1) / 2, chai = its.filter((it) => L.tang[it.id] === 'T3');
      const cao = Math.max(1.05, ...chai.map((c) => { bx.setFromObject(c.obj); return bx.isEmpty() ? 1.05 : bx.max.y - bx.min.y; }));
      const ke = L.ke && B.items[L.ke.id]; if (ke) ke.obj.userData.dung(L.ke.w, cao + 0.55, L.ke.tru || 0);
      /* E32 (05/12, đề 11-03, T9 + KT11): TỦ HÚT trùm dải trạm. Dựng lại khung tủ đúng bề ngang L.tu.w (giữ sâu, cao của giáo án), mép trước tủ ngay trước đồ đo của trạm (Z_DO),
         vách tủ là phông: không kéo khung máy quay (noFit), không làm vật cản đẩy chip; chip tủ neo ở bảng công tắc quạt (cạnh phải, mặt trước) */
      const tu = L.tu && B.items[L.tu.id];
      if (tu) {
        const U0 = tu.obj.userData;
        if (!U0.chuan || Math.abs((U0.w || 0) - L.tu.w) > 0.01) { const on = !!U0.on, n = makeTuHutBan({ ...(tu.spec.opts || {}), w: L.tu.w }); /* E36 (06/12): tủ bàn theo lớp theo chuẩn chất liệu, lòng tủ ốp xám xanh, sàn epoxy đen (kit/tu_hut_3d.js) */ tu.obj.clear(); [...n.children].forEach((ch) => tu.obj.add(ch)); Object.assign(U0, n.userData); U0.setOn(on); }
        tu.obj.traverse((o) => { o.userData.noFit = true; });
        const U = tu.obj.userData; tu.zTu = Z_DO + 0.6 - U.d / 2; if (tu.tagOff) tu.tagOff.set(U.w / 2 - 0.45, U.h * 0.6 + 0.45, U.d / 2 + 0.05);
        tu.ringOff = V3(U.w / 2 - 0.45, U.h * 0.6, U.d / 2 + 0.145); if (B.rings[tu.id]) { B.rings[tu.id].rotation.x = 0; B.rings[tu.id].scale.setScalar(0.45); } /* BM_06 (M12c): vòng gợi ý đặt đúng đèn công tắc quạt ở cột phải mặt trước tủ hút */
      }
      const gx = its.filter((q) => q.spec.lop === 'giua' && !q.spec.in && L.x[q.id] != null).map((q) => L.x[q.id]), giuaX = gx.length ? [Math.min(...gx), Math.max(...gx)] : null; /* E41: dải trạm (lớp giữa) */
      its.forEach((it) => {
        const sp = it.spec; if (!sp.lop || L.x[it.id] == null || sp.in) return;
        const T3 = L.tang[it.id] === 'T3', y = T3 ? KE3.seat : sp.at.length === 3 ? sp.at[1] : 0, z = (sp.lop === 'truoc' && sp.tram != null && sp.tram !== 'rua' ? Z_DO : Z_LOP[sp.lop]) + (T3 ? 0 : zOf(sp) - (z0[L.cot[it.id]] ?? zOf(sp)));
        const gia = sp.kind === 'tube' && its.find((q) => q.kind === 'rack' && q.spec.lop && L.cot[q.id] === L.cot[it.id]); /* ống trong giá: lệch tâm giá đúng như giáo án khai (lỗ giá), như 2D (labset2d.js) */
        const giaDoTram = sp.kind === 'timer' && sp.lop === 'truoc' && sp.tram != null && its.find((q) => q.kind === 'rack' && q.spec.lop && q.spec.tram === sp.tram && L.x[q.id] != null);
        const buPhoiCanhDo = giaDoTram && Math.abs(L.x[it.id] - L.x[giaDoTram.id]) > 1.02 ? 0.09 * Math.sign(L.x[giaDoTram.id] - L.x[it.id]) : 0; /* BM_06 + BM_07 (v3): chỉ bù độ dạt phối cảnh Z_DO khi đồng hồ đứng hẳn ngoài sườn giá ống (> 1,02, tránh kéo ngược đồng hồ về che ống lỗ trong như lỗ 3 lúc cận cảnh Trình chiếu) */
        it.tang = L.tang[it.id]; it.home.set(L.x[it.id] + dx + (gia ? sp.at[0] - gia.spec.at[0] : buPhoiCanhDo), y, it.zTu != null ? it.zTu : z);
        if (it.cup && sp.ry == null && giuaX) { /* E41 (06/12, 10-12 3D 850 B10: cán thìa ngả sang phải vắt trước ống đối chứng): giáo án không khai ry thì cán ngả RA NGOÀI dải trạm (cốc thìa bên trái trạm: cán sang trái) */
          const trai = L.x[it.id] < (giuaX[0] + giuaX[1]) / 2, a = trai ? Math.PI : 0;
          it.dir.set(Math.cos(a), 0, -Math.sin(a)); it.obj.rotation.y = a; it.cup.rotation.y = a + Math.PI; if (it.tagOff) it.tagOff.x = Math.cos(a) * 0.5;
        }
        if (it.cup) { it.cup.position.copy(it.home).addScaledVector(it.dir, 0.13); it.home.y = 0.045; it.up = it.home.clone().setY(0.95); }
        it.obj.position.copy(it.home);
        if (B.rings[it.id] && T3) B.rings[it.id].position.y = it.home.y + 0.014; /* vòng đến lượt của chai trên kệ nằm ở mặt kệ, không nằm trên mặt bàn trước chân kệ (lỗi 1e, 03/12) */
      });
      if (B.datHo06) B.datHo06();
      if (B.datHo07) B.datHo07(true);
      if (B.datHoNt) B.datHoNt();
      return L;
    };
    const [x0, x1] = beNgang(xepLop(d, rong, KO)); /* bề ngang lúc mọi món đều hiện: cỡ mặt bàn */
    const L = B.datLop();
    const island = makeIsland({ w: Math.max(d.w || 8.4, x1 - x0 + 1.4), d: 6, top: d.top ?? (PHONG_THUC ? 0x6f7c84 : TOP) }); /* hình B: mặt bàn đá xám xanh như 2D (phòng ảnh thật giữ nguyên, chủ 20/11) */ root.add(island); stage.pickable(island, d.id); B.island = island;
    B.hx = Math.max(3.3, Math.max(d.w || 8.4, x1 - x0 + 1.4) / 2); /* tâm nhìn được đi tới mép mặt bàn thật (bàn theo lớp rộng hơn 6,6): cận cảnh bồn rửa ở mép phải không bị cắt (03/12) */
    if (M) { B.doiVai = doiChatLieu(island, M); its.forEach((it) => { if (!it.spec.make3d) B.doiVai += doiChatLieu(it.obj, M); if (it.cup) B.doiVai += doiChatLieu(it.cup, M); }); }
    if (M && PHONG_THUC && !PHONG_MOI && !E37_TAT) { /* E37: hình B, bàn theo lớp: mặt bàn đá xám xanh + cạnh đậm + tủ dưới cánh 50 cm như 2D, tường xanh xám + dải gạch men sau bàn; chỉ hiện khi đang ở bàn này (&e37=0 xem cũ) */
      apBanB(island, { w: Math.max(d.w || 8.4, x1 - x0 + 1.4), d: 6 }); B.nenB = makeNenB(); B.nenB.position.z = -3.02; B.nenB.add(makeBanNoi({ w: Math.max(d.w || 8.4, x1 - x0 + 1.4), d: 6 }).translateZ(3.02)); B.nenB.traverse((o) => { o.userData.noFit = true; }); B.nenB.visible = false; root.add(B.nenB);
    }
    toBanDao(island); /* phong cách mới: chỉ còn tấm mặt bàn phủ thảm xanh (sau khi đổi chất liệu) */
    // chai trên kệ: MỖI CHAI MỘT CHIP của chính nó (04/12 tối, chủ: "sao lại chung nhãn các lọ cùng 1 hàng"; LOGIC_FINAL 5.19), bộ né chip (avoidTags) tự dời và kẻ dây nối khi chật.
    // Ngoại lệ: nhóm chai CÙNG MỘT CHẤT (cùng opts.title) mà bàn khai `nhanKe` thì chip từng chai tắt, cả nhóm một chip ngay trên nhóm (bài mốc bàn 1)
    (L.ke ? L.ke.nhom : []).forEach((n) => {
      const ids = n.ids.filter((id) => B.items[id]), tit = (id) => (B.items[id].spec.opts || {}).title, text = d.nhanKe && d.nhanKe[n.ten]; if (ids.length < 2 || !text || !tit(ids[0]) || !ids.every((id) => tit(id) === tit(ids[0]))) return; ids.forEach((id) => B.keChung.add(id));
      const caoN = Math.max(0.3, ...ids.map((i) => { bx.setFromObject(B.items[i].obj); return bx.isEmpty() ? 0.3 : bx.max.y - bx.min.y; })); /* chip ngay trên đỉnh chai cao nhất CỦA NHÓM, không theo chai cao nhất cả kệ */
      const id = d.id + '/ke:' + n.ten, w = V3(), anchor = () => { w.set(0, 0, 0); ids.forEach((i) => { w.add(B.items[i].home); }); w.multiplyScalar(1 / ids.length); return root.localToWorld(w.setY(KE3.seat + caoN + 0.06)); };
      const el = stage.addTag(id, text, anchor, { color: d.color }); el.classList.add('is-part'); el.tabIndex = -1; B.keTags.push([id, ids, el, text]);
    });
  }
  // ---------- HỌ DỤNG CỤ ĐỢT 06 (06/12, FINAL 7b.2): đặt món theo món chủ, dây nối, trạng thái đầu ----------
  /* chiều cao thân món (đơn vị bàn, từ gốc món) */
  const caoMon = (it) => { const U = it.obj.userData; return it.kind === 'flask' ? U.H ?? 1.5 : U.top ?? U.h ?? it.K.top ?? 1; };
  /* bình đứng dưới buret / cột (cùng trạm, ưu tiên cùng cột xếp): bình phản ứng hoặc cốc */
  function monChu(B, it) {
    const L = B.boCuc, ung = Object.values(B.items).filter((q) => q !== it && !['buret', 'ioncolumn'].includes(q.kind) && (B.vessel[q.id] || q.kind === 'beaker') && q.spec.tram != null && q.spec.tram === it.spec.tram && q.spec.tram !== 'rua');
    return ung.find((q) => L && L.cot[q.id] && L.cot[q.id] === L.cot[it.id]) || ung[0] || null;
  }
  /* ĐẶT CHỖ (chạy lại sau mỗi lần xếp bàn): buret, cột đứng thẳng trên bình chủ (đầu vòi lọt cổ bình tam giác / trên miệng cốc), giá kẹp cùng trạm thành giá kẹp buret;
     điện cực khai in đứng trong bình (hai cực cách nhau ~ bề ngang lòng bình, hai bên vách ngăn); cầu muối úp giữa hai cốc tu, den, chân ngập dung dịch */
  function datHo06(B) {
    const its = Object.values(B.items);
    its.filter((it) => it.kind === 'buret' || it.kind === 'ioncolumn').forEach((it) => {
      const h = monChu(B, it); if (!h) return;
      const y = h.home.y + caoMon(h) + (it.kind === 'buret' ? -0.06 : 0.12);
      it.home.set(h.home.x, y, h.home.z); it.obj.position.copy(it.home); it.chu = h.id;
      if (B.rings[it.id]) B.rings[it.id].position.set(it.home.x, y + 0.45, it.home.z);
      const cl = its.find((q) => q.kind === 'clamp' && q.spec.tram === it.spec.tram);
      if (cl) {
        const yk = +(y + (it.kind === 'buret' ? 2.3 : 1.75)).toFixed(3); /* tay kẹp ôm thân buret / cột, trụ đứng trên mặt bàn sau bình */
        if (cl.kepBuret !== yk) { cl.obj.clear(); cl.obj.add(makeBuretClamp({ y: yk, rKep: it.kind === 'buret' ? 0.075 : 0.14 })); if (B.M) doiChatLieu(cl.obj, B.M); cl.kepBuret = yk; }
        cl.home.set(h.home.x, 0, h.home.z); cl.obj.position.copy(cl.home);
      }
    });
    const hosts = {};
    its.filter((it) => it.kind === 'electrode').forEach((it) => { if (it.cam === undefined) it.cam = it.spec.in || null; if (it.cam && B.items[it.cam]) (hosts[it.cam] = hosts[it.cam] || []).push(it); else if (it.obj.parent === B.g) { it.obj.userData.setNam(true); if (!B.seq.busy()) it.obj.position.copy(it.home); } });
    const rLong = (q) => { const U = q.obj.userData; return U.rAt ? U.rAt((U.y0 ?? 0.04) + 0.3) : 0.25; }, lech = lechCau(B, (q) => ({ x: q.home.x, z: q.home.z }), rLong); /* cốc có cầu muối: điện cực lệch ra ngoài, chân cầu lệch vào trong (7b.2) */
    Object.entries(hosts).forEach(([hid, es]) => {
      const h = B.items[hid], U = h.obj.userData, v = B.vessel[hid], y0 = U.y0 ?? 0.04, rr = U.rAt ? U.rAt(y0 + 0.3) : 0.25, sp = h.kind === 'fruit' ? 0.34 : Math.min(rr * 1.15, 0.45), n = es.length;
      es.forEach((e, i) => {
        const L = lech[hid], hc = e.homeCam = V3((n === 1 ? 0 : -sp / 2 + (sp * i) / (n - 1)) + (L ? L.x * L.off : 0), h.kind === 'fruit' ? 0.12 : y0, L ? L.z * L.off : 0); /* chỗ trong bình (toạ độ của bình); e.home giữ chỗ nằm trên bàn của bố cục */
        if (!e.ngoai && e.obj.parent === h.obj) { e.obj.userData.setNam(false); e.obj.position.copy(hc); }
        e.obj.userData.surf = v ? () => v.surfaceY() - h.obj.position.y - hc.y : U.surf ? () => U.surf() - hc.y : e.obj.userData.surf;
      });
    });
    its.filter((it) => it.kind === 'saltbridge').forEach((it) => {
      const o = it.spec.opts || {}, a = B.items[o.tu], b = B.items[o.den]; if (!a || !b) return;
      const la = lech[a.id], lb = lech[b.id], ax = a.home.x - (la ? la.x * la.off : 0), az = a.home.z - (la ? la.z * la.off : 0), bx = b.home.x - (lb ? lb.x * lb.off : 0), bz = b.home.z - (lb ? lb.z * lb.off : 0);
      const yT = Math.max(a.home.y + caoMon(a), b.home.y + caoMon(b)) + 0.16, yD = Math.max(a.home.y, b.home.y) + 0.3, d = Math.hypot(bx - ax, bz - az), U = it.obj.userData;
      it.home.set((ax + bx) / 2, yT, (az + bz) / 2); it.obj.rotation.y = -Math.atan2(bz - az, bx - ax);
      if (Math.abs((U.span || 0) - d) > 0.005 || Math.abs((U.sau || 0) - (yT - yD)) > 0.005) { U.setSpan(d, yT - yD); U.span = d; U.sau = yT - yD; }
      if (!it.ngoai) it.obj.position.copy(it.home);
      if (B.rings[it.id]) B.rings[it.id].position.set(it.home.x, 0.014, it.home.z);
    });
  }
  /* DÂY NỐI: mỗi khung đặt lại hai đầu theo cọc của thiết bị (mau 'do' → cọc +, 'den' / 'vang' → cọc − ... 'vang' với thiết bị: cọc +) hoặc đầu kẹp điện cực; phần đã kéo = B.noi[id].
     Vách ngăn bình điện phân theo opts.mang (hàm (B) → bật) mỗi khung, trừ lúc đang nhấc. */
  function ho06Init(B) {
    B.datHo06 = () => datHo06(B);
    dayCua(B).forEach((sp) => {
      const it = B.items[sp.id]; if (!it) return; const o = sp.opts || {};
      it.obj.position.set(0, 0, 0); it.home.set(0, 0, 0); it.obj.traverse((m) => { m.userData.noFit = true; });
      const end = (ref) => { const id = dauDay(B, ref), q = id && B.items[id]; if (!q || !q.obj.visible) return null; const U = q.obj.userData, cuc = U.cuc ? U.cuc[o.mau === 'den' ? '-' : '+'] : null, loc = cuc || U.dau || V3(0, U.top || 0.5, 0); q.obj.updateWorldMatrix(true, false); return B.g.worldToLocal(q.obj.localToWorld(loc.clone())); };
      const side = (ref) => { const id = dauDay(B, ref), q = id && B.items[id]; if (!q || !q.obj.visible || (q.kind !== 'power' && q.kind !== 'meter')) return null; const dau = o.mau === 'den' ? '-' : '+', sx = q.kind === 'power' ? (dau === '-' ? 1.14 : 1.07) : (dau === '-' ? -0.68 : 0.68), sz = q.kind === 'power' ? -0.78 : -0.42; q.obj.updateWorldMatrix(true, false); const pS = B.g.worldToLocal(q.obj.localToWorld(V3(sx, 0.06, sz))); return { x: pS.x, zB: pS.z }; };
      updaters.push(() => { it.obj.userData.setEnds(it.obj.visible ? end(o.tu) : null, end(o.den), B.noi[sp.id] || 0, side(o.tu), side(o.den)); });
    });
    Object.values(B.items).filter((it) => it.kind === 'cell').forEach((it) => { const m = (it.spec.opts || {}).mang, U = it.obj.userData; updaters.push(() => { if (U.lifting) return; U.setMang(typeof m === 'function' ? !!m(B) : !!m); }); });
  }
  function reset06(B) {
    dayCua(B).forEach((sp) => { B.noi[sp.id] = (sp.opts || {}).san ? 1 : 0; });
    Object.values(B.items).forEach((it) => {
      const U = it.obj.userData;
      if (it.kind === 'buret' || it.kind === 'ioncolumn') { U.setOpen(0); U.setStream(0); U.setDrop(null); it.obj.rotation.set(0, 0, 0); if (U.setNhua) U.setNhua(0); if (U.setThe) U.setThe(false); }
      if (it.kind === 'pipette') { U.setUp(false); U.setFill(0); it.obj.rotation.set(0, it.spec.ry || 0, 0); }
      if (it.kind === 'electrode') { it.ngoai = false; it.cam = it.spec.in || null; const t = it.cam && B.items[it.cam] ? B.items[it.cam].obj : B.g; if (it.obj.parent !== t) t.add(it.obj); it.obj.rotation.set(0, 0, 0); U.setNam(!it.cam); U.setCoat(0); if (!it.cam) it.obj.position.copy(it.home); }
      if (it.kind === 'saltbridge') it.ngoai = false;
      if (it.kind === 'power' || it.kind === 'meter') U.setDoc(0);
      if (it.kind === 'led') U.setOn(0);
      if (it.kind === 'cell') { const m = (it.spec.opts || {}).mang; U.lifting = false; U.mang.position.y = U.y0 + U.mang.geometry.parameters.height / 2; U.setMang(typeof m === 'function' ? !!m(B) : !!m); }
    });
    B.docs = {};
    datHo06(B);
  }
  /* CẮM ĐIỆN CỰC (G5, G2.2: verb dip, item = điện cực, into = [bình hoặc quả]): nhấc điện cực nằm trên bàn, dựng đứng, hạ vào chỗ của nó trong bình (cách đều các cực khác) */
  function camDienCuc(B, s) {
    const e = B.items[s.item], h = B.items[(s.into || [])[0] || s.vessel]; if (!e || !h) return [{ dur: 0.05 }];
    setFocus(B, [e.id, h.id]); let P0, A, T, hi;
    return [{ dur: 0.01, start() { if (e.obj.parent !== B.g) B.g.attach(e.obj); P0 = e.obj.position.clone(); A = P0.clone().add(V3(0, 0.6, 0)); e.cam = h.id; e.ngoai = false; datHo06(B); T = B.g.worldToLocal(h.obj.localToWorld(e.homeCam.clone())); hi = T.clone().add(V3(0, (e.obj.userData.H || 1) + 0.3, 0)); } },
      { dur: 0.45, fn: (k) => e.obj.position.lerpVectors(P0, A, k) }, { dur: 0.02, start() { e.obj.userData.setNam(false); } },
      { dur: 0.6, fn: (k) => e.obj.position.lerpVectors(A, hi, k) }, { dur: 0.55, fn: (k) => e.obj.position.lerpVectors(hi, T, k) },
      { dur: 0.02, start() { h.obj.add(e.obj); e.obj.position.copy(e.homeCam); } }];
  }
  /* CÂN ĐIỆN CỰC (G2.2: { verb: 'weigh', item: điện cực, tool: cân }): tháo kẹp dây, nhấc khỏi bình, đặt nằm trên đĩa cân, màn cân hiện s.g (số hoặc hàm (B) → gam; không khai thì
     giáo án gọi B.doc(cân, gam, 'g') trong apply), nhấc lại, cắm về chỗ cũ, kẹp dây lại. Cân không báo số khi điện cực còn trong bình (7b.1) */
  function canDienCuc(B, s) {
    const e = B.items[s.item], sc = B.items[s.tool], SU = sc.obj.userData, h = e.cam && B.items[e.cam], nam0 = !!e.obj.userData.nam, gam = typeof s.g === 'function' ? s.g(B) : s.g;
    const ws = dayCua(B).filter((w) => { const o = w.opts || {}; return dauDay(B, o.tu) === e.id || dauDay(B, o.den) === e.id; }), giu = {};
    setFocus(B, [e.id, sc.id, ...(h ? [h.id] : [])]); let P0, hi, pan, panHi;
    return [{ dur: 0.3, start() { ws.forEach((w) => { giu[w.id] = B.noi[w.id] || 0; }); }, fn: (k) => ws.forEach((w) => { B.noi[w.id] = giu[w.id] * (1 - k); }) },
      { dur: 0.01, start() { if (e.obj.parent !== B.g) B.g.attach(e.obj); P0 = e.obj.position.clone(); hi = P0.clone().add(V3(0, (e.obj.userData.H || 1) + 0.25, 0)); pan = sc.obj.position.clone().add(SU.panTop || V3(0, 0.25, 0)).add(V3(0, 0.03, 0)); panHi = pan.clone().add(V3(0, 0.8, 0)); } },
      { dur: 0.5, fn: (k) => e.obj.position.lerpVectors(P0, hi, k) }, { dur: 0.7, fn: (k) => e.obj.position.lerpVectors(hi, panHi, k) },
      { dur: 0.45, start() { e.obj.userData.setNam(true); }, fn: (k) => e.obj.position.lerpVectors(panHi, pan, k) },
      { dur: 1.0, start() { if (gam != null && SU.setValue) SU.setValue(gam); } },
      { dur: 0.45, fn: (k) => e.obj.position.lerpVectors(pan, panHi, k) },
      { dur: 0.7, start() { if (!nam0) e.obj.userData.setNam(false); }, fn: (k) => e.obj.position.lerpVectors(panHi, hi, k) }, /* BM_01: điện cực chưa cắm (nam0) giữ nằm ngang khi về chỗ nghỉ */
      { dur: 0.5, fn: (k) => e.obj.position.lerpVectors(hi, P0, k) },
      { dur: 0.35, start() { if (h) { h.obj.add(e.obj); e.obj.position.copy(e.homeCam || e.home); } else e.obj.userData.setNam(nam0); }, fn: (k) => ws.forEach((w) => { B.noi[w.id] = giu[w.id] * k; }) }];
  }
  /* ---------- HỌ DỤNG CỤ ĐỢT 07 (06/12, FINAL 7b.2): kit/ho_07_3d.js ---------- */
  const ho7 = taoHo07({ setFocus: (...a) => setFocus(...a), xuongBan: (...a) => xuongBan(...a), caoMon, hopThan, stage, host, updaters, doiChatLieu });
  const hoNt = taoHoNguyenTu3d({ setFocus: (...a) => setFocus(...a) }); /* BM_05: họ nguyên tử */
  // ---------- Trạng thái một bàn ----------
  function reset(B) {
    B.focus = null; B.focusHold = 0; FIT.key = ''; FIT.age = 9;
    B.dipped = null; B.stirring = null; canhBao(null);
    if (B.datLop && B.khoaAn() !== B.anKey) B.datLop(); /* bàn theo lớp: món cất theo bước vừa hiện hay ẩn thì xếp lại trước khi đưa mọi thứ về chỗ */
    // atBy(B) (27/11): món đổi chỗ theo bước của bài (cùng một ống đứng ở lỗ khác nhau giữa các bước); trả [x, z] hoặc [x, y, z], trả null thì giữ chỗ cũ
    Object.values(B.items).forEach((it) => { const p = it.spec.atBy && it.spec.atBy(B); if (p) { it.home.set(p[0], p.length === 3 ? p[1] : 0, p[p.length - 1]); it.obj.position.copy(it.home); } });
    B.st = {}; B.level = { ...(B.d.ref || {}) }; B.run = null; B.done07 = false; B.loaded = false; B.rinsing = false; B.stream.visible = false; B.pulse = {}; if (B.counter) count(B, null); (B.streams || []).forEach((st) => { st.visible = false; });
    Object.entries(B.tagEls).forEach(([id, el]) => { stage.setTag(B.id + '/' + id, { done: false }); el.classList.remove('is-pop'); });
    Object.values(B.vessel).forEach((v) => { v.o.position.copy(v.item.home); v.o.rotation.z = 0; v.clear(); v.setFill(B.d.prefill ? 1 : 0); });
    Object.values(B.items).forEach((it) => {
      const U = it.obj.userData;
      if (!it.K.vessel) it.obj.position.copy(it.home);
      if (it.kind === 'spatula') { it.obj.rotation.x = 0; if (it.rest) it.obj.rotation.z = it.rest; }
      if (it.kind === 'bottle' || it.kind === 'jar' || it.kind === 'dropper') { it.obj.rotation.z = 0; U.cap.visible = true; if (U.shadow) U.shadow.visible = true; }
      if (U.pip) { U.pip.position.set(0, U.seat, 0); U.setOut(false); U.setLoad(0); } // ống hút về đúng lọ của nó
      if (it.kind === 'dish') { U.setContent(true); U.holder.scale.setScalar(1); }
      if (it.kind === 'cylinder') { it.obj.rotation.x = 0; U.setVolume(0); }
      if (it.kind === 'balance') U.setValue(null);
      if (it.kind === 'spatula') U.holder.clear();
      if (it.kind === 'tongs') U.setUp(false);
      if (it.kind === 'rod') { U.setUp(false); it.obj.rotation.set(0, it.spec.ry || 0, 0); } /* E25: đũa về nằm ngang */
      if (it.kind === 'dish') it.obj.rotation.set(0, it.spec.ry || 0, 0); /* E28: đĩa cân nghiêng đổ (tip) về phẳng */
      if (it.kind === 'lamp') U.capOn();
      if (it.kind === 'gasrig') { U.setVolume(0); U.setOpen(1); }
      if (it.kind === 'timer') U.setTime(0);
      if (it.kind === 'thermo' || it.kind === 'hotplate') U.setTemp(25);
      if (it.kind === 'sink') U.setFlow(false);
      if (U.setOn) U.setOn(false); if (U.setFizz) U.setFizz(0); if (it.kind === 'gasmeter') U.set(0); if (U.setScene) U.setScene(null); if (it.haze) it.haze.set(0);
    });
    reset06(B);
    ho7.reset(B);
    hoNt.reset(B);
    B.pipes.forEach((p) => { p.show(!B.d.pipesOff && !(B.anLap07 && B.anLap07(p.key))); p.set(0); }); B.data = {}; if (B.d.init) B.d.init(B);
    Object.values(B.items).forEach((it) => { if (it.spec.show) it.obj.visible = !!it.spec.show(B); if (it.cup) it.cup.visible = it.obj.visible; }); // món chỉ dùng ở bước khác thì cất đi; thìa cất thì cất cả cốc cắm thìa (05/12, đợt 02 CHEM10-12 3D bước 4: cốc rỗng còn trên bàn)
  }
  // Khí có màu đầy trong một món: khối trụ (hoặc hộp) mờ nằm gọn trong hình của món, dựng lúc cần lần đầu.
  function hazeOf(it) {
    if (it.haze) return it.haze;
    const o = it.obj, box = new THREE.Box3(), tmp = new THREE.Box3(), p = o.getWorldPosition(V3()); o.updateWorldMatrix(true, true);
    o.traverse((m) => { if (!m.isMesh || !m.visible || m.renderOrder === 0 || m.renderOrder >= 7) return; m.geometry.computeBoundingBox(); box.union(tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); });
    if (box.isEmpty()) box.set(V3(-0.3, 0, -0.3).add(p), V3(0.3, 0.8, 0.3).add(p));
    const sz = box.getSize(V3()), c = box.getCenter(V3()).sub(p), round = Math.abs(sz.x - sz.z) < 0.25 * Math.max(sz.x, sz.z) && sz.x < 1.5;
    const geo = round ? new THREE.CylinderGeometry(Math.min(sz.x, sz.z) * 0.36, Math.min(sz.x, sz.z) * 0.36, sz.y * 0.7, 28) : new THREE.BoxGeometry(sz.x * 0.86, sz.y * 0.8, sz.z * 0.8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xb5d334, transparent: true, opacity: 0, depthWrite: false }), m = new THREE.Mesh(geo, mat);
    m.position.set(c.x, round ? box.min.y - p.y + sz.y * 0.4 : c.y, c.z); m.renderOrder = 5; m.visible = false; o.add(m);
    m.renderOrder = 60; // vẽ sau tấm ảnh dụng cụ (kiểu E xếp từ 20 trở lên) để khí màu không bị lớp kính nuốt mất
    it.haze = { set(k, hex) { m.visible = k > 0.01; mat.opacity = Math.min(0.72, k * 0.72); if (hex) mat.color.set(hex); } };
    return it.haze;
  }
  // Ống dẫn khí từ món a (đầu nhánh port, nhánh ra nắp chữ T, hoặc miệng) tới món b; tự dựng lại đường ống mỗi khi món đầu mút dời chỗ (BM_03 mục 7: sau assemble / datHo07).
  function makePipe(B, a, b) {
    const GLASS = new THREE.Color(0xd9e4ea), wm = new THREE.MeshStandardMaterial({ color: 0xd9e4ea, roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false });
    const wall = new THREE.Mesh(new THREE.BufferGeometry(), wm); wall.renderOrder = 4; wall.userData.noFit = true; B.g.add(wall);
    const pm = new THREE.MeshBasicMaterial({ color: 0xb5d334, transparent: true, opacity: 0.9, depthWrite: false }), puffs = [];
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), pm); m.renderOrder = 61; m.visible = false; m.userData.noFit = true; B.g.add(m); puffs.push(m); }
    let curve = null, sig = '', k = 0, t = 0, on = true;
    const outP = () => {
      const p = a.obj.position, U = a.obj.userData;
      if (U.port) return p.clone().add(U.port.clone().applyQuaternion(a.obj.quaternion));
      if (a.kind === 'gaswash') return p.clone().add(V3(0.23, (U.top || 1.15) * 0.92, 0));
      return p.clone().add(V3(0.06, caoMon(a), 0));
    };
    const rebuild = () => {
      const pa = outP(), bp = !(B.lap07 && B.lap07[b.id]) && b.spec.away && b.obj.position.distanceTo(b.home) > 0.1 ? b.home : b.obj.position, BU = b.obj.userData, key = [pa.x, pa.y, pa.z, bp.x, bp.y, bp.z].map((v) => v.toFixed(3)).join('|');
      if (key === sig && curve) return; sig = key;
      let pts;
      if (b.kind === 'gaswash') { /* bình rửa khí: nối vào nhánh trái nắp chữ T như 2D */
        const inOff = (BU.inPort ? BU.inPort.clone() : V3(-0.23, (BU.top || 1.15) * 0.92, 0)).applyQuaternion(b.obj.quaternion);
        const pb = bp.clone().add(inOff), mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2;
        pts = [pa, V3(pa.x + (mx - pa.x) * 0.6, pa.y, pa.z + (mz - pa.z) * 0.6), V3(pb.x + (mx - pb.x) * 0.6, pb.y, pb.z + (mz - pb.z) * 0.6), pb];
      } else {
        const hb = BU.mouthY ?? caoMon(b), mx = b.kind === 'tube' ? bp.x : bp.x - 0.07, mz = bp.z, pbM = V3(mx, bp.y + hb + 0.04, mz), pbIn = V3(mx, bp.y + hb * (b.kind === 'gasjar' ? 0.35 : b.kind === 'tube' ? 0.14 : 0.25), mz);
        const hy = Math.max(pa.y, pbM.y) + 0.24, x1 = pa.x + Math.sign(mx - pa.x || 1) * Math.min(0.16, Math.abs(mx - pa.x) * 0.35);
        pts = [pa, V3(x1, hy, pa.z), V3(mx, hy, mz), pbM, pbIn];
      }
      curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.25);
      if (wall.geometry) wall.geometry.dispose();
      wall.geometry = new THREE.TubeGeometry(curve, 48, 0.032, 10, false);
    };
    rebuild();
    updaters.push((dt) => {
      if (on && wall.visible) rebuild();
      if (k <= 0.01 || !curve) return;
      t = (t + dt * 0.45) % 1; puffs.forEach((m, i) => { m.visible = true; m.position.copy(curve.getPointAt((t + i / puffs.length) % 1)); });
    });
    return { rebuild, show(v) { on = !!v; wall.visible = on; if (on) rebuild(); else { k = 0; puffs.forEach((m) => { m.visible = false; }); } }, set(v, hex) { if (!on) return; k = v || 0; if (hex) pm.color.set(hex); pm.opacity = 0.35 + 0.6 * k; wm.color.copy(GLASS).lerp(pm.color, Math.min(1, k) * 0.7); wm.opacity = 0.55 + 0.35 * Math.min(1, k); if (k <= 0.01) puffs.forEach((m) => { m.visible = false; }); } };
  }
  const optsOf = (s) => s.options || [{ v: true, item: s.item }];
  // Việc có LƯỢNG TỰ CHỌN (s.range = { min, max, step, digits, unit }): con số do học sinh đặt, chỉ bị chặn bởi sức chứa của dụng cụ.
  // Chưa đặt thì lấy mức của bài (B.d.ref).
  const snap = (r, v) => +Math.min(r.max, Math.max(r.min, Math.round(v / r.step) * r.step)).toFixed(r.digits || 0);
  const wantOf = (B, s) => snap(s.range, B.want[s.var] ?? (B.d.ref || {})[s.var] ?? s.range.min);
  const pickOpt = (B, s, k) => (s.options ? s.options[k ?? 0] : s.range ? { v: k ?? wantOf(B, s) } : null);
  // Một việc làm được khi: bàn đang rảnh, chưa khởi động, mọi việc bắt buộc đứng trước đã xong, và việc này chưa làm (hoặc được làm lại).
  function can(B, s) {
    if (B.seq.busy() || (B.run && !s.free) || B.off.has(s.id)) return false; // free: việc làm được cả khi đang chạy (bật/tắt quạt, nhấc cốc)
    if ((s.needs || []).some((id) => !B.st[id]) || (s.until && B.st[s.until])) return false; // until: việc được làm lại cho tới khi việc kia xong
    for (const p of B.d.steps) { if (p === s) break; if (!p.optional && !B.off.has(p.id) && !B.st[p.id]) return false; }
    return !B.st[s.id] || !!s.repeat;
  }
  // Việc kế tiếp: việc bắt buộc đầu tiên chưa làm. Việc khai due(B) (28/11, luật chung) thì là việc kế tiếp khi due(B) đúng, kể cả việc không bắt buộc hay làm đi làm lại
  // (ví dụ bật quạt tủ hút TRƯỚC khi sinh khí, LUAT_THAO_TAC T9). Bài không khai due thì như cũ.
  const nextStep = (B) => (B.run ? null : B.d.steps.find((s) => !B.off.has(s.id) && (s.due ? !!s.due(B) : !s.optional && !B.st[s.id])) || null);
  /* BM_04 (mục 21): bàn không có việc role 'start': lượt hoàn tất khi đã làm hết việc bắt buộc, không còn việc due và mọi đèn đã tắt */
  const xongKhongStart = (B) => !B.run && !(B.d.steps || []).some((s) => !B.off.has(s.id) && s.role === 'start') && (B.d.steps || []).some((s) => !B.off.has(s.id) && !s.optional && B.st[s.id]) && !nextStep(B) && !Object.values(B.den07 || {}).some(Boolean);
  const daXongLuot = (B) => !!(B.run && B.run.done) || xongKhongStart(B);
  /* 05/12 (FINAL CH1): lựa chọn MỜ khi giá trị đã gán ở việc khác cùng group (gán nhãn: một nhãn một ống), hoặc giáo án khai o.off(B). Bộ máy chặn, bài không vá DOM */
  function optOff(B, s, o) { return !!((s.group && B.d.steps.some((t) => t !== s && t.group === s.group && B.st[t.id] && B.level[t.var] === o.v && !(B.st[s.id] && B.level[s.var] === o.v))) || (o.off && o.off(B))); }
  function act(B, s, opt, instant) {
    if (s.verb === 'assemble' && !B.seq.busy() && !B.run && !B.st[s.id]) { const m = ho7.chan(B, s, opt); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* 7b đợt 07 G4.2: lắp sai thứ tự, lời nhắc nói món cần lắp trước */
    if (!can(B, s)) return false;
    if (opt && s.options && optOff(B, s, opt)) return false;
    const o = opt || optsOf(s)[0];
    if (s.guard) { const m = s.guard(B, o); if (m) { if (!instant) say(m); return false; } } // giáo án chặn việc kèm lời nhắc
    { const m = ho7.chan(B, s, o); if (m) { B.chan = m; if (!instant) say(m); return false; } ho7.canh(B, s); } /* 7b đợt 07: gác lửa, G3.5, G4.3 (ho_07_chung.js); cảnh báo áp G4.5 */
    { const m = hoNt.chan(B, s); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* BM_05: chặn di chuyển nam châm khi cao thế bật, chặn thay lá vàng khi cửa trập α mở */
    if (s.verb === 'switch') { const it = B.items[s.item], m = chanMachHo(B, s, !!(it && it.obj.userData.on)); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* G2.3: mạch hở không bật nguồn; B.chan = lời nhắc vừa chặn: lab.act không nói đè câu "Làm việc này trước" */
    const seq = VERBS[s.verb](B, s, o);
    const fin = () => { B.st[s.id] = true; if (s.var) B.level[s.var] = o.v; if (s.apply) s.apply(B, o); if (cb.act) cb.act(B.id, s.id, s.options ? s.options.indexOf(o) : s.range ? o.v : undefined); if (s.role === 'start') { B.run = { t: 0, done: false, row: null, marks: B.d.chem && B.d.chem.marks ? B.d.chem.marks(B).filter((m) => m.at != null) : [] }; if (!instant && B.lop) setFocus(B, cumPhanUng(B)); } else if (!B.done07 && xongKhongStart(B)) { B.done07 = true; if (cb.done) cb.done(B.id, B.d.chem && B.d.chem.row ? B.d.chem.row(B) : null); } emit(B); }; /* lần chạy bắt đầu: cận cảnh chuyển sang cụm phản ứng (bình, giấy X, xi-lanh, đồng hồ) tới khi chạy xong (H1, H2) */
    if (!seq.length) { fin(); return true; }
    B.seq.play(seq, fin); if (instant) B.seq.flush(); else emit(B);
    return true;
  }
  // Chạm một món trên bàn: tìm việc mà món này tham gia, làm việc đầu tiên đang làm được; không thì nói việc cần làm trước.
  function hand(B, itemId) {
    if (active !== B.id) { if (cb.pick) cb.pick(B.id); return; }
    const sp = B.items[itemId] && B.items[itemId].spec, info = sp && sp.role ? `${sp.tag || sp.id}: ${sp.role}` : '';
    const tell = (t) => say(info && t ? `${info}. ${t}` : t || info); // chạm món nào cũng hiện tên và vai trò của nó (DEFINE 3b)
    if (!hands) return tell(handsMsg);
    if (B.seq.busy()) return tell('Đang thao tác, chờ một chút.');
    if (B.d.rinse && (itemId === B.d.rinse.sink || itemId === B.d.rinse.wash || itemId === B.d.rinse.waste)) return void rinse(B); // chạm vòi, bình tia hoặc cốc thải: làm lại
    if (B.d.touch) { const m = B.d.touch(B, itemId); if (m) return tell(m); } // giáo án tự nhắc khi chạm món này (ví dụ bước dùng bảng bên phải)
    if (B.run && !B.d.steps.some((s) => s.free && (s.item === itemId || (s.items || []).includes(itemId)) && can(B, s))) return tell(B.run.done ? 'Thí nghiệm đã xong. Chạm vòi nước để rửa dụng cụ, rồi làm lại với điều kiện khác.' : 'Đang phản ứng: nhìn dụng cụ đo và số ở bảng bên phải.');
    const hits = [];
    B.d.steps.forEach((s) => {
      (s.options || []).forEach((o) => { if (o.item === itemId) hits.push([s, o]); });
      if (s.item === itemId || (s.items || []).includes(itemId)) hits.push([s, s.options ? cycle(B, s) : s.range ? { v: wantOf(B, s) } : null]);
    });
    const ok = hits.find(([s, o]) => can(B, s) && !(o && s.var && B.st[s.id] && B.level[s.var] === o.v));
    if (ok) { if (info) say(info); return void act(B, ok[0], ok[1]); }
    const same = hits.find(([s]) => s.range && can(B, s)); // đã làm đúng con số đang đặt
    if (same) return tell(`Đang có đúng ${String(same[1].v).replace('.', ',')} ${same[0].range.unit}. Muốn đổi thì kéo thanh hoặc nhập số khác ở bảng bên phải, rồi chạm lại.`);
    const it = B.items[itemId];
    if (!hits.length) return tell(it.spec.say || 'Món này không cần chạm: nó tự làm việc khi thí nghiệm chạy.');
    const s = hits[0][0], n = nextStep(B);
    if (B.off.has(s.id)) return tell(s.offSay || 'Món này chưa dùng ở bước này.');
    tell(n && n !== s && !B.st[n.id] && B.d.steps.indexOf(n) < B.d.steps.indexOf(s) ? `Làm việc này trước: ${n.label}.` : `Việc "${s.label}" đã làm. Muốn đổi thì chạm vòi nước để rửa dụng cụ trước.`);
  }
  // Món không gắn với từng lựa chọn (đèn cồn, lọ bột): mỗi lần chạm chuyển sang lựa chọn kế tiếp
  // Lần chạm đầu lấy mức mặc định (mức chuẩn nếu có trong các lựa chọn, không thì lựa chọn đầu); các lần sau chuyển tiếp.
  function cycle(B, s) { const i = s.options.findIndex((o) => o.v === B.level[s.var]); return !B.st[s.id] ? s.options[Math.max(i, 0)] : s.options[(i + 1) % s.options.length]; }

  // ---------- ĐỘNG TÁC của món đồ (dùng chung cho mọi bài) ----------
  // Rót: nhấc lọ, nghiêng, rót thành dòng vào từng bình, trả lọ về chỗ. Lọ luôn nghiêng từ phía ngoài cặp bình.
  // opt.front: nghiêng từ phía trước mặt (dùng cho ống đong, để không vướng xi-lanh hai bên). opt.drain: nguồn là ống đong, vơi dần và chia đều cho các bình.
  function pourSeq(B, bi, targets, [f0, f1], { thin = false, front = false, drain = false } = {}) {
    const bo = bi.obj, U = bo.userData, REST = bi.home, ML = U.top - 0.03, seq = [], st = B.stream, sv = B.vessel[bi.id], cap = (on) => { if (U.cap && U.cap.isObject3D) U.cap.visible = on; if (U.shadow && U.shadow.isObject3D) U.shadow.visible = on; };
    // chai trên kệ (bàn theo lớp): nhấc lên, kéo ra khỏi gờ trước của kệ rồi mới xuống trước bình đích; rót xong đi ngược lại, về đúng chỗ trên kệ
    const OUT = bi.tang === 'T3' ? REST.clone().add(V3(0, 0.3, KE3.sau * 0.5 + 0.55)) : null;
    if (OUT) seq.push({ dur: 0.45, start() { cap(false); }, fn: (k) => { bo.position.lerpVectors(REST, OUT, k); } });
    let prev = OUT || REST;
    targets.forEach((v, n) => {
      const m = v.mouth(), dx = m.x < B.cx - 0.01 ? -1 : m.x > B.cx + 0.01 ? 1 : (REST.x <= m.x ? -1 : 1), tilt = front ? -1.75 : 1.75 * dx, from = prev;
      const POUR = front ? V3(m.x, m.y + 0.2, m.z + 0.35 * v.R) : V3(m.x + 0.35 * v.R * dx, m.y + 0.2, m.z);
      const HOVER = front ? V3(POUR.x, POUR.y - ML * Math.cos(tilt), POUR.z - ML * Math.sin(tilt)) : V3(POUR.x + ML * Math.sin(tilt), POUR.y - ML * Math.cos(tilt), m.z);
      const setTilt = (a) => { if (front) bo.rotation.x = a; else bo.rotation.z = a; };
      let v0 = 0, share = 0, sf0 = 0; v.klr = ho7.klrCuaLo(bi);
      seq.push(
        { dur: 0.5, start() { cap(false); }, fn: (k) => { bo.position.lerpVectors(from, HOVER, k); bo.position.y += Math.sin(Math.PI * k) * 0.35; } },
        { dur: 0.35, fn: (k) => setTilt(tilt * k) },
        { dur: thin ? 0.6 : 0.9, ease: lin, start() { st.material.color.copy(sv && sv.fill > 0.005 ? sv.liquid.material.color : TMP.set(PAL.water)); st.visible = true; st.scale.x = st.scale.z = thin ? 0.4 : 1; if (drain) { v0 = U.mL; share = v0 / (targets.length - n); } else if (sv) sf0 = sv.fill; },
          fn: (k) => { if (!thin) v.setFill(f0 + (f1 - f0) * k); if (drain) U.setVolume(v0 - share * k); else if (sv && targets.length === 1) sv.setFill(sf0 * (1 - k)); const yb = v.surfaceY(), len = Math.max(0.05, POUR.y - yb); st.position.set(POUR.x, yb + len / 2, POUR.z); st.scale.y = len; } },
        { dur: 0.3, start() { st.visible = false; st.material.color.set(PAL.water); }, fn: (k) => setTilt(tilt * (1 - k)) });
      prev = HOVER;
    });
    const last = prev;
    if (OUT) seq.push({ dur: 0.5, fn: (k) => { bo.position.lerpVectors(last, OUT, k); bo.position.y += Math.sin(Math.PI * k) * 0.35; } }, { dur: 0.4, fn: (k) => { bo.position.lerpVectors(OUT, REST, k); } }, { dur: 0.02, fn: () => cap(true) });
    else seq.push({ dur: 0.5, fn: (k) => { bo.position.lerpVectors(last, REST, k); bo.position.y += Math.sin(Math.PI * k) * 0.35; } }, { dur: 0.02, fn: () => cap(true) });
    return seq;
  }
  // Dựng mẩu chất rắn được thả theo khai solid của việc 'drop' (xem đầu tệp): chất trong kho (chem) hoặc đá vôi theo form của từng mẩu
  function dropSolid(S, form, B) {
    const size = typeof S.size === 'function' ? S.size(B) : S.size, o = {};
    if (size != null) o.size = size; if (S.color != null) o.color = S.color;
    const m = S.chem ? makeChemSolid(S.chem) : (S.makeSample || makeSolid)(form || S.form, o);
    if (S.scale != null) m.scale.setScalar(S.scale);
    if (S.rot) Object.entries(S.rot).forEach(([ax, a]) => { m.rotation[ax] = a; });
    return m;
  }
  /* E17 (05/12): mẩu dài hơn lòng bình hẹp (đinh Fe vào ống nghiệm) thì dựng đứng hơi nghiêng ngay từ lúc gắp; khi tới đáy đặt cho đáy mẩu chạm đáy bình, giữa lòng bình */
  const hop = (obj) => { const p = obj.parent; if (p) p.remove(obj); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj); if (p) p.add(obj); return b; };
  function dungTrongBinh(v, obj) {
    const b = hop(obj), ex = b.max.x - b.min.x, ez = b.max.z - b.min.z, lim = 1.8 * (v.R || 0.1);
    if (Math.max(ex, ez) <= lim) return;
    if (ex >= ez) obj.rotateZ(Math.PI / 2 - 0.16); else obj.rotateX(Math.PI / 2 - 0.16);
  }
  function datDayBinh(v, obj) {
    const b = hop(obj); obj.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); v.solids.clear(); v.solids.add(obj);
  }
  // Chế độ một bình (B.solo = 'ref' hoặc 'exp'): chỉ bình đó và đồ của nó (món khai of: ...) tham gia.
  const inPlay = (B, key) => !B.solo || key === B.solo;
  const vesselsOf = (B, keys) => keys.filter((k) => inPlay(B, k)).map((k) => B.vessel[k]);
  const rigsOf = (B, ids) => (ids || []).filter((id) => inPlay(B, B.items[id].spec.of)).map((id) => B.items[id].obj.userData);
  // ---------- LUẬT THAO TÁC 26/11 (LUAT_THAO_TAC.md): ống hút, bộ đếm, cận cảnh, rửa đúng thứ tự ----------
  // Thời điểm từng giọt rời đầu ống hút (giây): 5 giọt đầu cách nhau 0,28 s (đủ đếm), sau đó nhanh dần; các giọt sau giọt thứ 6 gói trong 1 s (H6: thao tác 1,5 đến 4 s)
  function dropTimes(n) {
    const T = []; let t = 0;
    for (let i = 0; i < n; i++) { T.push(t); t += i < 4 ? 0.28 : Math.max(0.04, 0.28 * Math.pow(0.8, i - 3)); }
    if (n > 6 && T[n - 1] - T[5] > 1) { const t5 = T[5], sc = 1 / (T[n - 1] - t5); for (let i = 6; i < n; i++) T[i] = t5 + (T[i] - t5) * sc; }
    return T;
  }
  // Bộ đếm cạnh ống đang nhận chất ("Nước chlorine · 7/20 giọt", "Sodium bromide · 1 mL"); v = null thì cất đi
  function count(B, v, text, tip = null) {
    const id = B.id + '/__dem';
    if (!B.counter) { // đặt bên phải ống, cách thân ống đúng nửa bề ngang chữ trên màn hình (không đè ống, không đè dung dịch)
      const w = V3(), cam = stage.camera, el = stage.addTag(id, '', () => {
        const c = B.counter.v; if (!c) return w.set(0, -99, 0);
        if (B.counter.tip) return B.counter.tip();
        c.o.getWorldPosition(w); const d = Math.max(0.5, cam.position.distanceTo(w)), px = host.clientHeight / (2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
        return w.add(V3((el.offsetWidth / 2 + 18) / px + c.R, c.H * 0.32, 0));
      }, { color: B.d.color });
      B.counter = { v: null }; stage.setTag(id, { visible: false });
    }
    B.counter.v = v; B.counter.tip = tip; stage.setTag(id, v ? { text, visible: true, active: true } : { visible: false });
  }
  // CẬN CẢNH (H1, H2): bàn khai closeup thì lúc đang thao tác khung tự phóng tới cụm món đang dùng (ids + các điểm extra, toạ độ phòng), xong thì lùi ra (xem fitPoints, fitUpdate)
  /* ống đang ngâm (verb dip) về giá: gọi lúc phản ứng xong */
  function dipVe(B, ngay) { const its = (B.dipped || []).map((id) => B.items[id]).filter(Boolean); B.dipped = null; if (!its.length) return; if (ngay || B.seq.busy()) { its.forEach((it) => it.obj.position.copy(it.home)); return; } B.seq.play(its.map((it) => { const p = it.obj.position.clone(), q = it.home.clone(); return { dur: 0.6, fn: (k) => { it.obj.position.lerpVectors(p, q, k); it.obj.position.y += Math.sin(Math.PI * k) * 1.1; } }; }), () => emit(B)); }
  function setFocus(B, ids, extra = []) { if (!B.d.closeup) return; B.focusN = (B.focusN || 0) + 1; B.focus = { ids: ids.filter((id) => B.items[id]), extra, key: B.focusN }; B.focusHold = B.d.closeupHold || 0.8; FIT.slow = 1.6; glide(); }
  /* Cụm phản ứng của bàn (03/12, bàn theo lớp): các bình đang hiện, giấy chữ X, xi-lanh đo khí, đồng hồ — cụm cận cảnh lúc phản ứng chạy (H1, H2) */
  const cumPhanUng = (B) => Object.values(B.items).filter((it) => it.obj.visible && (B.vessel[it.id] || ['gasrig', 'timer', 'xpaper', 'clamp'].includes(it.kind))).map((it) => it.id);
  /* LỌ TRÊN KỆ mang xuống bàn (03/12, bàn theo lớp; LUAT_THAO_TAC T1 "lọ ĐỨNG YÊN trên bàn", T5): nhấc ra khỏi gờ kệ, đặt xuống mặt bàn ngay trước chân kệ;
     xong việc thì đi ngược lại về đúng chỗ trên kệ. Dùng cho lọ nhỏ giọt có ống hút và lọ bột trước khi xúc (thìa, ống hút không phải luồn qua thanh kệ). */
  function xuongBan(B, it) {
    const o = it.obj, REST = it.home.clone(), OUT = REST.clone().add(V3(0, 0.3, KE3.sau * 0.5 + 0.55)), DOWN = V3(REST.x, 0, OUT.z);
    return { down: [{ dur: 0.45, fn: (k) => o.position.lerpVectors(REST, OUT, k) }, { dur: 0.5, fn: (k) => o.position.lerpVectors(OUT, DOWN, k) }],
      up: [{ dur: 0.5, fn: (k) => o.position.lerpVectors(DOWN, OUT, k) }, { dur: 0.45, fn: (k) => o.position.lerpVectors(OUT, REST, k) }] };
  }
  /* Chuỗi dựng muộn: f() chỉ được gọi lúc tới lượt (món đã đứng ở chỗ mới, cận cảnh đặt đúng lúc), rồi chèn vào ngay sau bước giữ chỗ */
  const muon = (seq, f) => ({ dur: 0.01, start() { seq.splice(seq.indexOf(this) + 1, 0, ...f()); } });
  const fmtMl = (x) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1).replace('.', ','));
  // Ống hút của lọ (opts.pip): lọ ĐỨNG YÊN; rút ống hút thẳng lên khỏi lọ, đưa tới ngay trên miệng ống (thẳng đứng, đầu ống hút cách miệng 0,7 cm, không chạm), rồi:
  //   việc nhỏ giọt: từng giọt rơi (dropTimes), bộ đếm "7/20 giọt", mực dâng theo từng giọt (dropMl mL mỗi giọt, mặc định 0,05);
  //   việc khai ml: hút rồi bóp từng lần drawMl mL (mặc định 1), bộ đếm "1 mL", "2 mL", mực dâng đúng lượng;
  //   xong trả ống hút về ĐÚNG lọ của nó. Mỗi khi lượng trong ống đổi gọi during(B, o, k) của việc (k từ 0 tới 1) để giáo án đổi màu dần theo kho hoá học.
  function pipSeq(B, s, o) {
    if (typeof s.ml === 'function') s = { ...s, ml: s.ml(B) }; /* E23 (05/12, đề 11-47): s.ml là hàm (B) → số mL tính theo bàn lúc làm */
    const itemId = (o && o.item) || s.item, src = B.items[itemId], so = src.obj, U = so.userData, P = U.pip, v = B.vessel[s.into[0]], hex = s.drop || '#dcecf5', label = src.spec.tag || ''; v.klr = ho7.klrCuaLo(src);
    so.updateWorldMatrix(true, false); B.g.updateWorldMatrix(true, false);
    const toLocal = (p) => so.worldToLocal(B.g.localToWorld(p.clone())), m = v.mouth(), tipW = V3(m.x, m.y + 0.07, m.z);
    const seat = V3(0, U.seat, 0), lift = V3(0, U.seat + U.stemLen + 0.12, 0), over = toLocal(V3(m.x, tipW.y - U.tipY, m.z));
    const arc = (a, b, hop) => (k) => { P.position.lerpVectors(a, b, k); P.position.y += Math.sin(Math.PI * k) * hop; };
    const wTop = B.g.localToWorld(V3(m.x, tipW.y - U.tipY + 0.32, m.z)); // đỉnh bóp cao su khi ống hút ở trên miệng ống: cụm cận cảnh gồm cả nó
    setFocus(B, [itemId, s.into[0]], [wTop]); // nấc rộng: thấy lọ đứng yên và ống hút được rút ra, đưa tới
    const tight = () => setFocus(B, [s.into[0]], [B.g.localToWorld(V3(m.x, tipW.y + 0.12, m.z))]); // nấc sát: ống nghiệm và đầu ống hút, để giọt rơi và màu đổi thấy rõ (H1, H2)
    if (s.ml) {
      const per = s.drawMl || 1, draws = Math.max(1, Math.round(s.ml / per)), dF = v.fillOf(per), st = B.stream, seq = [];
      let f0 = 0;
      for (let d = 0; d < draws; d++) seq.push(
        { dur: 0.2, start() { U.setLoad(0.6, hex); if (!d) count(B, v, `${label} · 0 mL`); } }, // bóp rồi thả bóp cao su khi đầu ống hút trong dung dịch: dung dịch vào ống hút
        { dur: 0.3, start() { U.setOut(true); }, fn: (k) => P.position.lerpVectors(seat, lift, k) },
        { dur: 0.35, fn: arc(lift, over, 0.1) },
        { dur: 0.5, ease: lin, start() { f0 = v.fill; st.visible = true; st.scale.x = st.scale.z = 0.35; },
          fn: (k) => { v.setFill(f0 + dF * k); U.setLoad(0.6 * (1 - k)); const yb = v.surfaceY(), len = Math.max(0.05, tipW.y - yb); st.position.set(m.x, yb + len / 2, m.z); st.scale.y = len; count(B, v, `${label} · ${fmtMl((d + k) * per)} mL`); if (s.during) s.during(B, o, (d + k) / draws); } },
        { dur: 0.35, start() { st.visible = false; count(B, v, `${label} · ${fmtMl((d + 1) * per)} mL`); }, fn: arc(over, lift, 0.1) },
        { dur: 0.25, fn: (k) => P.position.lerpVectors(lift, seat, k) },
        { dur: 0.02, fn: () => U.setOut(false) });
      seq.push({ dur: 0.3, fn: (k) => { if (k >= 1) count(B, null); } });
      return seq;
    }
    const n = Math.max(1, Math.round(s.range ? o.v : s.count ? s.count(B) : s.n || 3)), T = dropTimes(n), FALL = 0.22, Td = T[n - 1] + FALL + 0.12;
    const followTip = B.d.nativeGlass ? () => P.localToWorld(V3(0, U.tipY, 0)) : null;
    const per = v.fillOf(s.dropMl ?? 0.05), drops = [];
    const dropMesh = () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), liquidMat(hex, 0.9)); d.scale.y = 1.3; d.renderOrder = 61; d.visible = false; B.g.add(d); return d; };
    let f0 = 0, landed = -1;
    return [
      { dur: 0.4, start() { U.setOut(true); U.setLoad(1, hex); }, fn: (k) => P.position.lerpVectors(seat, lift, k) },
      { dur: 0.5, fn: arc(lift, over, 0.12) },
      { dur: Td, ease: lin, start() { f0 = v.fill; landed = -1; tight(); },
        fn: (k) => {
          const t = k * Td, yb = v.surfaceY(); let L = 0, j = 0;
          for (let i = 0; i < n; i++) {
            const q = (t - T[i]) / FALL; if (q >= 1) { L++; continue; } if (q < 0) continue;
            const d = drops[j] || (drops[j] = dropMesh()); j++; d.visible = true; d.position.set(tipW.x, tipW.y - 0.03 - q * q * (tipW.y - 0.03 - yb), tipW.z);
          }
          for (; j < drops.length; j++) drops[j].visible = false;
          if (L !== landed) { landed = L; v.setFill(f0 + per * L); U.setLoad(1 - 0.75 * (L / n)); count(B, v, `${label} · ${L}/${n} giọt`, followTip); if (s.during) s.during(B, o, L / n); }
        } },
      { dur: 0.45, start() { if (followTip) count(B, null); drops.forEach((d) => { B.g.remove(d); d.geometry.dispose(); }); }, fn: arc(over, lift, 0.12) },
      { dur: 0.35, fn: (k) => P.position.lerpVectors(lift, seat, k) },
      { dur: 0.02, fn: () => { U.setOut(false); U.setLoad(0); } },
      { dur: 0.6, fn: (k) => { if (k >= 1) count(B, null); } }, // bộ đếm đứng thêm một chút cho kịp đọc
    ];
  }
  // LÀM LẠI theo T8 (bàn khai rinse.waste = id cốc thải): (1) nhấc các ống có dung dịch, đổ vào CỐC THẢI (dòng đúng màu, mực cốc thải dâng, màu hoà);
  // (2) mang ra vòi, mở nước, hứng nước máy rồi đổ đi hai lần (thấy dòng nước chảy); (3) tráng nước cất bằng bình tia, đổ đi; (4) đặt lại lên giá. Không đổ hoá chất xuống bồn rửa.
  /* 03/12 (lỗi 1a): bàn theo lớp mang TỪNG BÌNH một qua đủ chuỗi T8 (cầm một bình bằng một tay), kể cả ống đang ở giá kẹp (tháo ra rửa rồi kẹp lại);
     bình có nút ống dẫn sang xi-lanh (rinse.rigs) thì mở nút trước khi nhấc. Bàn khác (Halogen) giữ cách cũ: các ống đi cùng nhau, ống cố định không rửa. */
  function rinseT8(B, done) {
    const R = B.d.rinse;
    const mv = Object.values(B.vessel).filter((v) => inPlay(B, v.item.id) && v.item.obj.visible && (B.lop || !v.item.spec.fixed) && v.fill > 0.004 && !(v.item.spec.opts || {}).kin); /* E21: ống hàn kín không đổ, không rửa */
    if (!mv.length) { done(); return true; }
    B.rinsing = true; B.pulse = {};
    const rigs = rigsOf(B, R.rigs).filter((r) => r.open < 0.5), seq = [];
    /* BM_04 (mục 21): nếu bình sắp rửa còn mẩu kim loại kiềm rắn dư (Na chưa tan hết), dùng kẹp khô gắp trả ra đĩa trước khi đổ dung dịch vào cốc thải */
    const naDu = mv.filter((v) => v.alkali07 && v.solids.visible && v.solids.children.length), T = naDu.length && Object.values(B.items).find((it) => it.kind === 'tongs' && it.obj.visible), D = T && Object.values(B.items).find((it) => it.kind === 'dish' && it.obj.visible);
    if (T && D) {
      const TO = T.obj, TU = TO.userData, rest = T.home.clone(), dPut = D.obj.position.clone().add(V3(0, 0.1, 0)), dTop = dPut.clone().add(V3(0, 0.55, 0)), hc = (D.obj.userData.holder || { children: [] }).children;
      seq.push({ dur: 0.01, start() { setFocus(B, [T.id, D.id, ...naDu.map((v) => v.item.id)]); TU.setUp(true); } });
      naDu.forEach((v) => {
        const mo = v.mouth(), over = mo.clone().add(V3(0, 0.3, 0)), inn = v.o.position.clone().add(V3(0, v.solids.position.y + 0.04, 0)); let mau = null;
        seq.push({ dur: 0.5, start() { this.a = TO.position.clone(); }, fn(k) { TO.position.lerpVectors(this.a, over, k); TO.position.y += Math.sin(Math.PI * k) * 0.25; } },
          { dur: 0.35, fn: (k) => TO.position.lerpVectors(over, inn, k) },
          { dur: 0.15, start() { mau = v.solids.children[0] || null; if (mau) { B.g.attach(mau); mau.position.copy(TO.position); } v.solids.clear(); v.alkali07 = false; } },
          { dur: 0.35, fn: (k) => { TO.position.lerpVectors(inn, over, k); if (mau) mau.position.copy(TO.position); } },
          { dur: 0.55, fn: (k) => { TO.position.lerpVectors(over, dTop, k); TO.position.y += Math.sin(Math.PI * k) * 0.3; if (mau) mau.position.copy(TO.position); } },
          { dur: 0.25, fn: (k) => { TO.position.lerpVectors(dTop, dPut, k); if (mau) mau.position.copy(TO.position); } },
          { dur: 0.15, start() { if (mau && mau.parent) mau.parent.remove(mau); const hid = hc.find((c) => !c.visible); if (hid) hid.visible = true; else if (D.obj.userData.setContent) D.obj.userData.setContent(true); } },
          { dur: 0.25, fn: (k) => TO.position.lerpVectors(dPut, dTop, k) });
      });
      seq.push({ dur: 0.5, start() { this.a = TO.position.clone(); }, fn(k) { TO.position.lerpVectors(this.a, rest, k); TO.position.y += Math.sin(Math.PI * k) * 0.25; } }, { dur: 0.02, start() { TU.setUp(false); TO.position.copy(rest); } });
    }
    if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => r.setOpen(k)) });
    (B.lop ? mv.map((v) => [v]) : [mv]).forEach((g) => seq.push(...rinseT8Seq(B, g)));
    B.seq.play(seq, done); emit(B);
    return true;
  }
  function rinseT8Seq(B, mv) {
    const R = B.d.rinse, sink = B.items[R.sink], SU = sink.obj.userData, waste = B.items[R.waste], WU = waste.obj.userData, wash = R.wash && B.items[R.wash];
    const N = mv.length, W0 = waste.obj.position, sgn = mv[0].item.home.x < W0.x ? -1 : 1; // sgn < 0: ống ở bên trái cốc, miệng ngả sang phải
    const P = mv.map((v, i) => ({ v, f0: v.fill, hex: '#' + v.liquid.material.color.getHexString(), off: i - (N - 1) / 2, m: v.mouth(), a: 0 }));
    // Đặt ống theo MIỆNG ống: miệng ở điểm m, ống nghiêng góc a quanh trục z (gốc ống ở đáy)
    const pose = (p, m, a) => { p.m = m.clone(); p.a = a; p.v.o.rotation.z = a; p.v.o.position.set(m.x + Math.sin(a) * p.v.H, m.y - Math.cos(a) * p.v.H, m.z); };
    const go = (to, a1, hop = 0) => { let from = null; return { start() { from = P.map((p) => [p.m.clone(), p.a]); }, fn: (k) => P.forEach((p, i) => { const t = to(p), m = from[i][0].clone().lerp(t, k); m.y += Math.sin(Math.PI * k) * hop; const a = from[i][1] + ((typeof a1 === 'function' ? a1(p) : a1) - from[i][1]) * k; p.v.o.rotation.z = a; p.v.o.position.set(m.x + Math.sin(a) * p.v.H, m.y - Math.cos(a) * p.v.H, m.z); if (k >= 1) { p.m = m; p.a = a; } }) }; };
    const streams = P.map((p, i) => { if (!B.streams) B.streams = [B.stream]; if (!B.streams[i]) { const st = new THREE.Mesh(B.stream.geometry, liquidMat(PAL.water, 0.75)); st.visible = false; st.renderOrder = 3; B.g.add(st); B.streams[i] = st; } return B.streams[i]; });
    const flow = (st, top, yb, thin) => { const len = Math.max(0.05, top.y - yb); st.visible = true; st.scale.x = st.scale.z = thin; st.position.set(top.x, yb + len / 2, top.z); st.scale.y = len; };
    const wm = (p) => V3(W0.x + p.off * 0.1, W0.y + (WU.top || 0.6) + 0.05, W0.z + p.off * 0.05), wA = (p) => wm(p).add(V3(0, 0.18, 0));
    const sp = sink.obj.position.clone().add(SU.spout || V3(0, 1.6, 0)), tm = (p) => sp.clone().add(V3(p.off * 0.11, -0.16, 0.06 + p.off * 0.04));
    const hm = (p) => sink.obj.position.clone().add(V3(0.45 + p.off * 0.22, 1.25, 0.15)); // chỗ tráng nước cất: nửa phải lòng chậu, xa các lọ trên bàn
    const AT = sgn * 1.1, AH = sgn * 0.9, AD = sgn * 2.1, H0 = mv[0].H; // góc nghiêng: hứng nước vòi, cầm tráng, đổ đi (đáy ống luôn trên mặt bàn)
    const bot = (m, a) => V3(m.x + Math.sin(a) * H0, m.y - Math.cos(a) * H0, m.z), W = (q) => B.g.localToWorld(q.clone());
    const tubeIds = mv.map((v) => v.item.id);
    // Cận cảnh đi theo từng chặng (H1): cốc thải → vòi → bình tia → giá. Mỗi chặng canh theo các món của chặng và các điểm ống sẽ đi qua.
    const stage_ = (ids, pts) => ({ dur: 0.01, start() { setFocus(B, ids, pts.map(W)); } });
    const wst = B.waste || (B.waste = { mL: 0, rgb: [0.86, 0.92, 0.96] }), C = new THREE.Color();
    const seq = [
      stage_([R.waste, ...tubeIds], P.flatMap((p) => [p.m.clone().add(V3(0, 1.1, 0)), wA(p), bot(wm(p), sgn * 2.0)])),
      { dur: 0.4, ...go((p) => p.m.clone().add(V3(0, 1.1, 0)), 0) },                      // nhấc ống khỏi giá
      { dur: 0.6, ...go(wA, sgn * 0.6, 0.15) },                                           // tới trên cốc thải
      { dur: 0.3, ...go(wm, sgn * 2.0) },                                                 // nghiêng đổ
      { dur: 0.8, ease: lin, start() { // (1) dung dịch vào cốc thải: mực dâng, màu hoà theo lượng
        const vol = (p) => p.f0 / p.v.fillOf(1), add = P.reduce((a, p) => a + vol(p), 0), tot = wst.mL + add, sum = wst.rgb.map((x) => x * wst.mL);
        P.forEach((p) => { C.set(p.hex); [C.r, C.g, C.b].forEach((x, j) => { sum[j] += x * vol(p); }); });
        if (tot > 0) wst.rgb = sum.map((x) => x / tot); this.k0 = wst.mL; wst.mL = tot; WU.setColor(C.setRGB(...wst.rgb)); P.forEach((p, i) => streams[i].material.color.set(p.hex)); },
        fn(k) { const lvl = (x) => Math.min(0.8, (0.8 * x) / (R.wasteMl || 50)); WU.setLevel(lvl(this.k0 + (wst.mL - this.k0) * k)); P.forEach((p, i) => { p.v.setFill(p.f0 * (1 - k)); flow(streams[i], p.m, W0.y + 0.06 + (WU.top || 0.6) * lvl(wst.mL), 0.5); }); } },
      { dur: 0.01, start() { streams.forEach((st) => { st.visible = false; }); P.forEach((p) => p.v.clear()); } }, // ống đã cạn: hết màu, hết dòng
      { dur: 0.25, ...go(wA, sgn * 0.6) },
      stage_([R.sink], P.flatMap((p) => [tm(p), bot(tm(p), AT), bot(tm(p), AD), sp])),
      { dur: 0.35, ...go((p) => wA(p).add(V3(0, 0.75, 0)), 0) },                          // dựng ống, nhấc cao khỏi các lọ trên bàn
      { dur: 0.7, ...go((p) => tm(p).add(V3(0, 0.6, 0)), 0, 0.1) },                        // (2) mang ra trên vòi nước
      { dur: 0.35, ...go(tm, AT) },                                                       // hạ xuống dưới miệng vòi, nghiêng ống
      { dur: 0.25, start() { SU.setFlow(true); } },
    ];
    for (let r = 0; r < 2; r++) seq.push(
      { dur: 0.45, ease: lin, fn: (k) => P.forEach((p) => p.v.setFill(0.3 * k)) },       // hứng nước máy
      { dur: 0.35, ...go((p) => tm(p).add(V3(0, -0.06, 0)), AD) },                        // đổ nước đi (xuống chậu)
      { dur: 0.02, fn: () => P.forEach((p) => p.v.setFill(0)) },
      { dur: 0.3, ...go(tm, AT) });
    seq.push({ dur: 0.2, start() { SU.setFlow(false); } }, stage_([R.sink], P.flatMap((p) => [hm(p).add(V3(0, 0.5, 0)), bot(hm(p), AH), bot(hm(p), AD), hm(p).add(V3(-0.5, -1.2, 0))])), { dur: 0.5, ...go(hm, AH) });
    if (wash) { // (3) tráng nước cất: bình tia tới từng ống, tia nước cất vào lòng ống
      const Wo = wash.obj, tip = Wo.userData.tip || V3(); let from = wash.home.clone();
      P.forEach((p) => {
        let at = null, a = null;
        seq.push(
          { dur: 0.4, start() { a = from.clone(); at = V3(p.m.x - tip.x - 0.05, p.m.y + 0.3 - tip.y, p.m.z); from = at; }, fn: (k) => { Wo.position.lerpVectors(a, at, k); Wo.position.y += Math.sin(Math.PI * k) * 0.25; } },
          { dur: 0.45, ease: lin, start() { B.stream.material.color.set(PAL.water); }, fn: (k) => { p.v.setFill(0.12 * k); flow(B.stream, V3(p.m.x - 0.05, p.m.y + 0.3, p.m.z), p.m.y - 0.6, 0.35); } },
          { dur: 0.02, fn: () => { B.stream.visible = false; } });
      });
      seq.push({ dur: 0.4, start() { this.a = Wo.position.clone(); }, fn(k) { Wo.position.lerpVectors(this.a, wash.home, k); Wo.position.y += Math.sin(Math.PI * k) * 0.25; } },
        { dur: 0.35, ...go((p) => p.m.clone(), AD) }, { dur: 0.02, fn: () => P.forEach((p) => p.v.setFill(0)) }, { dur: 0.25, ...go((p) => p.m.clone(), AH) });
    }
    seq.push(stage_(tubeIds, P.map((p) => p.v.item.home.clone().add(V3(0, p.v.H + 1.1, 0)))), { dur: 0.9, ...go((p) => p.v.item.home.clone().add(V3(0, p.v.H + 1.1, 0)), 0, 0.15) }, // (4) về giá
      { dur: 0.6, ...go((p) => p.v.item.home.clone().add(V3(0, p.v.H, 0)), 0) });
    return seq;
  }
  /* GẮP BẰNG KẸP (03/12, LUAT_THAO_TAC T5): việc 'drop' khai tool = id món 'tongs' thì kẹp dựng lên, tới đĩa, gắp TỪNG mẩu, mang tới trên miệng bình,
     hạ đầu kẹp vào trong miệng rồi mới thả (mẩu trượt xuống đáy, không rơi từ trên cao), mẩu sau làm tương tự; xong kẹp nằm lại chỗ nghỉ. Mỗi mẩu khoảng 2,4 s (H6). */
  function tongsSeq(B, T, fl) {
    const TO = T.obj, TU = TO.userData, rest = T.home.clone(), seq = [], dem = {};
    fl.forEach((p, i) => {
      const hc = (p.src.obj.userData.holder || { children: [] }).children, j = (dem[p.src.id] = (dem[p.src.id] || 0) + 1) - 1;
      const grab = p.src.obj.position.clone().add(V3(0, 0.1, 0)), above = grab.clone().add(V3(0, 0.55, 0)), mo = p.v.mouth(), over = mo.clone().add(V3(0, 0.3, 0)), inn = mo.clone().add(V3(0, -0.12, 0));
      seq.push(
        { dur: i ? 0.55 : 0.7, start() { if (!i) TU.setUp(true); this.a = TO.position.clone(); }, fn(k) { TO.position.lerpVectors(this.a, above, k); TO.position.y += Math.sin(Math.PI * k) * 0.2; } },
        { dur: 0.3, fn: (k) => TO.position.lerpVectors(above, grab, k) },
        { dur: 0.2, start() { const m = hc[hc.length - 1 - j]; if (m) m.visible = false; p.obj.visible = true; p.obj.position.copy(grab); } }, // kẹp khép: một mẩu rời đĩa
        { dur: 0.75, fn: (k) => { TO.position.lerpVectors(grab, over, k); TO.position.y += Math.sin(Math.PI * k) * 0.35; p.obj.position.copy(TO.position); } },
        { dur: 0.3, fn: (k) => { TO.position.lerpVectors(over, inn, k); p.obj.position.copy(TO.position); } },
        { dur: 0.35, ease: (k) => k * k, fn: (k) => p.obj.position.lerpVectors(inn, p.b, k) }, // kẹp mở trong miệng bình: mẩu trượt xuống đáy
        { dur: 0.02, fn: () => (p.noi ? p.noi() : datDayBinh(p.v, p.obj)) },
        { dur: 0.3, fn: (k) => TO.position.lerpVectors(inn, over, k) });
    });
    seq.push({ dur: 0.6, start() { this.a = TO.position.clone(); }, fn(k) { TO.position.lerpVectors(this.a, rest, k); TO.position.y += Math.sin(Math.PI * k) * 0.3; } }, { dur: 0.02, fn: () => { TU.setUp(false); TO.position.copy(rest); } });
    return seq;
  }
  const VERBS = {
    none: () => [],
    ...ho7.verbs, /* 7b đợt 07: light, sample, flame, clean, view, lower, assemble, vent, drain */
    // ---------- ĐỘNG TÁC HỌ ĐỢT 06 (06/12, FINAL 7b.2) ----------
    /* TRÁNG BURET (G1.2): rót s.ml (mặc định 5) từ cốc s.item vào buret s.into[0], nghiêng xoay buret cho dung dịch láng thành, đưa cốc thải (s.waste hoặc cốc thải của cụm rửa)
       tới dưới vòi (bình dưới vòi tránh sang bên), mở khoá xả hết phần tráng, khoá, mọi thứ về chỗ. Buret về đúng mực trước khi tráng */
    rinse(B, s) {
      const src = B.items[s.item], bu = B.vessel[s.into[0]], BU = bu.o.userData, W = B.items[s.waste || (B.d.rinse && B.d.rinse.waste)], chu = B.items[bu.item.chu];
      const f0 = bu.fill, f1 = Math.min(1, f0 + bu.fillOf(s.ml ?? 5)), seq = pourSeq(B, src, [bu], [f0, f1]), ho = bu.item.home.clone();
      setFocus(B, [src.id, bu.item.id, ...(chu ? [chu.id] : []), ...(W ? [W.id] : [])]);
      seq.push({ dur: 1.0, ease: lin, fn: (k) => { bu.o.rotation.z = 0.1 * Math.sin(k * Math.PI * 4); bu.o.rotation.y = k * Math.PI * 2; } }, { dur: 0.02, fn: () => { bu.o.rotation.set(0, 0, 0); } });
      const xa = (k) => { bu.setFill(f1 + (f0 - f1) * k); };
      if (W) {
        const wh = W.home.clone(), wt = V3(ho.x, W.home.y, ho.z + 0.02), ch = chu ? chu.home.clone() : null, chOut = ch ? ch.clone().add(V3(0.95, 0, 0.35)) : null, WU = W.obj.userData;
        seq.push({ dur: 0.6, fn: (k) => { if (chu) chu.obj.position.lerpVectors(ch, chOut, k); W.obj.position.lerpVectors(wh, wt, k); W.obj.position.y += Math.sin(Math.PI * k) * 0.3; } },
          { dur: 0.9, ease: lin, start() { BU.setOpen(1); }, fn: (k) => { xa(k); BU.setStream(Math.max(0.05, ho.y - W.obj.position.y - (W.K.top || 0.85) * 0.5), bu.liquid.material.color, 1.2); } },
          { dur: 0.2, start() { BU.setStream(0); BU.setOpen(0); if (WU.setLevel) WU.setLevel(0.18); } },
          { dur: 0.6, fn: (k) => { W.obj.position.lerpVectors(wt, wh, k); W.obj.position.y += Math.sin(Math.PI * k) * 0.3; if (chu) chu.obj.position.lerpVectors(chOut, ch, k); } });
      } else seq.push({ dur: 0.9, ease: lin, start() { BU.setOpen(1); }, fn: xa }, { dur: 0.2, start() { BU.setOpen(0); } });
      return seq;
    },
    /* ĐỌC VẠCH (G1.2, G1.6): cận cảnh đoạn buret quanh mặt khum (khung ± 3 cm), tấm đọc trắng đen sau ống, giữ 1,6 s. mep 'day' đáy mặt khum, 'tren' mép trên (dung dịch đậm) */
    read(B, s) {
      const bu = B.vessel[s.item], BU = bu.o.userData, p = bu.o.position;
      return [{ dur: 1.6, ease: lin, start() { const y = bu.surfaceY(); setFocus(B, [], [B.g.localToWorld(V3(p.x - 0.3, y - 0.45, p.z)), B.g.localToWorld(V3(p.x + 0.3, y + 0.75, p.z))]); /* điểm cận cảnh tính theo toạ độ phòng (fitPoints), không theo toạ độ bàn: bàn không ở gốc thì máy quay lạc sang chỗ khác */ if (BU.setThe) BU.setThe(true, s.mep); } }, { dur: 0.02, start() { if (BU.setThe) BU.setThe(false); } }];
    },
    /* PIPETTE (G1.2): dựng pipette, mang chai s.item xuống bàn nếu chai trên kệ, mở nút, nhúng đầu hút, bóp quả bóp hút tới vạch, đưa tới trên miệng bình s.into[0],
       hạ đầu hút vào cổ bình, xả hết s.ml (mặc định cap của pipette), chạm đầu hút vào thành, trả pipette nằm chỗ cũ, chai về chỗ. Màu mẫu: s.color (mặc định nước trong) */
    pipet(B, s) {
      const P = B.items[s.tool], PU = P.obj.userData, src = B.items[s.item], v = B.vessel[s.into[0]], ml = s.ml ?? PU.dungTich, f0 = v.fill, f1 = Math.min(1, f0 + v.fillOf(ml));
      setFocus(B, [P.id, src.id, v.item.id]);
      const xb = src.tang === 'T3' ? xuongBan(B, src) : null, seq = xb ? [...xb.down] : [], so = src.obj, SU = so.userData, home = P.home.clone();
      const mv = (a, b, arc = 0) => (k) => { P.obj.position.lerpVectors(a, b, k); P.obj.position.y += Math.sin(Math.PI * k) * arc; };
      let A, A2; const m = v.mouth(), C = V3(m.x, m.y + 0.35, m.z), C2 = V3(m.x, m.y - 0.3, m.z);
      seq.push({ dur: 0.01, start() { const q = so.position; A = V3(q.x, q.y + (src.K.top || 1.2) + 0.45, q.z); A2 = V3(q.x, q.y + 0.2, q.z); if (SU.cap) SU.cap.visible = false; if (s.color != null) PU.liquid.material.color.set(s.color); } },
        { dur: 0.5, start() { PU.setUp(true); }, fn: (k) => mv(home, A, 0.4)(k) },
        { dur: 0.45, fn: (k) => mv(A, A2)(k) },
        { dur: 1.0, ease: lin, fn: (k) => PU.setFill(1.05 * k) }, { dur: 0.3, fn: (k) => PU.setFill(1.05 - 0.05 * k) },
        { dur: 0.45, fn: (k) => mv(A2, A)(k) },
        { dur: 0.6, start() { if (SU.cap) SU.cap.visible = true; }, fn: (k) => mv(A, C, 0.35)(k) },
        { dur: 0.35, fn: (k) => mv(C, C2)(k) },
        { dur: 1.1, ease: lin, fn: (k) => { PU.setFill(1 - k); v.setFill(f0 + (f1 - f0) * k); } },
        { dur: 0.4, fn: (k) => mv(C2, C)(k) },
        { dur: 0.6, fn: (k) => mv(C, home, 0.4)(k) }, { dur: 0.02, start() { PU.setUp(false); P.obj.position.copy(home); } });
      if (xb) seq.push(...xb.up);
      return seq;
    },
    /* CHUẨN ĐỘ (G1.2, 7b.1): mỗi bấm một nhịp mức o (o.ml mL; muc của việc): mở khoá, chảy (mức nhiều: dòng mảnh liên tục; mức giọt: từng giọt rơi), buret hạ đúng lượng chảy,
       bình s.into[0] dâng đúng lượng đó, khoá tự đóng, xoay lắc bình cho tan đều. Lượng chảy không quá phần còn trong buret; B.chay = lượng thật vừa chảy (mL) */
    titrate(B, s, o) {
      const bu = B.vessel[s.item], BU = bu.o.userData, v = B.vessel[s.into[0]], con = bu.fill * bu.cap, ml = luongChay(o.ml ?? 0.05, con), f0 = bu.fill, f1 = bu.fill - bu.fillOf(ml), g0 = v.fill, g1 = Math.min(1, g0 + v.fillOf(ml)), it = v.item, ho = it.home.clone();
      setFocus(B, [bu.item.id, it.id]); B.chay = ml;
      const giot = ml <= 0.2, n = giot ? Math.max(1, Math.round(ml / 0.05)) : 0, len = () => Math.max(0.05, bu.o.position.y - v.surfaceY()), col = () => bu.liquid.material.color;
      const seq = [{ dur: 0.25, fn: (k) => BU.setOpen(k) }];
      if (giot) for (let i = 0; i < Math.min(n, 4); i++) seq.push({ dur: 0.45, ease: (k) => k * k, fn: (k) => { BU.setDrop(len() * k, col()); bu.setFill(f0 + (f1 - f0) * ((i + k) / Math.min(n, 4))); if (k >= 1) { BU.setDrop(null); v.setFill(g0 + (g1 - g0) * ((i + 1) / Math.min(n, 4))); } } });
      else seq.push({ dur: Math.min(2.2, 0.6 + ml * 0.35), ease: lin, fn: (k) => { BU.setStream(len(), col(), 0.8); bu.setFill(f0 + (f1 - f0) * k); v.setFill(g0 + (g1 - g0) * k); } }, { dur: 0.02, start() { BU.setStream(0); } });
      seq.push({ dur: 0.2, fn: (k) => BU.setOpen(1 - k) },
        { dur: 1.0, ease: lin, fn: (k) => { const e = Math.min(1, k * 5, (1 - k) * 5), a = k * Math.PI * 6; v.o.position.set(ho.x + 0.05 * e * Math.cos(a), ho.y, ho.z + 0.05 * e * Math.sin(a)); } }, { dur: 0.02, start() { v.o.position.copy(ho); } });
      return seq;
    },
    /* NỐI DÂY (G2.2): lần lượt từng dây của s.wires (hoặc s.item): dây kéo từ đầu tu tới đầu den, kẹp vào; B.noi[id] = 1. Dây đã nối thì bấm lại là tháo (s.thao: true) */
    connect(B, s) {
      const ws = (s.wires || [s.item]).filter((id) => B.items[id]), ids = new Set(); ws.forEach((id) => { const o = B.items[id].spec.opts || {}; [dauDay(B, o.tu), dauDay(B, o.den)].forEach((x) => { if (x) ids.add(x); }); });
      setFocus(B, [...ids]);
      return ws.map((id) => { const on = !(s.thao && daNoi(B, id)); return { dur: 0.7, fn: (k) => { B.noi[id] = on ? k : 1 - k; } }; });
    },
    /* BẬT / TẮT NGUỒN (G2.2): núm nguồn lún nhẹ, đèn báo đổi; bộ máy đảo trạng thái (s.on khai thì đặt đúng giá trị). Mạch hở thì act đã chặn (chanMachHo) */
    switch(B, s, o) {
      const q = hoNt.verbs.switch(B, s, o); if (q) return q;
      const it = B.items[s.item], U = it.obj.userData, y0 = it.home.y, on = s.on != null ? !!s.on : !U.on;
      setFocus(B, [s.item]);
      return [{ dur: 0.25, fn: (k) => { it.obj.position.y = y0 - 0.02 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { if (U.setOn) U.setOn(on); } }];
    },
    /* NHẤC / ĐẶT LẠI (G2.2): cầu muối, điện cực: nhấc lên khỏi cốc, đặt sang bên (it.ngoai = true), bấm lại thì đặt vào chỗ cũ. Bình điện phân (cell): vách ngăn rút lên (hoặc hạ vào)
       theo trạng thái mới của opts.mang mà giáo án đổi trong apply */
    lift(B, s, o) {
      const q = hoNt.verbs.lift(B, s, o); if (q) return q;
      const it = B.items[s.item], o0 = it.obj; setFocus(B, [s.item, ...(it.cam ? [it.cam] : [])]);
      if (it.kind === 'cell') {
        const U = o0.userData, M = U.mang, yb = U.y0 + M.geometry.parameters.height / 2, len = M.geometry.parameters.height + 0.3, dang = !!U.mangOn;
        return [{ dur: 0.9, start() { U.lifting = true; M.visible = true; }, fn: (k) => { M.position.y = dang ? yb + len * k : yb + len * (1 - k); } }, { dur: 0.02, start() { M.position.y = yb; U.lifting = false; } }];
      }
      const ra = !it.ngoai, from = o0.position.clone(), lenY = it.kind === 'saltbridge' ? (o0.userData.sau || 0.75) + 0.2 : (o0.userData.H || 1) * 0.8, cao = from.clone().add(V3(0, lenY, 0));
      const away = ra ? (it.cam ? V3(from.x + 0.55, 0, from.z + 0.5) : V3(from.x + 0.2, from.y, from.z + 0.9)) : it.cam && it.homeCam ? it.homeCam.clone() /* điện cực của bình: đặt lại đúng chỗ trong bình (toạ độ của bình), không phải chỗ khai ở giáo án */ : it.home.clone(), awayHi = away.clone().add(V3(0, lenY, 0));
      const dc = it.kind === 'electrode' && it.cam ? o0.userData : null; /* điện cực của bình: nhấc ra thì nằm xuống bàn (như 2D, pos.rot −π/2), đặt lại thì dựng lên rồi hạ vào bình */
      if (!ra) { const startHi = from.clone().add(V3(0, lenY, 0)); return [{ dur: 0.5, start() { if (dc) dc.setNam(false); }, fn: (k) => o0.position.lerpVectors(from, startHi, k) }, { dur: 0.6, fn: (k) => o0.position.lerpVectors(startHi, awayHi, k) }, { dur: 0.5, fn: (k) => o0.position.lerpVectors(awayHi, away, k) }, { dur: 0.02, start() { it.ngoai = false; } }]; }
      return [{ dur: 0.5, fn: (k) => o0.position.lerpVectors(from, cao, k) }, { dur: 0.6, fn: (k) => o0.position.lerpVectors(cao, awayHi, k) }, { dur: 0.5, start() { if (dc) dc.setNam(true); }, fn: (k) => o0.position.lerpVectors(awayHi, away, k) }, { dur: 0.02, start() { it.ngoai = true; } }];
    },
    // Bấm công tắc của món (quạt tủ hút, khoá phễu): món lún xuống một chút rồi trở lại; giáo án đổi trạng thái trong apply
    press(B, s, o) { const q = hoNt.verbs.press(B, s, o); if (q) return q; const ob = B.items[s.item].obj, y0 = B.items[s.item].home.y; return [{ dur: 0.18, fn: (k) => { ob.position.y = y0 - 0.03 * Math.sin(Math.PI * k); } }]; },
    // Nhấc món ra chỗ away ([x, z] của bàn) hoặc đặt lại chỗ cũ
    move(B, s, o) {
      const q = hoNt.verbs.move(B, s, o); if (q) return q;
      const it = B.items[s.item], ob = it.obj, a = it.spec.away || [it.home.x + 1.2, it.home.z + 0.6], out = ob.position.distanceTo(it.home) < 0.05;
      const from = ob.position.clone(), to = out ? V3(a[0], it.home.y, a[1]) : it.home.clone();
      return [{ dur: 0.6, fn: (k) => { ob.position.lerpVectors(from, to, k); ob.position.y += Math.sin(Math.PI * k) * 0.45; } }];
    },
    // Nhỏ giọt. Lọ có ống hút (opts.pip): theo luật thao tác T1, T2 (pipSeq ở trên). Lọ nhỏ giọt cũ: cả lọ bay tới trên miệng ống, ba giọt rơi, lọ về chỗ (bài cũ giữ nguyên).
    drip(B, s, o) {
      const itemId = (o && o.item) || s.item, src0 = B.items[itemId];
      if (src0.obj.userData.pip) {
        /* 03/12: into nhiều ống (ống đối chứng và ống thí nghiệm cùng nhận một thuốc thử, T11) thì nhỏ lần lượt từng ống, mỗi ống một vòng T1 (rút ống hút, nhỏ, trả về lọ);
           lọ đang đứng trên kệ (bàn theo lớp) thì mang xuống mặt bàn trước (T1: lọ đứng yên trên bàn). Một ống, lọ trên bàn: như cũ. */
        if (s.into.length < 2 && src0.tang !== 'T3') return pipSeq(B, s, o);
        const xb = src0.tang === 'T3' ? xuongBan(B, src0) : null, seq = xb ? [...xb.down] : [];
        s.into.forEach((t) => seq.push(muon(seq, () => pipSeq(B, { ...s, item: itemId, into: [t] }, o))));
        if (xb) seq.push(...xb.up);
        seq.push({ dur: 0.02, start() { setFocus(B, s.into.filter((id) => inPlay(B, id))); } }); /* BM_06 (M13c): nhỏ nhiều ống xong mở khung cận cảnh ôm đủ nhóm ống nhận thuốc thử */
        return seq;
      }
      const src = B.items[itemId], ob = src.obj, v = B.vessel[s.into[0]], m = v.mouth(), home = src.home.clone(), over = V3(m.x, m.y + 0.42, m.z);
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), liquidMat(PAL.water, 0.85)); drop.visible = false; drop.renderOrder = 6; B.g.add(drop);
      return [
        { dur: 0.55, fn: (k) => { ob.position.lerpVectors(home, over, k); ob.position.y += Math.sin(Math.PI * k) * 0.3; } },
        { dur: 0.9, ease: lin, start() { drop.visible = true; }, fn: (k) => { const q = (k * 3) % 1; drop.position.set(m.x, over.y - 0.02 - q * (over.y - v.surfaceY()), m.z); } },
        { dur: 0.5, start() { B.g.remove(drop); }, fn: (k) => { ob.position.lerpVectors(over, home, k); ob.position.y += Math.sin(Math.PI * k) * 0.3; } },
      ];
    },
    /* 03/12: mọi động tác dưới đây gọi setFocus (cận cảnh H1, H2) với cụm món của động tác; bàn không khai closeup thì setFocus không làm gì (Halogen, sa bàn như cũ) */
    pour: (B, s, o) => { const src = B.items[(o && o.item) || s.item], vs = vesselsOf(B, s.into); setFocus(B, [src.id, ...vs.map((v) => v.item.id)]); return pourSeq(B, src, vs, typeof s.fill === 'function' ? s.fill(B) : s.fill || [0, 1], { thin: s.thin, front: s.front, drain: s.drain }); },
    // Đong: rót từ lọ vào ống đong tới đủ lượng cho các bình (mỗi bình o.v mL). Chọn lại mức thấp hơn thì đổ bớt.
    measure(B, s, o) {
      setFocus(B, [s.item, s.tool]);
      const cyl = B.items[s.tool], C = cyl.obj.userData, from = C.mL || 0, to = o.v * (B.solo ? 1 : s.n || 2);
      if (to <= from) return [{ dur: 0.3, ease: lin, fn: (k) => C.setVolume(from + (to - from) * k) }];
      const target = { R: 0.15, mouth: () => cyl.obj.position.clone().add(V3(0, C.top, 0)), setFill: (k) => C.setVolume(from + (to - from) * k), surfaceY: () => cyl.obj.position.y + 0.22 + (C.h - 0.5) * Math.min(1, (C.mL || 0) / 100) };
      return pourSeq(B, B.items[s.item], [target], [0, 1]);
    },
    // Cân: từng đĩa lên cân, màn hình hiện số gam, rồi về chỗ. Lượng trên đĩa đổi theo mức đã chọn.
    weigh(B, s, o) {
      if (B.items[s.item] && B.items[s.item].kind === 'electrode') return canDienCuc(B, s, o); /* 7b.1 */
      const sc = B.items[s.item], SU = sc.obj.userData, pan = sc.obj.position.clone().add(SU.panTop), ref = (B.d.ref || {})[s.var] || o.v, seq = [];
      setFocus(B, [s.item, ...s.dishes]);
      const hop = (obj, p, q) => (k) => { obj.position.lerpVectors(p, q, k); obj.position.y += Math.sin(Math.PI * k) * 0.3; };
      s.dishes.filter((id) => inPlay(B, B.items[id].spec.of)).forEach((id) => {
        const d = B.items[id], here = d.obj.position.clone();
        seq.push({ dur: 0.45, fn: hop(d.obj, here, pan) },
          { dur: 0.35, start() { SU.setValue(o.v); d.obj.userData.holder.scale.setScalar(Math.min(1.45, Math.cbrt(o.v / ref))); } },
          { dur: 0.45, fn: hop(d.obj, pan, here) });
      });
      return seq;
    },
    // Thả: các mẩu chất rắn bay theo đường cong vào miệng từng bình cùng một lúc, rơi xuống đáy; có bộ đo khí thì đậy nút lại.
    drop(B, s) {
      const fl = (typeof s.pieces === 'function' ? s.pieces(B) : s.pieces).filter(([, into]) => inPlay(B, into)).map(([from, into, form]) => {
        const src = B.items[from], v = B.vessel[into], obj = dropSolid(s.solid || {}, form, B), m = v.mouth(); obj.visible = false; B.g.add(obj); dungTrongBinh(v, obj);
        const noi = ho7.noiTren(s.solid, v); v.alkali07 = !noi && ho7.laKimLoaiKiem(s.solid); /* 7b đợt 07 G5 + BM_04 (mục 21): kim loại nhẹ hơn chất lỏng (Na trên nước) thì nổi, nặng hơn chất lỏng (Na trong alcohol) thì chìm */
        return { src, v, obj, a: src.obj.position.clone().add(V3(0, 0.1, 0)), m: m.clone().add(V3(0, 0.25, 0)), b: V3(m.x, noi ? v.surfaceY() : v.o.position.y + v.solids.position.y, m.z), noi: noi ? () => ho7.thaNoi(v, obj, s.solid) : null };
      });
      const rigs = rigsOf(B, s.rigs), T = s.tool && B.items[s.tool] && B.items[s.tool].kind === 'tongs' ? B.items[s.tool] : null;
      setFocus(B, [...new Set(fl.flatMap((p) => [p.src.item ? p.src.item.id : p.src.id, p.v.item.id])), ...(s.rigs || []), ...(T ? [T.id] : [])]);
      /* NHỊP H6 (03/12): thả 1,2 + 0,6 s, đậy nút 1,2 s (trước 0,9 + 0,4 + 0,5 s: dưới 1,5 s, lỗi 3a) */
      const seq = T ? tongsSeq(B, T, fl) : [
        { dur: 1.2, start() { fl.forEach((p) => { p.obj.visible = true; p.src.obj.userData.setContent(false); }); }, fn: (k) => fl.forEach((p) => { p.obj.position.lerpVectors(p.a, p.m, k); p.obj.position.y += Math.sin(Math.PI * k) * 0.5; }) },
        { dur: 0.6, ease: (k) => k * k, fn: (k) => fl.forEach((p) => p.obj.position.lerpVectors(p.m, p.b, k)) },
        { dur: 0.02, fn: () => fl.forEach((p) => (p.noi ? p.noi() : datDayBinh(p.v, p.obj))) },
      ];
      if (rigs.length) seq.push({ dur: 1.2, fn: (k) => rigs.forEach((r) => r.setOpen(1 - k)) });
      if (fl.some((p) => p.noi)) seq.push({ dur: 0.02, start() { setFocus(B, [...new Set(fl.filter((p) => p.noi).map((p) => p.v.item.id))]); } }); /* BM_01: mẩu kim loại nổi (Na ~1 cm) thu cận cảnh vào chậu nước để thấy rõ chạy sủi bọt */
      return seq;
    },
    // Chọn bằng cách kéo món tới chỗ bình thí nghiệm; món được chọn trước đó trở về chỗ cũ.
    slide(B, s, o) {
      const it = B.items[o.item], pv = B.st[s.id] ? B.items[optsOf(s).find((x) => x.v === B.level[s.var]).item] : null, prev = pv !== it ? pv : null;
      const slot = V3(s.slot[0], 0, s.slot[1]), a = it.obj.position.clone(), pa = prev && prev.obj.position.clone();
      const hop = (obj, p, q, k) => { obj.position.lerpVectors(p, q, k); obj.position.y = Math.sin(Math.PI * k) * 0.25; };
      return [{ dur: 0.55, fn: (k) => { hop(it.obj, a, slot, k); if (prev) hop(prev.obj, pa, prev.home, k); } }];
    },
    // Xúc: thìa tới lọ chất rắn, xúc một thìa rồi về chỗ (v = true), hoặc trả bột lại lọ (v = false).
    scoop(B, s, o) {
      if (!!o.v === B.loaded) return [];
      setFocus(B, [s.item, s.tool]);
      const jar0 = B.items[s.item];
      if (jar0.tang === 'T3' && !s._xuong) { /* lọ bột trên kệ (bàn theo lớp): mang xuống bàn, mở nút, xúc, đậy, trả lên kệ (lỗi 4a: thìa xuyên thanh kệ) */
        const xb = xuongBan(B, jar0), seq = [...xb.down];
        seq.push(muon(seq, () => VERBS.scoop(B, { ...s, _xuong: true }, o)), ...xb.up);
        return seq;
      }
      const tool = B.items[s.tool], T = tool.obj, jar = B.items[s.item], U = jar.obj.userData, top = jar.obj.position.clone().add(V3(0, jar.K.top + 0.3, 0)), dip = top.clone().add(V3(0, -0.5, 0));
      const arc = (p, q) => (k) => { T.position.lerpVectors(p, q, k); T.position.y += Math.sin(Math.PI * k) * 0.25; };
      // Thìa cắm trong cốc (tool.up): nhấc thẳng lên khỏi cốc rồi mới đi, lúc về thì hạ thẳng xuống cốc
      const park = tool.up || tool.home, lift = tool.up ? [{ dur: 0.25, fn: (k) => T.position.lerpVectors(tool.home, tool.up, k) }] : [], lower = tool.up ? [{ dur: 0.25, fn: (k) => T.position.lerpVectors(tool.up, tool.home, k) }] : [];
      return [
        ...lift,
        { dur: 0.6, start() { U.cap.visible = false; }, fn: arc(park, top) },
        { dur: 0.3, fn: (k) => T.position.lerpVectors(top, dip, k) },
        { dur: 0.3, start() { T.userData.holder.clear(); const ph = s.powderHex || (/^#/.test(s.powder || '') ? s.powder : null); if (o.v) { const p = makeChemSolid(ph ? 'CaO' : s.powder || 'MnO2'); if (ph) p.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.color.set(ph); } }); p.scale.set(0.55, 0.9, 0.3); T.userData.holder.add(p); } B.loaded = !!o.v; B.loadedHex = o.v && ph ? ph : null; } /* powderHex (05/12): bột theo màu chất, như 2D */, fn: (k) => T.position.lerpVectors(dip, top, k) },
        { dur: 0.6, fn: arc(top, park) },
        ...lower,
        { dur: 0.02, fn: () => { U.cap.visible = true; } },
      ];
    },
    // Đổ thìa bột (nếu đã xúc) vào một bình rồi đậy nút cả các bình.
    tip(B, s) {
      const rigs = rigsOf(B, s.rigs), seq = [];
      setFocus(B, [s.tool, s.into, ...(s.rigs || [])]);
      const D = B.items[s.tool];
      if (D && D.kind === 'dish' && B.vessel[s.into]) { /* E28 (05/12, đợt 05 CHEM10-03; T5, CD5): tool là ĐĨA CÂN thì nhấc đĩa tới cạnh miệng bình, nghiêng đổ hết tinh thể (dust màu opts.color), đặt lại. Không cần xúc */
        const v = B.vessel[s.into], DO = D.obj, home = D.home.clone(), m = v.mouth().add(V3(-0.28, 0.22, 0)), hex = s.powderHex ?? (D.spec.opts || {}).color ?? null;
        seq.push({ dur: 0.7, fn: (k) => { DO.position.lerpVectors(home, m, k); DO.position.y += Math.sin(Math.PI * k) * 0.4; } }, { dur: 0.35, fn: (k) => { DO.rotation.z = -1.1 * k; } },
          { dur: 0.4, start() { DO.userData.setContent(false); v.dust(1, hex); } }, { dur: 0.3, fn: (k) => { DO.rotation.z = -1.1 * (1 - k); } },
          { dur: 0.6, fn: (k) => { DO.position.lerpVectors(m, home, k); DO.position.y += Math.sin(Math.PI * k) * 0.4; } });
        if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => r.setOpen(1 - k)) });
        return seq;
      }
      if (B.loaded) {
        const tool = B.items[s.tool], T = tool.obj, v = B.vessel[s.into], m = v.mouth().add(V3(0, 0.22, 0)), bottom = v.o.position.y + 0.1;
        const grain = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), solidMat(B.loadedHex ?? 0x1c1c1e, 1)), dustHex = B.loadedHex ?? null; grain.visible = false; B.g.add(grain);
        const arc = (p, q) => (k) => { T.position.lerpVectors(p, q, k); T.position.y += Math.sin(Math.PI * k) * 0.4; };
        const park = tool.up || tool.home;
        if (tool.up) seq.push({ dur: 0.25, fn: (k) => T.position.lerpVectors(tool.home, tool.up, k) });
        seq.push(
          { dur: 0.7, fn: arc(park, m) },
          { dur: 0.3, fn: (k) => { T.rotation.x = 1.2 * k; } },
          { dur: 0.4, ease: (k) => k * k, start() { T.userData.holder.clear(); B.loaded = false; grain.visible = true; }, fn: (k) => grain.position.set(m.x, m.y + (bottom - m.y) * k, m.z) },
          { dur: 0.3, start() { B.g.remove(grain); v.dust(1, dustHex); }, fn: (k) => { T.rotation.x = 1.2 * (1 - k); } },
          { dur: 0.6, fn: arc(m, park) });
        if (tool.up) seq.push({ dur: 0.25, fn: (k) => T.position.lerpVectors(tool.up, tool.home, k) });
      }
      if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => r.setOpen(1 - k)) });
      return seq.length ? seq : [{ dur: 0.05 }];
    },
    // Châm đèn cồn và đun tới mức đã chọn (nhiệt kế chạy theo); chọn mức đối chứng thì tắt đèn.
    heat(B, s, o) {
      const lamp = B.items[s.item].obj.userData, th = s.thermo && B.items[s.thermo].obj.userData, ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = o.v, hot = to > ref;
      setFocus(B, [s.item, s.thermo && B.items[s.thermo].spec.in, ...Object.values(B.items).filter((it) => it.kind === 'clamp' && it.obj.visible).map((it) => it.id)].filter(Boolean));
      return [
        { dur: 0.3, start() { if (hot && !lamp.lit) { lamp.capOff(0.62); lamp.setLit(true); } } },
        { dur: 0.8, ease: lin, fn: (k) => { const t = from + (to - from) * k; if (th) th.setTemp(t); if (s.show) s.show(B, t); } },
        { dur: 0.02, fn: () => { if (!hot) lamp.capOn(); } },
      ];
    },
    // NGÂM (04/12 tối, chủ: "ngâm nước nóng sao k có thể hiện ra"; LOGIC_FINAL 5.21): nhấc từng ống khỏi giá, đặt đứng vào cốc nước (s.item); ống ở trong cốc suốt lúc phản ứng chạy,
    // phản ứng xong (run.done) bộ máy tự nhấc ống về giá (dipVe). Giáo án: { verb: 'dip', item: 'bath', vessels: ['o1', …] hoặc (B) => [...] }; việc có role 'start'.
    dip(B, s) {
      if (B.items[s.item] && B.items[s.item].kind === 'electrode') return camDienCuc(B, s); /* 7b: cắm điện cực vào bình, quả */
      const bath = B.items[s.item], vs = (typeof s.vessels === 'function' ? s.vessels(B) : s.vessels || []).map((k) => B.vessel[k]).filter(Boolean), n = vs.length; if (!bath || !n) return [];
      setFocus(B, [bath.id, ...vs.map((v) => v.item.id)]);
      const bx = new THREE.Box3().setFromObject(bath.obj), rong = bx.isEmpty() ? 0.6 : bx.max.x - bx.min.x, cao = bx.isEmpty() ? 0.9 : bx.max.y - bx.min.y, buoc = Math.min((rong * 0.62) / n, 0.2);
      B.dipped = vs.map((v) => v.item.id);
      return vs.map((v, i) => { const p = v.o.position.clone(), q = V3(bath.obj.position.x + (i - (n - 1) / 2) * buoc, bath.obj.position.y + 0.05, bath.obj.position.z); return { dur: 0.7, fn: (k) => { v.o.position.lerpVectors(p, q, k); v.o.position.y += Math.sin(Math.PI * k) * (cao + 0.25); } }; }); /* ống nhấc cao hơn miệng cốc rồi mới hạ vào */
    },
    // LẮC ỐNG (05/12, LUAT_THAO_TAC T12, LF 5.23), như 2D: nhấc các ống lên khỏi giá, lắc qua lại bằng cổ tay (nghiêng ± quanh trục z và đưa ngang) trong dur giây (mặc định 1,5),
    // đặt lại giá; ống hai lớp (layer) trộn đục lúc lắc rồi tách lại trong 1 s. during(B, o, k) gọi suốt lúc lắc, k từ 0 tới 1.
    shake(B, s, o) {
      if (!s.vessels && s.item && B.items[s.item] && B.items[s.item].kind === 'sepfunnel') return ho7.lacPheu(B, s, o); /* 7b đợt 07 G4.5: lắc phễu chiết */
      const vs = (typeof s.vessels === 'function' ? s.vessels(B) : s.vessels || []).filter((k) => inPlay(B, k)).map((k) => B.vessel[k]).filter(Boolean), n = vs.length; if (!n) return [{ dur: 0.05 }];
      setFocus(B, vs.map((v) => v.item.id));
      const dur = s.dur || 1.5, from = vs.map((v) => v.o.position.clone()), up = vs.map((v) => v.item.home.clone().add(V3(0, v.H * 0.6, 0)));
      return [
        { dur: 0.5, fn: (k) => vs.forEach((v, i) => v.o.position.lerpVectors(from[i], up[i], k)) },
        { dur, ease: lin, fn: (k) => { const w = Math.sin(k * Math.PI * 2 * Math.max(3, Math.round(dur * 2.5))), e = Math.min(1, k * 6, (1 - k) * 6); vs.forEach((v, i) => { v.o.rotation.z = 0.3 * w * e; v.o.position.set(up[i].x + 0.045 * w * e, up[i].y, up[i].z); if (v.topK) v.mix(Math.min(1, k * 4)); }); if (s.during) s.during(B, o, k); } },
        { dur: 0.5, start() { vs.forEach((v) => { v.o.rotation.z = 0; }); }, fn: (k) => vs.forEach((v, i) => v.o.position.lerpVectors(up[i], v.item.home, k)) },
        { dur: 1.0, ease: lin, fn: (k) => vs.forEach((v) => { if (v.topK) v.mix(1 - k); }) },
      ];
    },
    // Làm ấm: đưa bình lên bếp điện tới mức đã chọn rồi đặt lại chỗ cũ.
    warm(B, s, o) {
      { const tc = ho7.laiTaiCho(B, s, o); if (tc) return tc; } /* 7b đợt 07: bình trên bếp trong bộ thì đun tại chỗ, không nhấc */
      const v = B.vessel[s.vessel], plate = B.items[s.item], P = plate.obj, PU = P.userData, home = v.item.home, ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = o.v;
      if (to <= from) return [{ dur: 0.05, fn: () => { if (s.show) s.show(B, to); } }];
      setFocus(B, [s.vessel, s.item]);
      const on = P.position.clone().add(V3(0, PU.top * P.scale.y, PU.plateZ * P.scale.z)), arc = (p, q) => (k) => { v.o.position.lerpVectors(p, q, k); v.o.position.y += Math.sin(Math.PI * k) * 0.6; };
      return [
        { dur: 0.8, fn: arc(home, on) },
        { dur: 1.0, ease: lin, start() { PU.setTemp(to); }, fn: (k) => { if (s.show) s.show(B, from + (to - from) * k); } },
        { dur: 0.8, start() { PU.setTemp(25); }, fn: arc(on, home) },
      ];
    },
    /* KHUẤY BẰNG ĐŨA (E25, 05/12, đợt 05; LUAT_THAO_TAC T13): đũa dựng lên, tới trên miệng từng bình, hạ vào lòng bình, khuấy vòng tròn dur giây (H6: 1,5–4, mặc định 2),
       nhấc ra, sang bình kế. Có item = bếp điện (kind hotplate) và temp: đặt bình s.vessel lên bếp, bật bếp tới temp rồi khuấy (đun khuấy bát sứ).
       role 'start': đũa Ở LẠI khuấy bình cuối suốt lượt chạy; lượt chạy xong (done hay end) bộ máy tự nhấc đũa về chỗ, tắt bếp, hạ bình về chỗ (stirVe).
       Giáo án: { verb: 'stir', tool: 'rod', into: ['c1', …] hoặc vessel: 'bowl', item: 'plate', temp: 85, dur: 2 } */
    stir(B, s) {
      const R = B.items[s.tool], keys = s.vessel ? [s.vessel] : typeof s.into === 'function' ? s.into(B) : s.into || [], vs = keys.filter((k) => B.vessel[k] && inPlay(B, k)).map((k) => B.vessel[k]);
      if (!R || !vs.length) return [{ dur: 0.05 }];
      const RO = R.obj, RU = RO.userData, plate = s.item && B.items[s.item] && B.items[s.item].kind === 'hotplate' ? B.items[s.item] : null, keep = s.role === 'start', dur = Math.max(1.5, Math.min(4, s.dur ?? 2)), seq = [];
      setFocus(B, [s.tool, ...vs.map((v) => v.item.id), ...(plate ? [plate.id] : [])]);
      const go = (q, up = 0) => function (k) { if (k === 0 || !this.a) this.a = RO.position.clone(); const b = typeof q === 'function' ? q() : q; RO.position.lerpVectors(this.a, b, k); RO.position.y += Math.sin(Math.PI * k) * up; };
      let on = null;
      if (plate) { const v = vs[0], P = plate.obj, PU = P.userData, home = v.item.home.clone(); on = P.position.clone().add(V3(0, PU.top * P.scale.y, PU.plateZ * P.scale.z)); seq.push({ dur: 0.8, fn: (k) => { v.o.position.lerpVectors(home, on, k); v.o.position.y += Math.sin(Math.PI * k) * 0.6; } }, { dur: 0.3, start() { if (s.temp != null) PU.setTemp(s.temp); } }); }
      vs.forEach((v, i) => {
        const U = v.o.userData, y0 = U.y0 ?? 0.12, top = () => V3(v.o.position.x, v.o.position.y + v.H + 0.3, v.o.position.z), inn = () => V3(v.o.position.x, v.o.position.y + y0 + 0.03, v.o.position.z), rr = () => Math.max(0.02, (U.rAt ? U.rAt(y0 + 0.1) : v.R) * 0.42);
        seq.push({ dur: i ? 0.5 : 0.7, start() { this.a = null; RU.setUp(true); }, fn: go(top, 0.4) }, { dur: 0.35, start() { this.a = null; }, fn: go(inn) },
          { dur, ease: lin, fn: (k) => { const c = inn(), a = k * Math.PI * 2 * Math.max(3, Math.round(dur * 1.5)), r = rr() * Math.min(1, k * 8, (1 - k) * 8 + (keep && i === vs.length - 1 ? 1 : 0)); RO.position.set(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); RO.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1); } });
        if (!(keep && i === vs.length - 1)) seq.push({ dur: 0.35, start() { this.a = null; RO.rotation.set(0, 0, 0); }, fn: go(top) });
      });
      if (keep) seq.push({ dur: 0.02, fn: () => { const v = vs[vs.length - 1]; B.stirring = { R, v, plate, on, t: 0 }; } });
      else {
        seq.push({ dur: 0.6, start() { this.a = null; }, fn: go(R.home.clone(), 0.4) }, { dur: 0.02, fn: () => { RU.setUp(false); RO.position.copy(R.home); RO.rotation.set(0, R.spec.ry || 0, 0); } });
        if (plate) { const v = vs[0]; seq.push({ dur: 0.3, start() { plate.obj.userData.setTemp(25); } }, { dur: 0.8, fn: (k) => { v.o.position.lerpVectors(on, v.item.home, k); v.o.position.y += Math.sin(Math.PI * k) * 0.6; } }, { dur: 0.02, start() { if (B.focus) setFocus(B, [v.item.id]); } }); }
      }
      return seq;
    },
  };
  /* Đũa đang khuấy suốt lượt chạy (stir role 'start'): quay vòng trong bình; stirVe: lượt chạy xong thì nhấc đũa về chỗ, tắt bếp, hạ bình về chỗ (ngay = true: đặt thẳng) */
  function stirTick(B, dt) {
    const S = B.stirring; if (!S || !B.run || B.run.done) return;
    const v = S.v, U = v.o.userData, y0 = U.y0 ?? 0.12, r = Math.max(0.02, (U.rAt ? U.rAt(y0 + 0.1) : v.R) * 0.42); S.t += dt;
    const a = S.t * Math.PI * 2 * 1.5; S.R.obj.position.set(v.o.position.x + Math.cos(a) * r, v.o.position.y + y0 + 0.03, v.o.position.z + Math.sin(a) * r); S.R.obj.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1);
  }
  function stirVe(B, ngay) {
    const S = B.stirring; B.stirring = null; if (!S) return;
    const R = S.R, RO = R.obj, v = S.v, done = () => { R.obj.userData.setUp(false); RO.position.copy(R.home); RO.rotation.set(0, R.spec.ry || 0, 0); if (S.plate) { S.plate.obj.userData.setTemp(25); v.o.position.copy(v.item.home); } };
    if (ngay || B.seq.busy()) return done();
    const p0 = RO.position.clone(), up = V3(p0.x, v.o.position.y + v.H + 0.3, p0.z), vp = v.o.position.clone();
    const seq = [{ dur: 0.35, start() { RO.rotation.set(0, 0, 0); }, fn: (k) => RO.position.lerpVectors(p0, up, k) }, { dur: 0.6, fn: (k) => { RO.position.lerpVectors(up, R.home, k); RO.position.y += Math.sin(Math.PI * k) * 0.4; } }, { dur: 0.02, fn: () => { RO.userData.setUp(false); RO.rotation.set(0, R.spec.ry || 0, 0); } }];
    if (S.plate) seq.push({ dur: 0.3, start() { S.plate.obj.userData.setTemp(25); } }, { dur: 0.8, fn: (k) => { v.o.position.lerpVectors(vp, v.item.home, k); v.o.position.y += Math.sin(Math.PI * k) * 0.6; } });
    B.seq.play(seq, () => { done(); if (S.plate && B.focus) setFocus(B, [v.item.id]); emit(B); }); /* BM_04 (mục 10): sau khi hạ bình về chỗ, closeupHold giữ cận cảnh theo bình như 2D */
  }
  // Làm lại: mở nút (nếu có), mang bình ra chậu, đổ bỏ dưới vòi nước, đặt lại; bàn về trạng thái đầu.
  function rinse(B, instant) {
    if (B.seq.busy()) return false;
    if (!B.run && !Object.keys(B.st).length) { if (!instant) say('Dụng cụ đang sạch, chưa cần rửa.'); return false; }
    const done = () => { reset(B); emit(B); };
    if (cb.rinse) cb.rinse(B.id);
    if (instant || !B.d.rinse) { done(); return true; }
    if (B.d.rinse.waste && B.items[B.d.rinse.waste]) return rinseT8(B, done); // làm lại đúng luật T8 (cốc thải → vòi → bình tia → giá)
    B.rinsing = true;
    const sink = B.items[B.d.rinse.sink], S = sink.obj.position, rigs = rigsOf(B, B.d.rinse.rigs).filter((r) => r.open < 0.5), all = Object.values(B.vessel).filter((v) => inPlay(B, v.item.id) && !(v.item.spec.opts || {}).kin).map((v) => ({ v, f0: v.fill }));
    const mv = all.filter((p) => !p.v.item.spec.fixed).map((p, n, arr) => ({ ...p, home: p.v.item.home, up: p.v.item.home.clone().add(p.v.item.kind === 'tube' ? V3(0, 1.0, 0) : V3(0, 0.5, 0.9)), over: V3(S.x - 1.1 + (n - (arr.length - 1) / 2) * 0.5, 0.78, S.z + 0.15) })); // thân bình nằm bên trái chậu, nghiêng miệng vào lòng chậu
    const seq = [], st = B.stream, tilt = (a, b2) => (k) => mv.forEach((p) => { p.v.o.rotation.z = -1.75 * (a + (b2 - a) * k); });
    if (rigs.length) seq.push({ dur: 0.4, fn: (k) => rigs.forEach((r) => r.setOpen(k)) });
    seq.push(
      { dur: 0.4, fn: (k) => mv.forEach((p) => p.v.o.position.lerpVectors(p.home, p.up, k)) },
      { dur: 0.7, fn: (k) => mv.forEach((p) => { p.v.o.position.lerpVectors(p.up, p.over, k); p.v.o.position.y += Math.sin(Math.PI * k) * 0.3; }) },
      { dur: 0.4, start() { sink.obj.userData.setFlow(true); }, fn: tilt(0, 1) },
      { dur: 0.5, ease: lin, fn: (k) => all.forEach((p) => p.v.setFill(p.f0 * (1 - k))) },
      { dur: 0.35, start() { all.forEach((p) => p.v.clear()); sink.obj.userData.setFlow(false); }, fn: tilt(1, 0) });
    // Tráng nước cất: bình tia tới từng bình, tia một ít nước cất, rồi đổ bỏ lần nữa
    const wash = B.d.rinse.wash && B.items[B.d.rinse.wash];
    if (wash && mv.length) {
      const W = wash.obj, tip = W.userData.tip;
      let from = wash.home;
      mv.forEach((p) => {
        const m = V3(p.over.x, p.over.y + p.v.H, p.over.z), at = V3(m.x - tip.x, m.y + 0.28 - tip.y, m.z), a = from;
        seq.push(
          { dur: 0.4, fn: (k) => { W.position.lerpVectors(a, at, k); W.position.y += Math.sin(Math.PI * k) * 0.25; } },
          { dur: 0.4, ease: lin, start() { st.visible = true; st.scale.x = st.scale.z = 0.4; }, fn: (k) => { p.v.setFill(0.14 * k); const yb = p.over.y + 0.1, len = Math.max(0.05, m.y + 0.28 - yb); st.position.set(m.x, yb + len / 2, m.z); st.scale.y = len; } },
          { dur: 0.02, fn: () => { st.visible = false; } });
        from = at;
      });
      const last = from;
      seq.push({ dur: 0.4, fn: (k) => { W.position.lerpVectors(last, wash.home, k); W.position.y += Math.sin(Math.PI * k) * 0.25; } },
        { dur: 0.35, fn: tilt(0, 1) }, { dur: 0.35, ease: lin, fn: (k) => mv.forEach((p) => p.v.setFill(0.14 * (1 - k))) }, { dur: 0.3, fn: tilt(1, 0) });
    }
    seq.push(
      { dur: 0.7, fn: (k) => mv.forEach((p) => { p.v.o.position.lerpVectors(p.over, p.up, k); p.v.o.position.y += Math.sin(Math.PI * k) * 0.3; }) },
      { dur: 0.4, fn: (k) => mv.forEach((p) => p.v.o.position.lerpVectors(p.up, p.home, k)) });
    B.seq.play(seq, done); emit(B);
    return true;
  }

  // ---------- Vòng sáng: món đang đến lượt ----------
  function syncRings(B) {
    const on = new Set();
    if (hands && active === B.id && !B.seq.busy() && B.d.steps && B.d.steps.length) {
      if (daXongLuot(B)) { if (B.d.rinse) on.add(B.d.rinse.sink); }
      else if (!B.run) { const n = nextStep(B); if (n) (n.ring || n.items || [n.item, ...(n.options || []).map((o) => o.item)]).filter(Boolean).forEach((id) => on.add(id)); }
    }
    Object.keys(B.pulse).forEach((id) => on.add(id)); // bình vừa phản ứng xong: vòng sáng nháy vài giây
    Object.entries(B.rings).forEach(([id, r]) => r.userData.show(on.has(id) && B.items[id].obj.visible)); // món đã cất (chế độ một bình) thì không sáng vòng
  }

  (decl.benches || []).forEach(build);
  const scenery = new THREE.Group(); scene.add(scenery);
  (M3.props || []).forEach((p) => { const o = PROPS[p.kind](p.opts || {}); o.position.set(p.at[0], FLOOR_Y, p.at[1]); if (p.ry) o.rotation.y = p.ry; scenery.add(o); });

  if (decl.glass) applyGlassLook(decl.glass, { stage, list: list.filter(B => !B.d.nativeGlass) }); // bản thử kiểu thuỷ tinh (&kinh=b|c|d|e), mặc định không chạy

  // ---------- Bàn khác mờ dần khi áp sát một bàn; món của bàn đang mờ không bắt chạm (tia chạm không bị chặn) ----------
  if (PHONG_MOI) list.forEach((B) => { apPhongCach(B.g); apPhongCach(B.root); }); /* tô ba bậc + viền trước khi gom vật liệu để mờ bàn */
  const seen = new Map();
  list.forEach((B) => B.g.traverse((o) => [].concat(o.material || []).forEach((m) => { seen.set(m, seen.has(m) && seen.get(m) !== B.id ? null : B.id); })));
  list.forEach((B) => { B.fade = { k: 1, goal: 1, mats: [...seen].filter(([, id]) => id === B.id).map(([m]) => ({ m, o: m.opacity, tr: m.transparent })) }; });
  function applyFade(B) {
    const f = B.fade, k = f.k, full = k > 0.995;
    B.g.visible = k > 0.02;
    f.mats.forEach((e) => { e.m.opacity = e.o * k; const tr = e.tr || !full; if (e.m.transparent !== tr) { e.m.transparent = tr; e.m.needsUpdate = true; } });
    if (full) { Object.values(B.vessel).forEach((v) => v.tint(0xffffff, 0)); if (B.run && B.d.chem) B.d.chem.frame(B, B.run.t); else if (B.d.chem && B.d.chem.show) B.d.chem.show(B); } /* 04/12 đợt 01 (thợ 11-42 chỉ ra): bàn không đang chạy thì vẽ lại trạng thái tĩnh (ống làm sẵn, kết quả đã nhỏ); trước đây màu dung dịch đặt sẵn bị xoá khi bàn hiện lại */ // trả lại màu và độ đục của dung dịch sau khi hiện lại
  }
  let pmT = 0;
  const TMPV = new THREE.Vector3(), CTRL = stage.controls, clamp = (v, a, b) => Math.min(b, Math.max(a, v)); let zoomGoal = null;
  const stopZoom = () => { zoomGoal = null; }; host.addEventListener('wheel', stopZoom, { passive: true, capture: true }); host.addEventListener('pointerdown', stopZoom, { capture: true });
  // KÉO CHUỘT ở một bàn (chủ 21/11, L1 tự thử rồi chốt): ở khung chuẩn kéo là XOAY quanh bàn; đã phóng to (từ 130%) thì kéo là DỜI khung như bản đồ,
  // giữ Shift mới xoay; thu về dưới 110% thì kéo lại là xoay. Một ngón tay trên màn cảm ứng theo cùng luật.
  let dragPan = false;
  const setDrag = (pan) => { dragPan = pan; CTRL.mouseButtons.LEFT = pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; CTRL.touches.ONE = pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; };
  const panAtAnyZoom = M3.panAtAnyZoom && matchMedia('(pointer: fine)').matches;
  const usualRight = CTRL.mouseButtons.RIGHT;
  const camMode = () => {
    CTRL.mouseButtons.RIGHT = panAtAnyZoom || benches[active]?.d.nativeGlass ? THREE.MOUSE.ROTATE : usualRight;
    CTRL.enablePan = !!active || !!panAtAnyZoom;
    CTRL.zoomToCursor = !!active;
    CTRL.screenSpacePanning = true;
    if (panAtAnyZoom) setDrag(true);
    else if (!active) setDrag(false);
  };
  // Chạy xong ngay một lần chạy (dùng khi dựng lại bàn): tua thời gian của bàn tới khi giáo án báo xong, bật các mốc XONG
  function finishRun(B) {
    for (let n = 0; B.run && !B.run.done && n < 2000; n++) { /* E19 (05/12): bước tua gấp đôi sau mỗi 400 vòng → tới ~3100 s mô hình (trước dừng ở 100 s, lượt 180 s chưa xong) */
      B.run.t += 0.25 * 2 ** Math.floor(n / 400); const r = B.d.chem.frame(B, B.run.t);
      (B.run.marks || []).forEach((m) => { if (!m.fired && B.run.t >= m.at) { m.fired = true; stage.setTag(B.id + '/' + m.tag, { done: true }); } });
      if (r && r.done) { if (r.end) B.run = null; else { B.run.done = true; B.run.row = B.d.chem.row ? B.d.chem.row(B) : null; } }
      if (!B.run || B.run.done) { dipVe(B, true); stirVe(B, true); }
    }
  }
  // THẺ TÊN THEO VIỆC (chặng 3 · 27/11): khi bật (setNames(true, true)) và bàn khai tagFocus, chỉ hiện thẻ của các bình chứa (ống, bình)
  // và của những món thuộc việc kế tiếp hoặc đang thao tác; các món khác ẩn thẻ cho bàn đỡ rối. Bàn không khai tagFocus thì như cũ.
  function focusSet(B) {
    if (!tagFocus || !B.d.tagFocus) return null;
    const defaults = Array.isArray(B.d.tagFocus) ? B.d.tagFocus : Object.keys(B.vessel);
    const set = new Set(defaults), n = nextStep(B);
    if (n) { [n.item].concat(n.into || []).forEach((id) => id && set.add(id)); (n.options || []).forEach((o) => o.item && set.add(o.item)); if (n.slot && B.items.shelf) set.add('shelf'); }
    if (B.focus) B.focus.ids.forEach((id) => set.add(id));
    if (daXongLuot(B) && B.d.rinse) ['sink', 'wash', 'waste'].forEach((id) => B.items[id] && set.add(id));
    return set;
  }
  function syncTags(B) {
    if (B.lop) { // bàn theo lớp: chỉ chip của món dùng ở bước (cụm rửa khi đã xong hoặc đang rửa); chai trên kệ dùng chip nhóm
      const used = monDung(B.d, B.off, daXongLuot(B) || !!B.rinsing), on = names && active === B.id;
      B.tags.forEach(([id, itemId]) => { const it = B.items[itemId]; stage.setTag(id, { visible: on && it.obj.visible && used.has(itemId) && !B.keChung.has(itemId) }); });
      B.keTags.forEach(([id, ids]) => stage.setTag(id, { visible: on && ids.some((i) => used.has(i) && B.items[i].obj.visible) }));
      return;
    }
    /* BM_04 (mục 14): chế độ theo việc mà tập món của bước không cho ra thẻ nào hiện trên các món đang hiển thị thì hiện như chế độ "tất cả"; có món của việc thì giữ nguyên */
    const fs0 = focusSet(B), coThe = fs0 && B.tags.some(([, itemId]) => B.items[itemId].obj.visible && fs0.has(itemId)), fs = coThe ? fs0 : null;
    B.tagKey = fs0 ? (coThe ? '1:' : '0:') + [...fs0].sort().join() : '';
    B.tags.forEach(([id, itemId]) => stage.setTag(id, { visible: names && active === B.id && B.items[itemId].obj.visible && (!fs || fs.has(itemId)) })); }
  /* E39 (06/12, chủ: "cái backround 3d đang sáng quá ấy"): đèn phòng ảnh cũ (trời 1,7, ánh đất gần trắng) đặt cho căn phòng sáng rộng; đứng trước nền hình B thì đồ
     bị bệt trắng, mất khối (kệ gỗ thành vàng nhạt, chậu sứ thành khối trắng), cả khung sáng hơn ảnh 2D. Đang ở bàn hình B: đèn trời dịu, ánh hắt từ dưới lấy màu mặt
     bàn đá (như phòng thật), nắng giữ hướng để còn bóng. Mức đèn dò bằng máy B11 (so độ sáng 3D với 2D cùng bước). &den-b=troi,nang để dò; rời bàn thì về đèn cũ */
  const DEN_B = (() => { const m = QS0 && QS0.get('den-b'); const [troi, nang] = m ? m.split(',').map(Number) : []; return { troi: troi || 0.7, dat: 0x56636b, nang: nang || 1.6 }; })();
  let den0 = null, denDangB = false;
  function denBanB(on) {
    const hemi = scene.children.find((o) => o.isHemisphereLight), sun = scene.children.find((o) => o.isDirectionalLight);
    if (!hemi) return;
    if (!den0) den0 = { troi: hemi.intensity, dat: hemi.groundColor.getHex(), nang: sun ? sun.intensity : 0 };
    const v = on && !E37_TAT && !E39_TAT ? DEN_B : den0;
    hemi.intensity = v.troi; hemi.groundColor.setHex(v.dat); if (sun) sun.intensity = v.nang; denDangB = v === DEN_B;
  }
  function syncScene() {
    const AB = benches[active], backdrop = AB?.d.backdrop ?? (AB?.nenB ? 0xd7e6e3 : undefined); /* E37: đang ở bàn có nền hình B thì như bàn khai backdrop: phòng ẩn, chỉ bàn đó */
    list.forEach((B) => { if (B.nenB) B.nenB.visible = B === AB; });
    denBanB(!!AB?.nenB);
    room.visible = scenery.visible = backdrop == null && !PHONG_MOI;
    scene.background.set(PHONG_MOI ? PM.nen : backdrop ?? WALL);
    list.forEach((B) => {
      B.root.visible = (backdrop == null && !(PHONG_MOI && active)) || B.id === active; /* phong cách mới: đang ở một bàn thì chỉ bàn đó trên nền giấy */
      B.fade.goal = !active || active === B.id || B.d.keep ? 1 : 0; // đang ở bàn nào thì CHỈ dụng cụ bàn đó hiện, phóng to thu nhỏ thế nào cũng vậy (chủ 21/11). keep: món gắn với căn phòng (tivi trên tường) không mờ đi
      const picks = !active || active === B.id;
      B.picks = picks;
      Object.values(B.items).forEach((it) => { const want = it.touch && picks && it.obj.visible; if (want !== it.pickOn) { it.pickOn = want; if (want) stage.pickable(it.obj, B.id + '/' + it.id); else stage.unpickable(it.obj); if (it.cup) { if (want) stage.pickable(it.cup, B.id + '/' + it.id); else stage.unpickable(it.cup); } } });
      stage.setTag(B.id, { visible: names && !active });
      syncTags(B);
      syncRings(B);
    });
  }
  stage.setPickHandler((id) => { const [b, it] = String(id).split('/'); const B = benches[b]; if (!B) return; if (it && active === b) hand(B, it); else if (cb.pick) cb.pick(b); });
  stage.setHoverHandler(() => {}); // để con trỏ đổi thành bàn tay khi rê lên món chạm được

  // ---------- NHÃN NÉ DỤNG CỤ (21/11; chủ: nhãn món sau không đè món trước, chữ không đè hình). Chỉ màn từ 900 px, chỉ bàn đang xem. ----------
  // stage.js vẫn đặt nhãn ngay trên điểm neo (đỉnh món), không sửa gì ở đó nên bản 1 và bản 2 không đổi. Ở đây mỗi khung hình đo lại: chỗ đó có nằm trên thân
  // một dụng cụ, trên nhãn khác hay trên thẻ ở đáy không; có thì thử các chỗ khác quanh món (dưới chân món, cao hơn, chếch hai bên) và lấy chỗ che dụng cụ ít nhất.
  // Kết quả ghi lên nhãn thành độ dời --ox/--oy và đường dẫn --lx/--ly/--len/--rot (shell_ds.css, lớp is-av). Chỗ đang dùng được ưu tiên giữ để nhãn không nhảy qua lại.
  const WIDE = matchMedia('(min-width:900px)'), AV = { boxes: new Map(), keep: {}, age: 0, on: false, eq: null }, BX = new THREE.Box3(), PV = V3();
  const toScreen = (v, w, h) => { PV.copy(v).project(stage.camera); return [(PV.x * 0.5 + 0.5) * w, (-PV.y * 0.5 + 0.5) * h]; };
  // Hộp bao của từng phần của một món, tính so với gốc của món (đo lại sau mỗi 1,5 giây: ảnh dụng cụ tải xong, nắp vừa mở...). Bỏ phần dẹt sát mặt bàn (bóng đổ).
  const partBoxes = (it) => {
    let c = AV.boxes.get(it); if (c) return c;
    const o = it.obj, p = o.getWorldPosition(V3()); c = []; o.updateWorldMatrix(true, true);
    o.children.forEach((ch) => { if (!ch.visible || ch.userData.noFit || ch.userData.bong) return; /* bong (E40): bóng đổ dưới chân; món ngửa (đồng hồ) làm tấm bóng cao quá 0,05 nên bị tính vào hộp, hộp món lấy cả mặt bàn */ /* noFit (27/11): phần bối cảnh của sa bàn (đất, cây, đường) không kéo khung máy quay ra xa */ BX.setFromObject(ch); if (BX.isEmpty() || BX.max.y - BX.min.y < 0.05) return; c.push([BX.min.clone().sub(p), BX.max.clone().sub(p)]); });
    AV.boxes.set(it, c); return c;
  };
  const boxRect = (p, a, b, w, h) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      PV.set(p.x + (i & 1 ? b.x : a.x), p.y + (i & 2 ? b.y : a.y), p.z + (i & 4 ? b.z : a.z)).project(stage.camera); if (PV.z > 1) return null;
      const x = (PV.x * 0.5 + 0.5) * w, y = (-PV.y * 0.5 + 0.5) * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return [x0, y0, x1, y1];
  };
  const overlap = (l, t, r, b, o) => Math.max(0, Math.min(r, o[2]) - Math.max(l, o[0])) * Math.max(0, Math.min(b, o[3]) - Math.max(t, o[1]));
  /* Tự kiểm E12 (GUIDE_SA_BAN mục 3b luật 3): hộp trên màn của phần mang nghĩa từng món đang thấy, tính bằng điểm ảnh CSS, gốc ở góc trên trái sân khấu.
     shell/labui.js lấy về rồi so với các tấm nổi — bộ máy chỉ chừa chỗ cho tấm phủ dải giữa, nên bài không được đặt món cao ở đúng góc có tấm. */
  stage.monRect = () => {
    const w = host.clientWidth, h = host.clientHeight, ra = []; if (!w || !h) return ra;
    Object.values(benches).forEach((B) => {
      if (active && B.id !== active) return;
      /* Màn đang soi một cụm (cận cảnh hoặc khung theo bước) thì chỉ chấm các món của cụm đó: món khác là bối cảnh của màn này, máy quay cố ý để chúng ra ngoài rìa */
      const cum = B.focus || B.frame;
      Object.values(B.items).forEach((it) => {
        if (!it.obj.visible || (!it.spec.tag && !it.touch)) return; /* không thẻ tên, không chạm được: nền sa bàn, nhà xưởng phông — không phải phần mang nghĩa */
        if (cum && !cum.ids.includes(it.id)) return;
        const p = it.obj.getWorldPosition(V3()); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        partBoxes(it).forEach(([a, b]) => { const r = boxRect(p, a, b, w, h); if (!r) return; x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); });
        if (x1 > x0 && y1 > y0) ra.push({ id: it.id, ban: B.id, l: x0, t: y0, r: x1, b: y1 });
      });
    });
    return ra;
  };
  function avoidTags(dt) {
    const B = active && benches[active], on = !!B && names && (WIDE.matches || !!B.lop) && B.tags.length > 0; /* bàn theo lớp: né ở mọi khung (chủ xem ở khung 850) */
    if (!on) { if (AV.on) { AV.on = false; list.forEach((b) => Object.values(b.tagEls).forEach((el) => el.classList.remove('is-av'))); } return; }
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const whKey = `${w}x${h}`;
    if (AV.wh !== whKey) {
      AV.wh = whKey; AV.keep = {}; AV.sig = '';
      B.tags.forEach(([, itemId]) => { const el = B.tagEls[itemId]; if (el && el._gonGia && el._rawTxt !== undefined) { el._gonGia = false; stage.setTag(B.id + '/' + itemId, { text: el._rawTxt }); } });
    }
    AV.on = true; if (FIT.g || B.seq.busy()) AV.keep = {}; AV.age += dt; if (AV.age > 1.5 && !B.seq.busy()) { AV.age = 0; AV.boxes.clear(); }
    const ins = stage.insets || { l: 0, r: 0, t: 0.07, b: 0 }, X0 = ins.l * w + 4, X1 = w - ins.r * w - 4, Y0 = ins.t * h + 2, Y1 = h - 4;
    const obs = []; // vật cản: hộp bao trên màn hình của từng phần của từng món đang hiện trên bàn
    /* 03/12 (lỗi 1c): món đang cầm, đang nghiêng, đang bay đo hộp THẬT mỗi khung (hộp lưu sẵn tính lúc món đứng thẳng ở chỗ nghỉ nên chai đang rót bị chip đè);
       bàn theo lớp: bình đang được mang đi rửa thì cất chip của nó (như 2D), chip không bay theo bình đè lên vòi, cốc thải */
    const dangDi = (it) => it.obj.position.distanceToSquared(it.home) > 0.0025 || Math.abs(it.obj.rotation.z - (it.rest || 0)) > 0.01 || Math.abs(it.obj.rotation.x - (it.rx0 || 0)) > 0.01; /* BM_01: so với rx0 (đồng hồ đứng yên ngửa −0,12 rad không phải đang cầm đi) */
    if (B.lop) B.tags.forEach(([tid, itemId]) => { const it = B.items[itemId], an = B.rinsing && dangDi(it) && it.kind !== 'sink'; if (an !== !!it.anDi) { it.anDi = an; if (an) stage.setTag(tid, { visible: false }); else syncTags(B); } });
    const hopThat = (o, id) => { BX.makeEmpty(); o.children.forEach((ch) => { if (!ch.visible || ch.userData.noFit || ch.userData.bong) return; BX.expandByObject(ch); }); if (BX.isEmpty()) return; const r = boxRect(V3(), BX.min, BX.max, w, h); if (r) { r.push(id); obs.push(r); } };
    Object.values(B.items).forEach((it) => { if (!it.obj.visible) return; if (B.lop && dangDi(it) && it.kind !== 'gasrig') { hopThat(it.obj, it.id); return; } const p = it.obj.getWorldPosition(V3()); partBoxes(it).forEach(([a, b]) => { const r = boxRect(p, a, b, w, h); if (r) { r.push(it.id); obs.push(r); } }); });
    if (B.lop) { if (B.stream.visible) hopThat(B.stream, 'dong'); (B.streams || []).forEach((st, i) => { if (st.visible) hopThat(st, 'dong' + i); }); }
    Object.values(B.items).forEach((it) => { const U = it.obj.userData, P = U.pip; if (!P || !it.obj.visible || P.position.y - U.seat < 0.02) return; BX.setFromObject(P); if (BX.isEmpty()) return; const r = boxRect(V3(), BX.min, BX.max, w, h); if (r) { r.push('pip:' + it.id); obs.push(r); } }); // ống hút đang được cầm: nhãn né nó
    /* BM_06 (M14a,b): mặt số thiết bị đọc số (matSo) và ngọn lửa đang cháy là vật cản ưu tiên cao để chip không đè số đo hay ngọn lửa */
    Object.values(B.items).forEach((it) => {
      if (!it.obj.visible) return;
      const U = it.obj.userData, ms = U.matSo && U.matSo();
      if (ms && ms.visible) { BX.setFromObject(ms); if (!BX.isEmpty()) { const r = boxRect(V3(), BX.min, BX.max, w, h); if (r) { r.push('mat:' + it.id); obs.push(r); } } }
      const p = it.obj.getWorldPosition(V3());
      if (it.kind === 'burner' && B.den07 && B.den07[it.id]) { const r = boxRect(p, V3(-0.18, 1.5, -0.18), V3(0.18, 2.55, 0.18), w, h); if (r) { r.push('lua:' + it.id); obs.push(r); } }
      else if (it.kind === 'lamp' && U.flame && U.flame.visible) { const r = boxRect(p, V3(-0.15, 0.98, -0.15), V3(0.15, 1.52, 0.15), w, h); if (r) { r.push('lua:' + it.id); obs.push(r); } }
      else if (it.kind === 'sideflask' && it.lua07 && U.port) { const lp = p.clone().add(U.port); const r = boxRect(lp, V3(-0.15, -0.05, -0.15), V3(0.15, 0.5, 0.15), w, h); if (r) { r.push('lua:' + it.id); obs.push(r); } }
    });
    const areaMon = {}; obs.forEach((o) => { const a = Math.max(1, (o[2] - o[0]) * (o[3] - o[1])); areaMon[o[4]] = Math.max(areaMon[o[4]] || 0, a); });
    AV.eq = AV.eq || host.querySelector('.lk-eqcard'); // thẻ phương trình ở đáy cảnh: nhãn không nằm lên thẻ
    const padEq = h < 480 ? 2 : 6, eq = AV.eq && !AV.eq.hidden && AV.eq.offsetWidth > 0 && host.contains(AV.eq) ? [ /* bố cục ba cột hoặc thẻ ẩn CSS: không còn là vật cản */AV.eq.offsetLeft - 6, AV.eq.offsetTop - padEq, AV.eq.offsetLeft + AV.eq.offsetWidth + 6, h] : null;
    /* 05/12 (E3): mọi tấm nổi trên cảnh (ô So các lượt, chip câu hỏi, dải lượt, cụm nút) là vật cản của chip như thẻ phương trình: trước đây chỉ né thẻ phương trình nên ô So ở góc dưới đè chip bình tia */
    const hr = host.getBoundingClientRect(), tam = [];
    host.querySelectorAll('.mx-so, .mx-chip, .mx-luot, .lk-modes, .lk-zm, .lk-zmbar, .lk-toast, .lk-khungnhin').forEach((e) => { if (e.hidden || !e.offsetWidth || e.closest('[hidden]')) return; const r = e.getBoundingClientRect(); if (r.width && r.height) tam.push([r.left - hr.left - 6, r.top - hr.top - 6, r.right - hr.left + 6, r.bottom - hr.top + 6]); });
    const giaOf = (it) => (B.lop && B.boCuc && it && it.kind === 'tube' && it.obj.position.distanceToSquared(it.home) <= 0.0025 ? Object.values(B.items).find((q) => q.kind === 'rack' && q.obj.visible && B.boCuc.cot[q.id] && B.boCuc.cot[q.id] === B.boCuc.cot[it.id]) || null : null);
    const todo = [];
    B.tags.forEach(([, itemId]) => {
      const el = B.tagEls[itemId], it = B.items[itemId]; if (el.style.display === 'none') return;
      const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(el.style.transform); if (!m) return;
      const p = it.obj.getWorldPosition(V3()), base = toScreen(p, w, h), top = toScreen(p.add(it.tagOff), w, h), rc = el.getBoundingClientRect();
      todo.push({ el, id: itemId, ids: [itemId], gia: giaOf(it), X: +m[1], Y: +m[2], bw: rc.width || el.offsetWidth, th: rc.height || el.offsetHeight, ax: top[0], ay: top[1], bx: base[0], by: base[1] });
    });
    /* chip nhóm chai trên kệ (bàn theo lớp) cũng né và bám hộp thật của nhóm chai: trước 03/12 chỉ xếp chồng theo stage.layoutTags nên bàn 4 bị đẩy lên trên tấm kệ trên, cách chai 40–60 px (B4) */
    (B.keTags || []).forEach(([kid, ids, el]) => {
      if (el.style.display === 'none') return; const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(el.style.transform); if (!m) return;
      const hb = obs.filter((o) => ids.includes(o[4])); if (!hb.length) return;
      const l = Math.min(...hb.map((o) => o[0])), t = Math.min(...hb.map((o) => o[1])), r = Math.max(...hb.map((o) => o[2])), b = Math.max(...hb.map((o) => o[3])), rc = el.getBoundingClientRect();
      todo.push({ el, id: kid, ids, gia: null, X: +m[1], Y: +m[2], bw: rc.width || el.offsetWidth, th: rc.height || el.offsetHeight, ax: (l + r) / 2, ay: t, bx: (l + r) / 2, by: b });
    });
    /* BM_03 (mục 13, LOGIC_FINAL 5.17 cho 3D) + BM_07 Vòng 2: các ống cùng cắm một giá tách hướng theo dải ống của giá (trái −1, giữa 0, phải +1);
       xoá nhớ cũ AV.keep khi chữ/cỡ chip hoặc trạng thái cắm giá đổi (sau động tác đun/lắc); nếu pass mặc định còn chip vi phạm B4 thì tự thử đảo so le (như 2D soLe(1)),
       đổi thứ tự xếp (trên giá / cả giá trước đồ mặt bàn) và xuống dòng gọn chip ống trên giá đông (như 2D labset2d.js:2018) để tránh xếp 2 tầng vượt ngưỡng xaMon. */
    const sig = B.id + '|' + todo.map((t) => `${t.id}:${Math.round(t.bw)}x${Math.round(t.th)}:${t.gia ? t.gia.id : ''}`).join('|');
    if (AV.sig !== sig) { AV.sig = sig; AV.keep = {}; }
    const theoGia3d = new Map(); todo.forEach((t) => { if (t.gia) { if (!theoGia3d.has(t.gia.id)) theoGia3d.set(t.gia.id, []); theoGia3d.get(t.gia.id).push(t); } });
    theoGia3d.forEach((ds) => {
      if (ds.length < 2) return; ds.sort((a, b) => a.ax - b.ax); const g = (ds.length - 1) / 2, n = ds.length;
      ds.forEach((t, k) => { t.phiaGia = k < g ? -1 : k > g ? 1 : 0; t.thuTuGia = k; t.bienGia = Math.min(k, n - 1 - k); t.soOngGia = n; });
    });
    const giua = todo.length ? todo.reduce((a, t) => a + t.ax, 0) / todo.length : 0; /* bàn theo lớp: giữa cụm món có chip */
    const laConIn = (t) => t.ids.length === 1 && B.items[t.ids[0]] && !!B.items[t.ids[0]].spec.in;
    const giaiChip = (daoGia, thuTuMode, useKeep) => {
      theoGia3d.forEach((ds) => {
        if (ds.length < 2) return; const n = ds.length;
        ds.forEach((t, k) => { t.uuDuoiGia = n >= 3 && (k + daoGia) % 2 === 1; });
      });
      const ord = todo.slice().sort((a, b) => {
        if (thuTuMode === 1) {
          const ga = a.gia ? (a.uuDuoiGia ? 1 : 0) : laConIn(a) ? 0 : 2, gb = b.gia ? (b.uuDuoiGia ? 1 : 0) : laConIn(b) ? 0 : 2;
          return ga - gb || (a.gia && a.gia === b.gia ? a.thuTuGia - b.thuTuGia : b.ay - a.ay);
        }
        if (thuTuMode === 2) {
          const ga = a.gia ? (a.uuDuoiGia ? 0 : 1) : laConIn(a) ? 1 : 2, gb = b.gia ? (b.uuDuoiGia ? 0 : 1) : laConIn(b) ? 1 : 2;
          return ga - gb || (a.gia && a.gia === b.gia ? a.thuTuGia - b.thuTuGia : a.ay - b.ay);
        }
        return (b.uuDuoiGia ? 1 : 0) - (a.uuDuoiGia ? 1 : 0) || (laConIn(b) ? 1 : 0) - (laConIn(a) ? 1 : 0) || (a.gia && a.gia === b.gia ? a.thuTuGia - b.thuTuGia : b.ay - a.ay);
      });
      const placed = [], placedGia = new Map(), picks = [], keepMap = {}, badGia = new Set();
      let bad = 0, sumK = 0;
      ord.forEach((t) => {
        const { ax, ay, bx, by, bw, th } = t, up = ay - 22 - th, sx = bw / 2 + 14, cs = [], phia = t.phiaGia !== undefined ? t.phiaGia : (B.lop && Math.abs(ax - giua) > 4 ? Math.sign(ax - giua) : 0);
        const add = (cx, top, A, pen) => cs.push({ l: clamp(cx - bw / 2, X0, Math.max(X0, X1 - bw)), t: clamp(top, Y0, Math.max(Y0, Y1 - th)), A, pen });
        const hm0 = B.lop ? obs.filter((o) => t.ids.includes(o[4])).reduce((a, o) => (a ? [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[2]), Math.max(a[3], o[3])] : o.slice(0, 4)), null) : null;
        const hmGia = t.gia ? obs.filter((o) => o[4] === t.gia.id).reduce((a, o) => (a ? [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[2]), Math.max(a[3], o[3])] : o.slice(0, 4)), null) : null;
        const hm = hm0, neoTren = hm && ay > hm[1] + 3 ? [(hm[0] + hm[2]) / 2, hm[1]] : [ax, ay];
        const itT0 = t.ids.length === 1 && B.items[t.ids[0]];
        const coConTrong3d = !!(B.lop && itT0 && !itT0.K.vessel && Object.values(B.items).some((q) => q.spec.in === itT0.id && !q.ngoai && q.obj.visible && B.tagEls[q.id] && B.tagEls[q.id].style.display !== 'none'));
        add(phia ? ax + phia * (bw / 2 - 14) : ax, up, neoTren, t.uuDuoiGia ? 340 : coConTrong3d ? 260 : 0); // 0: ngay trên món (chỗ quen thuộc); bàn theo lớp: lệch RA NGOÀI theo phía món so với giữa cụm như 2D
        add(bx, by + 16, [bx, by], 300); add(bx, by + 36, [bx, by], 420); // 1, 2: dưới chân món
        add(ax, up - (th + 8), neoTren, 360); add(ax, up - 2 * (th + 8), neoTren, 520); // 3, 4: cao hơn
        add(ax - sx, up, neoTren, 380); add(ax + sx, up, neoTren, 380); // 5, 6: chếch trên trái, phải
        add(ax - sx - 12, ay - th / 2 - 4, [ax, ay], 460); add(ax + sx + 12, ay - th / 2 - 4, [ax, ay], 460); // 7, 8: ngang hai bên điểm neo
        add(bx - sx, by + 20, [bx, by], 500); add(bx + sx, by + 20, [bx, by], 500); // 9, 10: chếch dưới
        add(ax - sx, up - (th + 8), neoTren, 600); add(ax + sx, up - (th + 8), neoTren, 600); // 11, 12: chếch trên, cao hơn
        if (phia) add(ax, up, neoTren, 600); // 13 (bàn theo lớp): canh giữa ngay trên món, chỉ khi chỗ lệch ra ngoài bị che nhiều (canh giữa chiếm chỗ của chip trạm bên cạnh)
        /* bàn theo lớp: chip phải cách món của nó ≤ 1 chiều cao chip (B4). Neo của giáo án (tagAt) có thể nằm cao hơn món nhiều (bình có xi-lanh, nút), nên thêm chỗ ngay trên
           HỘP THẬT của món, và mọi chỗ đặt xa món hơn 1 chiều cao chip bị phạt nặng (nặng hơn lấn món lớp sau, nhẹ hơn đè chip khác). 03/12, LOGIC_FINAL_BAN_THI_NGHIEM mục 6 */
        if (hm) {
          const mx = (hm[0] + hm[2]) / 2, mt = hm[1] - th - (h < 480 ? 4 : 6), dayGia = hmGia ? Math.max(hm[3], hmGia[3]) : hm[3], mb = dayGia + (h < 480 ? 2 : 3), itT = t.ids.length === 1 && B.items[t.ids[0]];
          const coCucTag3d = !!(B.lop && itT && itT.K.vessel && Object.values(B.items).some((q) => q.kind === 'electrode' && q.cam === itT.id && !q.ngoai && q.obj.visible && B.tagEls[q.id] && B.tagEls[q.id].style.display !== 'none'));
          const uuDuoi = !!(t.uuDuoiGia || coCucTag3d || (itT && ((itT.spec.lop === 'truoc' && !(B.lap07 && B.lap07[itT.id])) || itT.tang === 'T3')));
          add(phia ? mx + phia * (bw / 2 - 14) : mx, mt, [mx, hm[1]], t.uuDuoiGia ? 330 : coCucTag3d ? 260 : coConTrong3d ? 240 : 40); add(mx, mt, [mx, hm[1]], t.uuDuoiGia ? 350 : coCucTag3d ? 280 : coConTrong3d ? 260 : 120); if (phia) add(mx - phia * (bw / 2 - 14), mt, [mx, hm[1]], t.uuDuoiGia ? 370 : coCucTag3d ? 295 : coConTrong3d ? 265 : 165);
          if (coConTrong3d) { add(hm[0] + bw * 0.42, mt, [hm[0] + (hm[2] - hm[0]) * 0.25, hm[1]], 12); add(hm[2] - bw * 0.42, mt, [hm[2] - (hm[2] - hm[0]) * 0.25, hm[1]], 20); } /* BM_05: món chủ có con đồng tâm ở tâm (lá vàng trong màn ZnS) đặt chip lệch mép đỉnh để nhường tâm đỉnh cho con */
          add(mx - 18, mt, [mx, hm[1]], t.uuDuoiGia ? 360 : coCucTag3d ? 288 : 135); add(mx + 18, mt, [mx, hm[1]], t.uuDuoiGia ? 360 : coCucTag3d ? 288 : 135);
          if (hmGia) { /* BM_07 Vòng 2: ứng viên sát 2 mép dải giá ở tầng mt (xaMon ≤ 6 px) giúp 2 chip cùng hàng trên miệng ống dàn ngang 1 tầng gọn, không đẩy nhau lên tầng 2 */
            if (t.phiaGia <= 0) { add(hmGia[0] + bw / 2, mt, [mx, hm[1]], t.uuDuoiGia ? 355 : 145); add(hmGia[0] - bw / 2 + 28, mt, [mx, hm[1]], t.uuDuoiGia ? 380 : 175); }
            if (t.phiaGia >= 0) { add(hmGia[2] - bw / 2, mt, [mx, hm[1]], t.uuDuoiGia ? 355 : 145); add(hmGia[2] + bw / 2 - 28, mt, [mx, hm[1]], t.uuDuoiGia ? 380 : 175); }
          }
          add(mx, mb, [mx, dayGia], uuDuoi ? (t.uuDuoiGia && phia ? 48 : 30) : 210);
          if (phia) { add(mx + phia * (bw / 2 - 14), mb, [mx, dayGia], uuDuoi ? (t.uuDuoiGia ? 26 : 55) : 230); add(mx - phia * (bw / 2 - 14), mb, [mx, dayGia], uuDuoi ? 80 : 255); } /* BM_04 (mục 7): hai chip ống dưới đế giá tự tách sang hai phía, thử cả phía ngược khi vướng đồng hồ */
          if (hmGia) {
            if (t.phiaGia <= 0) { add(hmGia[0] + bw / 2, mb, [mx, dayGia], t.uuDuoiGia ? 52 : 235); add(hmGia[0] - bw / 2 + 22, mb, [mx, dayGia], t.uuDuoiGia ? 62 : 250); }
            if (t.phiaGia >= 0) { add(hmGia[2] - bw / 2, mb, [mx, dayGia], t.uuDuoiGia ? 52 : 235); add(hmGia[2] + bw / 2 - 22, mb, [mx, dayGia], t.uuDuoiGia ? 62 : 250); }
          }
          add(mx - bw * 0.28, mb, [mx, dayGia], uuDuoi ? 70 : 245); add(mx + bw * 0.28, mb, [mx, dayGia], uuDuoi ? 70 : 245);
          const mb2 = dayGia + Math.min(Math.max(15, Math.round(th * 0.56)), Math.max(15, Math.round(th - 4))); /* tầng lệch sát đáy (xaMon < th, lệch tâm dọc ≥ th/2 khỏi hàng mb để không gộp ≥ 4 chip một hàng) */
          add(phia ? mx + phia * (bw / 2 - 14) : mx, mb2, [mx, dayGia], uuDuoi ? 145 : 275); add(mx - bw * 0.35, mb2, [mx, dayGia], uuDuoi ? 160 : 285); add(mx + bw * 0.35, mb2, [mx, dayGia], uuDuoi ? 160 : 285);
          const mt15 = hm[1] - th - 18, mt2 = hm[1] - th - Math.max(19, Math.min(34, th - 2)); /* tầng lệch sát trên hộp món (xaMon ≤ th, tách hàng ngang với dải chip mặt bàn và ôm sát trên chip 1–2 dòng) */
          add(mx, mt15, [mx, hm[1]], t.uuDuoiGia ? 365 : 175); add(mx - bw * 0.35, mt15, [mx, hm[1]], t.uuDuoiGia ? 372 : 185); add(mx + bw * 0.35, mt15, [mx, hm[1]], t.uuDuoiGia ? 372 : 185);
          add(mx, mt2, [mx, hm[1]], t.uuDuoiGia ? 385 : 205); add(mx - bw * 0.32, mt2, [mx, hm[1]], t.uuDuoiGia ? 392 : 215); add(mx + bw * 0.32, mt2, [mx, hm[1]], t.uuDuoiGia ? 392 : 215);
          const bienTrai = !t.gia || (t.phiaGia < 0 && t.bienGia === 0), bienPhai = !t.gia || (t.phiaGia > 0 && t.bienGia === 0); /* BM_07 Vòng 2: chỉ ống ngoài cùng (bienGia === 0) mới ra sườn giá để dây dẫn không vắt ngang ống kế bên */
          if (bienTrai) add(hm[0] - bw / 2 - 5, hm[1] - th * 0.45, [mx, hm[1]], 220);
          if (bienPhai) add(hm[2] + bw / 2 + 5, hm[1] - th * 0.45, [mx, hm[1]], 220);
          if (hmGia) {
            const pGia = 175, pGiaD = t.uuDuoiGia ? 115 : pGia + 35, pSuon = t.uuDuoiGia ? 105 : 175;
            const yTrenThanh = hmGia[1] - th - 4, yGiuaThan = (hm[1] + hmGia[1]) / 2 - th / 2; /* BM_07 Vòng 2: khoang sườn ngay trên thanh ngang giá gỗ (cao hơn đồ lớp trước như đồng hồ, vẫn sát thân ống xaMon = 6 px) */
            if (bienTrai && t.phiaGia < 0) {
              add(hmGia[0] - bw / 2 - 6, yTrenThanh, [hm[0], clamp(yTrenThanh + th / 2, hm[1] + 4, hm[3] - 4)], pSuon);
              add(hmGia[0] - bw / 2 - 6, yGiuaThan, [hm[0], clamp(yGiuaThan + th / 2, hm[1] + 4, hm[3] - 4)], pSuon + 12);
              add(hmGia[0] - bw / 2 - 6, hm[1] - th * 0.35, [mx, hm[1]], pGia); add(hmGia[0] - bw / 2 - 6, hmGia[1] - 4, [mx, hm[1]], pGiaD); add(hmGia[0] - bw / 2 - 6, hmGia[3] - th, [mx, dayGia], pGiaD + 15);
            }
            if (bienPhai && t.phiaGia > 0) {
              add(hmGia[2] + bw / 2 + 6, yTrenThanh, [hm[2], clamp(yTrenThanh + th / 2, hm[1] + 4, hm[3] - 4)], pSuon);
              add(hmGia[2] + bw / 2 + 6, yGiuaThan, [hm[2], clamp(yGiuaThan + th / 2, hm[1] + 4, hm[3] - 4)], pSuon + 12);
              add(hmGia[2] + bw / 2 + 6, hm[1] - th * 0.35, [mx, hm[1]], pGia); add(hmGia[2] + bw / 2 + 6, hmGia[1] - 4, [mx, hm[1]], pGiaD); add(hmGia[2] + bw / 2 + 6, hmGia[3] - th, [mx, dayGia], pGiaD + 15);
            }
          }
          if (bienTrai) { add(hm[0] - bw / 2 - 6, (hm[1] + hm[3]) / 2 - th / 2, [hm[0], (hm[1] + hm[3]) / 2], 320); add(hm[0] - bw / 2 - 6, hm[3] - th, [hm[0], hm[3] - th / 2], 295); }
          if (bienPhai) { add(hm[2] + bw / 2 + 6, (hm[1] + hm[3]) / 2 - th / 2, [hm[2], (hm[1] + hm[3]) / 2], 320); add(hm[2] + bw / 2 + 6, hm[3] - th, [hm[2], hm[3] - th / 2], 295); }
        }
        const hmDo = hm && hmGia ? [Math.min(hm[0], hmGia[0]), Math.min(hm[1], hmGia[1]), Math.max(hm[2], hmGia[2]), Math.max(hm[3], hmGia[3])] : hm;
        const xaMon = (l, tp, r, b) => (hmDo ? Math.hypot(Math.max(0, hmDo[0] - r, l - hmDo[2]), Math.max(0, hmDo[1] - b, tp - hmDo[3])) : 0);
        const pg = t.gia && t.thuTuGia !== undefined ? placedGia.get(t.gia.id) || [] : null;
        const key = B.id + '/' + t.id, prev = useKeep ? AV.keep[key] : undefined; let best = 0, bk = Infinity, bestBad = false;
        cs.forEach((c, i) => {
          const l = c.l, tp = c.t, r = l + bw, b = tp + th, cx = (l + r) / 2, cy0 = (tp + b) / 2; let k = c.pen - (i === prev ? 260 : 0), isBad = false;
          if (b > Y1) { k += 1e6; isBad = true; }
          if (hmDo) { const g = xaMon(l, tp, r, b); if (g > th) { k += 6e4 + g * 200; isBad = true; } else k += g * 4; }
          if (pg && pg.some((q) => (Math.abs(q.cy - cy0) < Math.max(th, q.th) * 0.95 ? (q.k < t.thuTuGia && cx < q.cx + 8) || (q.k > t.thuTuGia && cx > q.cx - 8) : (q.k < t.thuTuGia && cx < Math.min(q.ax - 18, q.cx - 18)) || (q.k > t.thuTuGia && cx > Math.max(q.ax + 18, q.cx + 18))))) { k += 9.5e4; isBad = true; } /* BM_04 (mục 7) + BM_06: giữ chặt thứ tự trái → phải giữa các chip ống cùng tầng trên giá, khác tầng không vượt qua cả tâm ống lẫn tâm chip kia */
          placed.forEach((q) => { const a = overlap(l - 4.6, tp - 4.6, r + 4.6, b + 4.6, q); if (a) { k += 2e5 + a * 40; isBad = true; } else if (overlap(l - 6.0, tp - 6.0, r + 6.0, b + 6.0, q)) k += 180; });
          /* 05/12 (đợt 02 CHEM10-12, B4/HT11): không ≥ 4 chip thẳng một hàng ngang. Chỗ đặt có tâm ngang hàng (lệch dưới nửa chiều cao chip thấp hơn, như B4) với ≥ 3 chip đã đặt
             bị phạt nặng hơn chip xa món, nhẹ hơn đè chip: kệ 5 chai khác chất mỗi chai một chip trước đây đặt cả 4–5 chip ngay trên nắp cùng một độ cao */
          { /* "thẳng hàng" như B4: tâm lệch dưới nửa chiều cao chip thấp hơn. Không bắc cầu, nên đếm quanh TỪNG chip (chỗ đang thử và mọi chip đã đặt ngang nó) */
            const cy = (tp + b) / 2, cung = (y1, h1, y2, h2) => Math.abs(y1 - y2) < Math.min(h1, h2) / 2, ds = placed.map((q) => [(q[1] + q[3]) / 2, q[3] - q[1]]).concat([[cy, th]]);
            const n = Math.max(...ds.filter(([y, hh]) => cung(y, hh, cy, th)).map(([y, hh]) => ds.filter(([y2, h2]) => cung(y, hh, y2, h2)).length)); if (n >= 4) { k += 8e4 * (n - 3); isBad = true; } }
          if (eq) { const a = overlap(l, tp, r, b, eq); if (a) { k += 1e5 + a; isBad = true; } }
          tam.forEach((o) => { const a = overlap(l, tp, r, b, o); if (a) { k += 1e5 + a; isBad = true; } });
          const per = {}; obs.forEach((o) => { const a = overlap(l + 2, tp + 2, r - 2, b - 2, o); if (a > (per[o[4]] || 0)) per[o[4]] = a; }); // mỗi món tính phần bị che lớn nhất
          for (const id in per) {
            if (t.gia && id === t.gia.id) continue;
            if (itT0 && itT0.spec.in === id) continue;
            if (id.startsWith('lua:')) { k += 8000 + per[id] * 18; continue; }
            if (id.startsWith('mat:')) { k += 12000 + per[id] * 20; continue; }
            const itO = B.items[id];
            if (B.lop && itO && itO.kind === 'ke' && B.boCuc && B.boCuc.ke && B.boCuc.ke.dai) continue;
            const self = t.ids.includes(id), keKhac = B.lop && !self && itO && itO.tang === 'T3', sauNen = B.lop && !self && itO && itO.spec.lop === 'sau' && itO.tang !== 'T3';
            if (self) { k += per[id] * (itO && itO.K.vessel ? 3.8 : 1.4); continue; }
            const tl = per[id] / Math.max(64, areaMon[id] || 400);
            k += Math.min(keKhac ? 1.5e4 : 1e9, per[id] * (sauNen ? 0.25 : keKhac ? 2.4 : 2.8) + (sauNen ? 0 : tl * 4200));
          } /* BM_04 (mục 8) + BM_05 + BM_06 (M14a,b): tính cả tỷ lệ diện tích món khác bị che để không đè kín món nhỏ (LED, nhiệt kế, đĩa cân, đèn) và không đè lòng bình phản ứng */
          if (k < bk) { bk = k; best = i; bestBad = isBad; }
        });
        keepMap[key] = best; sumK += bk;
        if (bestBad) { bad++; if (t.gia) badGia.add(t.gia.id); }
        const c = cs[best], l = c.l, tp = c.t, r = l + bw, b = tp + th; placed.push([l, tp, r, b]);
        if (t.gia && t.thuTuGia !== undefined) { if (!placedGia.has(t.gia.id)) placedGia.set(t.gia.id, []); placedGia.get(t.gia.id).push({ k: t.thuTuGia, cx: (l + r) / 2, cy: (tp + b) / 2, th, ax: t.ax }); }
        picks.push({ t, c, l, tp, r, b });
      });
      return { bad, badGia, sumK, picks, keepMap };
    };
    const totHon = (a, b) => a.bad < b.bad || (a.bad === b.bad && a.sumK < b.sumK);
    let res = giaiChip(0, 0, true);
    if (res.bad > 0) {
      const thu = theoGia3d.size ? [[1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] : [[0, 2]];
      thu.forEach(([dg, tm]) => { const r2 = giaiChip(dg, tm, false); if (totHon(r2, res)) res = r2; });
    }
    if (res.bad > 0 && res.badGia.size > 0) {
      const doi = [];
      res.badGia.forEach((gid) => {
        (theoGia3d.get(gid) || []).forEach((t) => {
          const sp = t.el.querySelector('span'), s = sp ? sp.textContent : '', idx = s && !s.includes('\n') ? s.lastIndexOf(' · ') : -1;
          if (idx > 0) { doi.push([t, s, t.bw, t.th]); sp.textContent = s.slice(0, idx) + '\n' + s.slice(idx + 3); const rc = t.el.getBoundingClientRect(); t.bw = rc.width || t.el.offsetWidth; t.th = rc.height || t.el.offsetHeight; }
        });
      });
      if (doi.length) {
        let resG = giaiChip(0, 0, false);
        [[1, 0], [0, 1], [1, 1], [0, 2], [1, 2]].forEach(([dg, tm]) => { const r2 = giaiChip(dg, tm, false); if (totHon(r2, resG)) resG = r2; });
        if (totHon(resG, res)) {
          res = resG;
          doi.forEach(([t]) => { t.el._gonGia = true; });
          AV.sig = B.id + '|' + todo.map((t) => `${t.id}:${Math.round(t.bw)}x${Math.round(t.th)}:${t.gia ? t.gia.id : ''}`).join('|');
        } else {
          doi.forEach(([t, s, bw0, th0]) => { t.el.querySelector('span').textContent = s; t.bw = bw0; t.th = th0; });
        }
      }
    }
    AV.keep = res.keepMap;
    res.picks.forEach(({ t, c, l, tp, r, b }) => {
      const [qx, qy] = c.A;
      // Đường dẫn: từ mép nhãn gần điểm neo nhất tới điểm neo (đỉnh món khi nhãn ở trên hoặc bên cạnh, chân món khi nhãn ở dưới)
      let px, py;
      if (qy >= b) { px = clamp(qx, l + 10, r - 10); py = b; } else if (qy <= tp) { px = clamp(qx, l + 10, r - 10); py = tp; } else { px = qx < l ? l : r; py = clamp(qy, tp + 5, b - 5); }
      const inside = qx > l && qx < r && qy > tp && qy < b, vx = qx - px, vy = qy - py;
      const css = `${Math.round(l - t.X)}|${Math.round(tp - t.Y)}|${Math.round(px - l - 1)}|${Math.round(py - tp - 1)}|${inside ? 0 : Math.round(Math.hypot(vx, vy))}|${Math.atan2(-vx, vy).toFixed(3)}`;
      if (t.el._av !== css) {
        t.el._av = css; const v = css.split('|'), s = t.el.style;
        s.setProperty('--ox', v[0] + 'px'); s.setProperty('--oy', v[1] + 'px'); s.setProperty('--lx', v[2] + 'px'); s.setProperty('--ly', v[3] + 'px'); s.setProperty('--len', v[4] + 'px'); s.setProperty('--rot', v[5] + 'rad');
      }
      t.el.classList.add('is-av');
    });
  }

  // ---------- KHUNG TỰ CANH THEO BỘ DỤNG CỤ (21/11; chủ: "từng set trong bàn thí nghiệm bị 2 bảng info che, góc xoay gần như vẫn bị che") ----------
  // Trước đây khung của một bàn canh theo bề ngang w đặt tay trong giáo án và chỉ đúng ở góc nhìn thẳng: món nằm ngoài w (cân, bình tia, vòi nước ở bước một bình)
  // chui dưới bảng phải; xoay sang bên thì đầu bàn gần máy quay phình ra, lại lọt dưới bảng. Giờ khung chuẩn được GIẢI từ hộp bao thật của mọi món đang hiện trên bàn:
  // máy quay đứng ở chỗ gần nhất mà mọi góc hộp vẫn nằm trong phần cảnh không bị bảng che (stage.insets), ở đúng hướng đang nhìn. Người dùng xoay thì giải lại
  // mỗi khung hình, nên xoay góc nào bộ dụng cụ cũng nằm giữa hai bảng. Tự phóng to hoặc dời khung (cuộn, nút +, Shift + kéo) thì thôi canh, tới khi về khung chuẩn.
  // Chỉ màn từ 900 px (màn hẹp không có bảng nổi). Giáo án vẫn quyết hướng nhìn (az, el), ống kính (fov) và chiều cao khung (h).
  function glide(dur = 0.9) { FIT.g = { p: stage.camera.position.clone(), t: stage.controls.target.clone(), u: 0, dur }; }
  const D2R = THREE.MathUtils.degToRad, FIT_X = 6, FIT_T = 44, FIT_B = 10; // lề thêm (điểm ảnh): hai bên, phía trên (chỗ cho nhãn nằm trên món cao nhất), phía dưới
  // KHUNG THEO BƯỚC (sa bàn · 27/11): bài học gọi api.frame(bid, ids, view) để khung chuẩn của bàn chỉ canh theo một nhóm món (một khu của sa bàn), có thể kèm hướng nhìn riêng (az, el).
  // Khác cận cảnh (B.focus, tạm thời lúc tay đang làm): khung theo bước giữ nguyên tới khi bài học đổi. Bàn không gọi frame thì mọi thứ như cũ.
  // Màn hẹp không có bảng nổi nên stage.insets trống: bàn đang có khung theo bước thì dùng lề cố định (chừa thanh chế độ ở trên, thẻ phương trình ở dưới).
  const INS0 = { l: 0, r: 0, t: 0.17, b: 0.15 }, insOf = (B) => stage.insets || (B && B.frame ? INS0 : null);
  /* BM_04 (mục 20, E18): khi đang cận cảnh theo dõi ống nghiệm cắm trong giá ống mà trong ống có mẩu rắn (đinh Fe, dây Cu…), hạ góc nâng máy quay xuống 8°
     nhìn xuyên qua khe hở giữa tấm đáy (0,025) và tấm trên (0,52) của giá gỗ để thấy trọn mẩu rắn và lớp kim loại phủ (vessel.coat); hết cận cảnh tự nâng về góc bàn */
  const coMauTrongGia = (B) => !!(B && B.focus && B.focus.ids.some((id) => {
    const v = B.vessel[id], it = v && v.item;
    if (!v || !it || it.kind !== 'tube' || !v.solids.visible || !v.solids.children.length) return false;
    if (it.obj.position.distanceToSquared(it.home) > 0.0025) return false;
    return Object.values(B.items).some((r) => r.kind === 'rack' && r.obj.visible && Math.abs(r.obj.position.x - it.obj.position.x) < 0.85 && Math.abs(r.obj.position.z - it.obj.position.z) < 0.45);
  }));
  const fitBase = (B) => { const v = B.solo ? B.viewSolo : B.view, out = B.frame && B.frame.view ? { ...v, ...B.frame.view } : v; return coMauTrongGia(B) ? { ...out, el: Math.min(out.el ?? 25, 8) } : out; };
  const fitSig = (id, B) => { const i = stage.insets || {}; return [host.clientWidth, host.clientHeight, i.l, i.r, i.t, i.b].map((v) => (+v || 0).toFixed(4)).join('|') + '|' + id + '|' + (B.solo || ''); };
  function fitPoints(B) { // góc hộp bao (toạ độ phòng) của mọi món đang hiện; đo lại mỗi 0,3 giây, đứng yên khi tay đang cầm món di chuyển
    const F = B.focus, FR = !F && B.frame ? B.frame : null, ruaMo = daXongLuot(B) || !!B.rinsing, usedAll = B.lop ? monDung(B.d, B.off, ruaMo) : null;
    const ruaDung = ruaMo || !!(usedAll && Object.values(B.items).some((it) => it.obj.visible && it.spec.tram === 'rua' && usedAll.has(it.id)));
    const key = B.id + '|' + (B.solo || '') + '|' + (F ? F.key : 0) + '|' + (FR ? FR.key : 0) + '|' + (ruaDung ? 'r' : ''); /* E34: vào rửa thì khung đổi ngay (kể cả đang có động tác) */ // F: cụm cận cảnh đang thao tác (setFocus): chỉ canh theo các món đó
    if (key === FIT.key && FIT.pts.length && (FIT.age < 0.3 || B.seq.busy() || (F && !B.seq.busy() && FIT.age < 0.3))) return;
    FIT.key = key; FIT.age = 0; const pts = FIT.pts = [];
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    /* 05/12 (E11, LOGIC_FINAL 5.22 cho 3D) + BM_04 (mục 2, 3, 4, 23): món chính được ưu tiên khung.
       - Khung thấp (Hv < 480 px) hoặc bàn không có kệ KE (12-01 pin_chanh, 12-35 bước 3 Sát hạch): cụm rửa chưa dùng ra ngoài khung, ưu tiên món chính của bài. */
    const insF = insOf(B) || { l: 0, r: 0, t: 0, b: 0 }, HvF = host.clientHeight > 0 ? host.clientHeight * Math.max(0.1, 1 - (insF.t || 0) - (insF.b || 0)) : 600;
    const XwF = host.clientWidth > 0 ? Math.max(100, host.clientWidth - Math.max((insF.l || 0) * host.clientWidth + FIT_X, 22) - Math.max((insF.r || 0) * host.clientWidth + FIT_X, 22)) : 800;
    const thap = B.lop && !F && !FR && host.clientHeight > 0 && HvF < 480;
    const coKe = B.lop && Object.values(B.items).some((it) => it.obj.visible && it.kind === 'ke');
    let topBai = 0, topRua = 0, xAll0 = Infinity, xAll1 = -Infinity, yD0 = Infinity, yD1 = -Infinity;
    if (B.lop && !F && !FR && !ruaDung) {
      const d0 = Object.values(B.items).filter((it) => it.obj.visible && usedAll && usedAll.has(it.id));
      const dSet = new Set(d0.concat(Object.values(B.items).filter((g) => g.obj.visible && (!usedAll || !usedAll.has(g.id)) && ['rack', 'clamp', 'stand'].includes(g.kind) && g.spec.tram && d0.some((q) => laMonChinh(q.spec) && q.spec.tram === g.spec.tram))).map((it) => it.id));
      Object.values(B.items).forEach((it) => {
        if (!it.obj.visible) return; const p = it.obj.getWorldPosition(V3()), isD = dSet.has(it.id);
        partBoxes(it).forEach(([a, b]) => {
          xAll0 = Math.min(xAll0, p.x + a.x); xAll1 = Math.max(xAll1, p.x + b.x);
          if (isD) { yD0 = Math.min(yD0, p.y + a.y); yD1 = Math.max(yD1, p.y + b.y); }
          if (it.spec.tram === 'rua') topRua = Math.max(topRua, p.y + b.y); else topBai = Math.max(topBai, p.y + b.y);
        });
      });
    }
    const rongEp = !coKe && yD1 > yD0 && xAll1 > xAll0 && ((yD1 - yD0) / (xAll1 - xAll0)) * (XwF / HvF) < 0.42;
    const boRua = B.lop && !F && !FR && !ruaDung && !E34_TAT && (thap || rongEp || (!coKe && topBai > 0 && topBai < topRua) || (topBai > 0 && topRua > topBai * 1.2));
    FIT.thap = thap; const puPts = FIT.pu = [], banPts = FIT.ban = [], kePts = FIT.keDung = [];
    const usedFit = thap ? usedAll : null, pu0 = thap ? Object.values(B.items).filter((it) => it.obj.visible && usedFit.has(it.id) && laMonChinh(it.spec) && it.kind !== 'buret') : [];
    FIT.puNong = pu0.length > 0 && pu0.every((it) => ['bowl', 'trough', 'dish'].includes(it.kind));
    const puSet = thap ? new Set(pu0.concat(Object.values(B.items).filter((g) => g.obj.visible && !usedFit.has(g.id) && ['rack', 'clamp', 'stand'].includes(g.kind) && g.spec.tram && pu0.some((q) => q.spec.tram === g.spec.tram))).map((it) => it.id)) : null;
    let capKe = -Infinity, nChaiDung = 0; if (thap) Object.values(B.items).forEach((it) => { if (!it.obj.visible || it.tang !== 'T3') return; if (usedFit.has(it.id)) nChaiDung++; const p = it.obj.getWorldPosition(V3()); partBoxes(it).forEach(([, b]) => { capKe = Math.max(capKe, p.y + b.y + 0.08); }); });
    Object.values(B.items).forEach((it) => {
      if (!it.obj.visible || (F && !F.ids.includes(it.id)) || (FR && !FR.ids.includes(it.id))) return;
      if (boRua && it.spec.tram === 'rua') return; /* E34 + BM_04 (mục 2, 23): cụm rửa chưa dùng ra ngoài khung (&e34=0 xem cách cũ) */
      const p = it.obj.getWorldPosition(V3()); pts.push(p);
      const ke = thap && it.kind === 'ke' && capKe > -Infinity, chau = thap && it.kind === 'sink' && it.spec.tram === 'rua', tu = thap && it.kind === 'hood';
      const inPu = puSet && puSet.has(it.id), chaiDung = thap && it.tang === 'T3' && usedFit.has(it.id), inBan = thap && it.tang !== 'T3' && it.kind !== 'ke' && it.kind !== 'hood' && !(it.spec.tram === 'rua' && (it.kind === 'sink' || !B.rinsing));
      partBoxes(it).forEach(([a, b]) => {
        const bx = chau ? a.x + 0.7 * (b.x - a.x) : b.x, cy = capKe - p.y, ay = ke ? Math.min(a.y, cy) : (chaiDung ? a.y - 0.12 : a.y), by = ke ? Math.min(b.y, cy) : tu ? Math.min(b.y, 2.65 - p.y) : (chaiDung && nChaiDung >= 2 ? b.y + 0.02 : b.y);
        for (let i = 0; i < 8; i++) {
          const v = V3(p.x + (i & 1 ? bx : a.x), p.y + (i & 2 ? by : ay), p.z + (i & 4 ? b.z : a.z)); pts.push(v); if (inPu) puPts.push(v);
          if (inBan) banPts.push(v);
          if (chaiDung) kePts.push(V3(v.x, p.y + (i & 2 ? b.y - (FIT.puNong ? 0.22 : 0) : a.y - 0.08), v.z));
        }
      });
    });
    if (F) F.extra.forEach((p) => pts.push(p.clone()));
    pts.forEach((p) => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); });
    const v = fitBase(B), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; FIT.ctr.set(cx, v.target[1], cz);
    FIT.ext = F || FR || B.lop ? [] : [V3(cx, v.target[1] - v.h / 2, cz), V3(cx, v.target[1] + v.h / 2, cz)]; /* bàn theo lớp: khung theo đúng hộp các món, không theo chiều cao khung đặt tay (B6) */ // chiều cao khung theo giáo án: chỉ tính cho chiều dọc (cận cảnh thì chỉ theo cụm món)
  }
  // Giải vị trí máy quay cho hướng nhìn và ống kính của cam: gần nhất mà mọi điểm vẫn nằm trong phần cảnh không bị che, bộ dụng cụ nằm giữa phần đó.
  function fitSolve(cam) {
    const w = host.clientWidth, h = host.clientHeight, B0 = active && benches[active], ins = insOf(B0); if (!w || !h || !ins || !FIT.pts.length) return null;
    const Hv = h * Math.max(0.1, 1 - ins.t - ins.b), thap = !!(FIT.thap && Hv < 480), fitT = thap ? 3 : FIT_T, fitB = thap ? 2 : FIT_B; /* BM_01 + BM_03: khung thấp không tốn 44 px lề chết phía trên, vừa giữ lọ kệ đang dùng vừa đạt B6 ≥ 0,23 */
    const e = cam.projectionMatrix.elements, q = cam.quaternion, r = V3(1, 0, 0).applyQuaternion(q), u = V3(0, 1, 0).applyQuaternion(q), f = V3(0, 0, -1).applyQuaternion(q);
    let X0 = Math.max(ins.l * w + FIT_X, 22), X1 = w - Math.max(ins.r * w + FIT_X, 22), Y0 = ins.t * h + fitT, Y1 = h - ins.b * h - fitB; // không có bảng bên cạnh (ba cột) vẫn chừa 22 px tới mép cảnh
    if (B0 && B0.focus) { /* BM_06 (M16a): đang cận cảnh 3D thì nâng biên đáy tránh tấm nổi .mx-so / .lk-toast đang hiện ở đáy sân khấu */
      const hr = host.getBoundingClientRect();
      host.querySelectorAll('.mx-so:not([hidden]), .lk-toast:not([hidden])').forEach((el) => {
        if (!el.offsetWidth || el.closest('[hidden]')) return;
        const r0 = el.getBoundingClientRect(), topUi = r0.top - hr.top - 8;
        if (topUi > h * 0.45 && topUi - Y0 >= h * 0.42) Y1 = Math.min(Y1, topUi);
      });
    }
    const A = (2 * X0 / w - 1 + e[8]) / e[0], Bq = (2 * X1 / w - 1 + e[8]) / e[0], C = (1 - 2 * Y1 / h + e[9]) / e[5], D = (1 - 2 * Y0 / h + e[9]) / e[5]; // mép trái, phải, dưới, trên tính theo tang góc nhìn
    if (Bq - A < 0.02 || D - C < 0.02) return null;
    let MA = Infinity, MB = -Infinity, MC = Infinity, MD = -Infinity;
    const each = (p, side) => { const xr = p.dot(r), xu = p.dot(u), xf = p.dot(f); if (side) { MA = Math.min(MA, xr - A * xf); MB = Math.max(MB, xr - Bq * xf); } MC = Math.min(MC, xu - C * xf); MD = Math.max(MD, xu - D * xf); };
    FIT.pts.forEach((p) => each(p, true)); FIT.ext.forEach((p) => each(p, false));
    let pf = Math.min((MA - MB) / (Bq - A), (MC - MD) / (D - C)), pr = (MB + Bq * pf + MA + A * pf) / 2, uLo = MD + D * pf, uHi = MC + C * pf;
    /* bàn theo lớp: chỗ dư theo chiều dọc dồn 70 % xuống mặt bàn phía trước như 2D (drawBenchLop), phía trên không trống quá 30 % (B6; bàn 1 rộng nhất trống 30–31 % khi canh giữa). 03/12 */
    let pu = B0 && B0.lop ? uLo + 0.3 * (uHi - uLo) : (uLo + uHi) / 2;
    /* BM_01 (mục 4, "món chính ưu tiên khung" cho 3D khi thap): bình phản ứng thấp (cell, cốc, chậu) đứng cạnh kệ cao ở khung < 480 px nếu kpu < 0,248 thì đưa máy quay
       gần hơn vừa đủ để cụm bình đạt ≈ 0,248 vùng vẽ (B6 ≥ 0,23), vẫn giữ trọn mọi món mặt bàn (bình, nguồn, đồng hồ, cân) trong [X0..X1] × [Y0..Y1] */
    if (thap && FIT.pu && FIT.pu.length) {
      const kpuOf = (pfV, puV) => {
        let lo = Infinity, hi = -Infinity, xlo = Infinity, xhi = -Infinity;
        FIT.pu.forEach((p) => { const z = p.dot(f) - pfV; if (z > 0.2) { const t = (p.dot(u) - puV) / z, tx = (p.dot(r) - pr) / z; lo = Math.min(lo, t); hi = Math.max(hi, t); xlo = Math.min(xlo, tx); xhi = Math.max(xhi, tx); } });
        if (!(hi > lo)) return 1;
        const kh = ((hi - lo) * e[5] * h * 0.5) / Hv;
        return FIT.puNong && xhi > xlo ? Math.max(kh, ((xhi - xlo) * e[0] * w * 0.5) / Hv) : kh;
      };
      const k0 = kpuOf(pf, pu), kTarget = FIT.puNong ? 0.274 : 0.258, kMinGoal = FIT.puNong ? 0.264 : 0.242;
      if (k0 < kTarget) {
        const xfPu = FIT.pu.reduce((s, p) => s + p.dot(f), 0) / FIT.pu.length, sc = Math.min(1.52, kTarget / Math.max(0.05, k0));
        const Y1b = Math.min(h - 4, Y1 + (FIT.puNong ? 14 : 4)), Cb = (1 - 2 * Y1b / h + e[9]) / e[5];
        let bMA = Infinity, bMB = -Infinity, bMC = Infinity, bMD = -Infinity;
        (FIT.ban && FIT.ban.length ? FIT.ban : FIT.pu).forEach((p) => { const xr = p.dot(r), xu = p.dot(u), xf = p.dot(f); bMA = Math.min(bMA, xr - A * xf); bMB = Math.max(bMB, xr - Bq * xf); bMC = Math.min(bMC, xu - Cb * xf); bMD = Math.max(bMD, xu - D * xf); });
        (FIT.keDung || []).forEach((p) => { const xr = p.dot(r), xf = p.dot(f); bMA = Math.min(bMA, xr - A * xf); bMB = Math.max(bMB, xr - Bq * xf); });
        const giaiKe = (yTopPx) => {
          const DTop = (1 - 2 * yTopPx / h + e[9]) / e[5]; let kMD = -Infinity;
          (FIT.keDung || []).forEach((p) => { kMD = Math.max(kMD, p.dot(u) - DTop * p.dot(f)); });
          const pfKe = kMD > -Infinity && DTop - Cb > 0.02 ? (bMC - kMD) / (DTop - Cb) : Infinity;
          const pfMax = Math.min((bMA - bMB) / (Bq - A), (bMC - bMD) / (D - Cb), pfKe), pf1 = Math.min(xfPu - (xfPu - pf) / sc, pfMax);
          const uTopAll = MD + D * pf1, uBotBan = bMC + Cb * pf1, uTopBan = bMD + D * pf1, uTopKe = kMD > -Infinity ? Math.max(uTopBan, kMD + DTop * pf1) : uTopBan;
          const pu1 = uBotBan >= uTopAll ? uTopAll + 0.2 * (uBotBan - uTopAll) : uTopKe + 0.25 * Math.max(0, uBotBan - uTopKe);
          return { pf1, pu1, k1: pf1 > pf ? kpuOf(pf1, pu1) : k0 };
        };
        /* BM_06 (M13a): ưu tiên giữ trọn đỉnh chai kệ dưới dải .mx-chip (ins.t * h + 2) nếu bình phản ứng vẫn đạt ≥ kMinGoal (B6 ≥ 0,23); chỉ khi chưa đủ mới nới dần trần lên trên */
        const ySafe = Math.max(2, ins.t * h + 2);
        let sol = giaiKe(ySafe);
        if (sol.k1 < kMinGoal && ySafe > 3) {
          for (const fY of [0.65, 0.35, 0]) { const s2 = giaiKe(Math.max(2, Math.round(ySafe * fY))); if (s2.k1 > sol.k1) sol = s2; if (sol.k1 >= kMinGoal) break; }
        }
        if (sol.pf1 > pf) {
          pf = sol.pf1; pu = sol.pu1;
          const rLoA = MB + Bq * pf, rHiA = MA + A * pf, rLoB = bMB + Bq * pf, rHiB = bMA + A * pf;
          pr = rHiA >= rLoA ? (rLoA + rHiA) / 2 : (rLoB + rHiB) / 2;
        }
      }
    }
    const pos = r.multiplyScalar(pr).addScaledVector(u, pu).addScaledVector(f, pf);
    return { pos, f, depth: FIT.ctr.dot(f) - pf }; // depth: từ máy quay tới giữa bộ dụng cụ, dọc theo hướng nhìn (tâm xoay đặt ở đó)
  }
  // Khung chuẩn của một bàn, đưa cho stage.focus: cùng hướng nhìn với giáo án, nhưng tâm và khoảng cách lấy từ lời giải ở trên.
  // Khung tự canh và cận cảnh chạy ở màn rộng (từ 900 px). Bàn khai closeup thì chạy cả ở màn hẹp: lúc nhỏ giọt, lúc phản ứng máy quay vẫn tới gần ống
  // (chủ 27/11 xem ở khung 850 px: "sao lúc xảy ra phản ứng k mô tả hay zoom gần vào nhỉ"). Bàn không khai closeup giữ nguyên cách cũ.
  // 02/12: khung MIX có tấm nổi ở CẢ màn hẹp, nên hễ sân khấu có vùng chừa đo thật (shell/labui.js gắn stage.insets) thì phải tự canh.
  // Trước đó chỉ canh từ 900 px, nên ở 850 px màn nào không khai khung riêng vẫn dùng khung đặt tay của giáo án và món chui xuống dưới thẻ phương trình.
  const fitOK = (B) => WIDE.matches || !!stage.insets || !!(B && (B.d.closeup || B.frame));
  function fitView(B) {
    const base = fitBase(B), w = host.clientWidth, h = host.clientHeight, real = stage.insets, ins = insOf(B);
    if (!fitOK(B) || !ins || !w || !h) return base;
    FIT.age = 9; fitPoints(B); FIT.elCur = base.el ?? 16;
    const c = FIT.cam, az = D2R(base.az || 0), el = D2R(FIT.elCur), cyv = base.cy ?? 0.5;
    c.fov = base.fov || 28; c.aspect = w / h;
    const ox = real ? ((ins.r - ins.l) / 2) * w : 0, oy = real ? (0.5 - ins.t - (1 - ins.t - ins.b) * cyv) * h : 0; // cùng cách dời tâm chiếu với stage.js (applyInsets); màn hẹp không dời
    if (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5) c.setViewOffset(w, h, ox, oy, w, h); else c.clearViewOffset();
    c.updateProjectionMatrix(); c.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); c.up.set(0, 1, 0); c.lookAt(0, 0, 0);
    const s = fitSolve(c); if (!s || !(s.depth > 0.5)) return base;
    const d = s.depth, T = s.pos.clone().addScaledVector(s.f, d), t = Math.tan(D2R(c.fov / 2)), fw = Math.max(0.2, 1 - ins.l - ins.r);
    FIT.ref = d;
    return { ...base, target: [T.x, T.y, T.z], w: (2 * d * t * c.aspect * fw) / 1.04, h: 0.001, maxDist: Math.max(base.maxDist || 16.5, d * 1.3) }; // w chọn sao cho stage.js (solve) ra đúng khoảng cách d
  }
  const zoomNow = () => (active && fitOK(benches[active]) && FIT.ref ? (FIT.on ? 1 : stage.camera.position.distanceTo(CTRL.target) / FIT.ref) : stage.zoom()); // 1 = đúng khung chuẩn, lớn hơn 1 = đã lùi ra
  CTRL.addEventListener('start', () => { FIT.moved = true; FIT.pend = 0; FIT.drag = true; FIT.g = null; });
  CTRL.addEventListener('end', () => { FIT.drag = false; FIT.hold = 0.45; });
  host.addEventListener('wheel', () => { FIT.on = false; }, { passive: true, capture: true });
  let fitTouch = 0; // số ngón tay đang đặt trên cảnh: từ hai ngón là dời hoặc phóng
  host.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') fitTouch++;
    if (!panAtAnyZoom && (dragPan || e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey || fitTouch > 1)) FIT.on = false;
  }, { capture: true });
  if (panAtAnyZoom) {
    // Wait for a camera drag. Clicking a bench label or handling the pipette still allows automatic close-ups.
    stage.renderer.domElement.addEventListener('pointermove', e => {
      if (e.buttons && (e.movementX || e.movementY)) FIT.on = false;
    });
  }
  ['pointerup', 'pointercancel'].forEach((n) => window.addEventListener(n, (e) => { if (e.pointerType === 'touch') fitTouch = Math.max(0, fitTouch - 1); }));
  function fitUpdate(dt) {
    const B = active && benches[active]; if (!B || !fitOK(B) || !insOf(B)) return;
    const cam = stage.camera, sig = fitSig(active, B), mv = cam.position.distanceTo(FIT.last); FIT.last.copy(cam.position); FIT.age += dt;
    // Bảng thu gọn, cửa sổ đổi cỡ, đổi chế độ một bình: khung chuẩn cũ không còn đúng. Chưa ai đụng vào máy quay thì lia tới khung chuẩn mới.
    if (sig !== FIT.sig) { FIT.sig = sig; if (!FIT.moved && FIT.on) { stage.focus(fitView(B)); FIT.pend = 3; return; } }
    if (FIT.pend > 0) { FIT.pend -= dt; if (FIT.pend < 2.8 && mv < 1e-5) FIT.pend = 0; return; } // stage.js đang tự lia tới khung chuẩn: chờ tới nơi
    if (!FIT.on) return;
    if (FIT.drag) return;
    if (FIT.hold > 0) { FIT.hold -= dt; if (FIT.hold > 0) return; glide(0.5); }
    fitPoints(B);
    let camSolve = cam;
    if (!FIT.moved) { /* BM_04 (mục 20, E18): hướng góc nâng el đổi theo cận cảnh mẩu rắn trên giá thì giải trên camera hướng mới và lia mượt */
      const base = fitBase(B), elGoal = base.el ?? 16, w = host.clientWidth, h = host.clientHeight, real = stage.insets, ins = insOf(B);
      if (FIT.elCur !== undefined && Math.abs(elGoal - FIT.elCur) > 0.2) { FIT.elCur = elGoal; glide(0.75); }
      if (FIT.elCur !== undefined && w && h && ins && (Math.abs(elGoal - ((B.solo ? B.viewSolo : B.view).el ?? 16)) > 0.2 || FIT.g)) {
        const c = FIT.cam, az = D2R(base.az || 0), el = D2R(elGoal), cyv = base.cy ?? 0.5;
        c.fov = base.fov || 28; c.aspect = w / h;
        const ox = real ? ((ins.r - ins.l) / 2) * w : 0, oy = real ? (0.5 - ins.t - (1 - ins.t - ins.b) * cyv) * h : 0;
        if (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5) c.setViewOffset(w, h, ox, oy, w, h); else c.clearViewOffset();
        c.updateProjectionMatrix(); c.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); c.up.set(0, 1, 0); c.lookAt(0, 0, 0);
        camSolve = c;
      }
    }
    const s = fitSolve(camSolve); if (!s) return;
    if (FIT.slow > 0) FIT.slow -= dt; // vào hoặc ra cận cảnh: lia chậm hơn để mắt theo kịp
    const d = clamp(s.depth, CTRL.minDistance * 1.02, CTRL.maxDistance * 0.98), T = TMPV.copy(s.pos).addScaledVector(s.f, d), k = Math.min(1, dt * (FIT.slow > 0 ? 2.6 : 8));
    if (FIT.g) { const g = FIT.g; g.u = Math.min(1, g.u + dt / g.dur); const e = g.u < 0.5 ? 2 * g.u * g.u : 1 - Math.pow(-2 * g.u + 2, 2) / 2;
      cam.position.lerpVectors(g.p, s.pos, e); CTRL.target.lerpVectors(g.t, T, e); FIT.last.copy(cam.position); if (g.u >= 1) FIT.g = null; }
    else if (cam.position.distanceToSquared(s.pos) > 1e-8 || CTRL.target.distanceToSquared(T) > 1e-8) { cam.position.lerp(s.pos, k); CTRL.target.lerp(T, k); FIT.last.copy(cam.position); }
    FIT.ref = d;
  }

  const VIEWS = { all: { swing: 38, elMin: 8, elMax: 62, ...M3.overview } };
  list.forEach((B) => { VIEWS[B.id] = B.view; });
  syncScene();

  const api = {
    stage, benches, CABINET,
    view: (id, immediate) => {
      const B = benches[id]; FIT.on = !!B; FIT.moved = false; FIT.pend = B && !immediate ? 3 : 0;
      const v = B ? fitView(B) : VIEWS.all; if (B) FIT.sig = fitSig(id, B);
      stage.focus(v, immediate);
    },
    // Khung theo bước: ids = các món khung chuẩn phải ôm trọn (null = cả bàn), view = { az, el } nếu bước cần hướng nhìn riêng. Gọi xong thì gọi view(bid) để máy quay lia tới.
    frame(bid, ids, view) { const B = benches[bid]; if (!B) return; const k = ids && ids.filter((id) => B.items[id]); B.frame = k && k.length ? { ids: k, view: view || null, key: (B.frameN = (B.frameN || 0) + 1) } : null; FIT.age = 9; },
    // Tới gần một bàn (id) hoặc về toàn cảnh (null). Rời bàn nào thì động tác đang dở của bàn đó được làm xong ngay.
    setActive(id) { if (active && active !== id && benches[active]) benches[active].seq.flush(); active = id && benches[id] ? id : null; zoomGoal = null; if (!active) FIT.on = false; camMode(); syncScene(); },
    // THANH MỨC ZOOM: 100% = khung chuẩn của bàn (hoặc của cả phòng). zoomBy(1.35) = tới gần hơn một nấc, zoomBy(1 / 1.35) = lùi ra một nấc; trong giới hạn của khung đang xem.
    zoomPct: () => Math.round(100 / zoomNow() / 5) * 5,
    zoomBy(f) { const d = zoomGoal ?? stage.camera.position.distanceTo(CTRL.target); CTRL.dispatchEvent({ type: 'start' }); FIT.on = false; zoomGoal = clamp(d / f, CTRL.minDistance, CTRL.maxDistance); },
    zoomReset() { zoomGoal = null; stage.resetView(); },
    dragMode: () => (dragPan ? 'pan' : 'rotate'), // kéo chuột lúc này dời khung hay xoay
    active: () => active,
    setNames(on, focus = false) { names = on; tagFocus = !!focus; syncScene(); }, // focus = true: thẻ tên theo việc (xem focusSet)
    setHands(on, msg = '') { hands = on; handsMsg = msg; syncScene(); }, // on = false: chỉ xem, chạm vào món thì hiện lời msg
    on(name, f) { cb[name] = f; }, // 'change' (bàn đổi trạng thái), 'say' (lời nhắc), 'pick' (chạm một bàn), 'done' (một lần chạy xong: id bàn, dòng kết quả)
    hand: (bid, itemId) => hand(benches[bid], itemId),
    // Nút sinh đôi: làm việc sid của bàn bid (k = số thứ tự lựa chọn nếu có)
    act(bid, sid, k) {
      const B = benches[bid], s = B.d.steps.find((x) => x.id === sid); if (!s) return false;
      if (active !== bid || !hands) return false;
      { const o = s.options && pickOpt(B, s, k); if (o && can(B, s) && optOff(B, s, o)) { say(`"${o.label}" đã gán ở việc khác. Mỗi nhãn chỉ gán một lần.`); return false; } }
      const g = s.guard && can(B, s) && s.guard(B, pickOpt(B, s, s.range ? undefined : k) || optsOf(s)[0]); if (g) { say(g); return false; } // giáo án chặn việc: chỉ nói lời của giáo án
      B.chan = null; if (act(B, s, pickOpt(B, s, s.range ? undefined : k))) return true;
      if (B.chan) return false; /* G2.3: bộ máy đã nói lý do chặn (mạch hở) */
      if (!B.seq.busy()) { const n = nextStep(B); say(B.run ? 'Thí nghiệm đã chạy. Rửa dụng cụ rồi mới làm lại được.' : n && n !== s ? `Làm việc này trước: ${n.label}.` : `Việc "${s.label}" đã làm.`); }
      return false;
    },
    rinse: (bid, instant) => rinse(benches[bid], instant),
    reset(bid) { const B = benches[bid]; B.seq.flush(); reset(B); syncScene(); emit(B); },
    // Đặt sẵn bàn: làm ngay (không hoạt cảnh) một số việc đầu. todo = [[id việc, số thứ tự lựa chọn], ...]
    preset(bid, todo) { const B = benches[bid]; B.seq.flush(); reset(B); todo.forEach(([sid, k]) => { if (sid === 'rinse') { reset(B); return; } const s = B.d.steps.find((x) => x.id === sid); if (!s) return; act(B, s, pickOpt(B, s, k), true); finishRun(B); }); B.focus = null; syncScene(); emit(B); }, // dựng lại trạng thái đã lưu thì không vào cận cảnh (cận cảnh chỉ dành cho lúc tay đang làm)
    /* DỰNG LẠI MỘT LƯỢT ĐÃ CHẠY (03/12, lỗi G1): level = mức của lượt (dòng kết quả đã lưu). Làm ngay mọi việc của bàn với đúng mức đó rồi chạy xong lần chạy,
       để màn xem lại (màn Giải thích) thấy bình, xi-lanh, đồng hồ, đồ thị đúng như lúc đo, không phải bàn trống. Việc tuỳ chọn chỉ làm khi lượt có mức khác mức của bài. */
    replay(bid, level) {
      const B = benches[bid]; if (!B || !level) return false; const ref = B.d.ref || {};
      const todo = B.d.steps.filter((s) => !B.off.has(s.id) && !(s.optional && (!s.var || level[s.var] == null || level[s.var] === ref[s.var])))
        .map((s) => [s.id, s.options ? Math.max(0, s.options.findIndex((o) => o.v === level[s.var])) : s.range ? level[s.var] : undefined]);
      api.preset(bid, todo); return true;
    },
    // Chế độ một bình: key = 'ref' | 'exp' | null. Món khai of khác key thì ẩn đi. Bàn được dọn sạch khi đổi chế độ.
    solo(bid, key) { const B = benches[bid]; B.seq.flush(); B.solo = key || null; Object.values(B.items).forEach((it) => { if (it.spec.of) it.obj.visible = !B.solo || it.spec.of === B.solo; }); reset(B); syncScene(); emit(B); },
    // Đặt con số cho một việc có lượng tự chọn (chưa làm gì trên bàn). Trả về con số sau khi làm tròn và chặn theo dụng cụ.
    setWant(bid, sid, v) { const B = benches[bid], s = B.d.steps.find((x) => x.id === sid); if (!s || !s.range || !Number.isFinite(v)) return s && s.range ? wantOf(B, s) : null; B.want[s.var] = snap(s.range, v); return B.want[s.var]; },
    // Chụp ảnh nhỏ của một bàn (hoặc toàn cảnh) ngay trong cảnh 3D, để làm THẺ HÌNH. crop = vùng an toàn (phần khung không bị thẻ che).
    // Máy quay nhảy tới khung của bàn, vẽ một khung hình, chép ra ảnh; nơi gọi tự đưa máy quay về chỗ cũ.
    snapshot(id, { l = 0, r = 0, t = 0, b = 0 } = {}, tw = 312, th = 198) {
      const B = benches[id]; stage.focus(B ? (B.solo ? B.viewSolo : B.view) : VIEWS.all, true); stage.renderOnce();
      const src = stage.renderer.domElement, W = src.width, H = src.height, sx = l * W, sy = t * H, sw = W * (1 - l - r), sh = H * (1 - t - b);
      let cw = sw, ch = (sw * th) / tw; if (ch > sh) { ch = sh; cw = (sh * tw) / th; }
      const c = document.createElement('canvas'); c.width = tw; c.height = th;
      c.getContext('2d').drawImage(src, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, 0, 0, tw, th);
      return c.toDataURL('image/jpeg', 0.86);
    },
    setup(bid, opts) { const B = benches[bid]; B.seq.flush(); B.opts = { ...(opts || {}) }; reset(B); syncScene(); emit(B); }, // tuỳ chọn bài học đặt cho bàn (ví dụ thứ tự ống ở bước Sát hạch), bàn về đầu
    enable(bid, sid, yes) { const B = benches[bid]; if (yes) B.off.delete(sid); else B.off.add(sid); syncRings(B); },
    // Trạng thái các việc của một bàn, để vẽ nút sinh đôi
    proc(bid) {
      const B = benches[bid], n = nextStep(B), busy = B.seq.busy();
      return {
        busy, run: B.run, level: B.level,
        steps: B.d.steps.filter((s) => !B.off.has(s.id)).map((s, i) => ({ id: s.id, n: i + 1, label: s.label, role: s.role, done: !!B.st[s.id], next: n === s && !busy, can: can(B, s),
          options: s.options ? s.options.map((o, k) => ({ k, label: o.label, on: !!B.st[s.id] && B.level[s.var] === o.v, off: optOff(B, s, o) })) : null,
          range: s.range ? { ...s.range, want: wantOf(B, s), ref: (B.d.ref || {})[s.var], value: B.st[s.id] ? B.level[s.var] : null } : null })),
        rinse: B.d.rinse ? { label: B.d.rinse.label || 'Rửa dụng cụ, làm lại', can: !busy && (!!B.run || Object.keys(B.st).length > 0), next: daXongLuot(B) && !busy } : null,
      };
    },
    // Số đo cho __kiemBoCuc (src/kiem/kiem_bo_cuc.js), cùng dạng với bộ máy 2D: hộp chiếu lên màn (CSS px) từng món đang hiện, chip đang hiện, vùng không bị tấm nổi che;
    // day / dinh = độ cao chân / đỉnh món (đơn vị bàn, theo chiều đứng). Bàn không khai lop: null.
    boCucDo() {
      const B = active && benches[active]; if (!B || !B.lop) return null;
      const w = host.clientWidth, h = host.clientHeight, ins = stage.insets || { l: 0, r: 0, t: 0, b: 0 }, hr = host.getBoundingClientRect();
      const used = monDung(B.d, B.off, daXongLuot(B) || !!B.rinsing), mon = [];
      const giaDo = (it) => (B.boCuc && it.kind === 'tube' && it.obj.position.distanceToSquared(it.home) <= 0.0025 ? Object.values(B.items).find((q) => q.kind === 'rack' && q.obj.visible && B.boCuc.cot[q.id] && B.boCuc.cot[q.id] === B.boCuc.cot[it.id]) || null : null);
      const lapLop = (it) => { let x = it.id, n = 0; while (B.lap07 && B.lap07[x] && B.items[B.lap07[x]] && n++ < 8) x = B.lap07[x]; return (x !== it.id && B.items[x].spec.lop) || it.spec.lop || null; };
      Object.values(B.items).forEach((it) => {
        if (!it.obj.visible) return;
        const p = it.obj.getWorldPosition(V3()); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, top = p.y;
        const lx = B.root.worldToLocal(p.clone()).x; let bx0 = Infinity, bx1 = -Infinity; /* bx0, bx1: bề ngang thật trên bàn (đơn vị bàn): B7 xét kệ trùm trạm trên mặt bàn, không theo hình chiếu phối cảnh (kệ ở mép sau lệch về giữa màn) */
        partBoxes(it).forEach(([a, b]) => { top = Math.max(top, p.y + b.y); bx0 = Math.min(bx0, lx + a.x); bx1 = Math.max(bx1, lx + b.x); const r = boxRect(p, a, b, w, h); if (!r) return; x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); });
        if (!(x1 > x0 && y1 > y0)) return;
        const gIt = giaDo(it), lopThuc = lapLop(it);
        mon.push({ id: it.id, kind: it.kind, binh: laBinh(it.spec), lop: lopThuc, tang: it.tang || 'T0', tram: it.spec.tram ?? null, gan: !!it.spec.in || it.kind === 'gasrig', gia: gIt ? gIt.id : null, /* BM_03: ống đang cắm giá đặt chip dưới đế giá như 2D (5.17); món đã assemble mang lớp của gốc lắp */ dung: used.has(it.id), coDinh: coDinh(it.spec, B.d), day: p.y, dinh: top, dangCam: it.obj.position.distanceTo(it.home) > 0.05, l: x0, t: y0, r: x1, b: y1, bx0, bx1 });
        /* B12 (FINAL 7b.1 G2 "đồ đọc số"): lớp của món (món gắn theo lớp món chủ) và hộp MẶT SỐ chiếu lên màn (màn LCD nguồn, mặt kim vôn kế: userData.matSo) */
        const q = mon[mon.length - 1], hostSp = it.spec.in && B.items[it.spec.in] && B.items[it.spec.in].spec; q.lopVe = lopThuc || (hostSp && hostSp.lop) || 'giua';
        const ms = it.obj.userData.matSo && it.obj.userData.matSo();
        if (ms && ms.visible) { const bb = new THREE.Box3().setFromObject(ms), r = bb.isEmpty() ? null : boxRect(V3(), bb.min, bb.max, w, h); if (r) Object.assign(q, { mat: { l: r[0], t: r[1], r: r[2], b: r[3] }, camMat: bb.getCenter(V3()).distanceTo(stage.camera.position) }); }
        q.cam = p.distanceTo(stage.camera.position); /* khoảng cách tới máy quay: món đứng trước mặt số mới che được (B12 ở 3D) */
      });
      const tren = mon.filter((q) => !q.gan), cao = Math.max(...tren.map((q) => q.dinh)) - Math.min(...tren.map((q) => q.day));
      const chip = [], oTag = (el, ids, s) => { if (!el || el.style.display === 'none' || !el.offsetWidth || !/translate\(/.test(el.style.transform)) return; /* chip chưa được đặt (chưa có translate, nằm ở góc 1,1): chưa đo */ const r = el.getBoundingClientRect(); chip.push({ s, ids, l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top }); };
      const txtOf = (el, fb) => { const sp = el && el.querySelector('span'); return (sp && sp.textContent) || fb; }; /* BM_03 (mục 6): đọc đúng chữ đang hiện trên .lk-tag thay vì spec.tag tĩnh */
      B.tags.forEach(([, itemId]) => oTag(B.tagEls[itemId], [itemId], txtOf(B.tagEls[itemId], B.items[itemId].spec.tag)));
      B.keTags.forEach(([, ids, el, text]) => oTag(el, ids, txtOf(el, text)));
      /* canh: cụm đang cận cảnh (H1, H2; null = khung cả bàn); toi: máy quay đã tới khung cận cảnh (không còn lia) */
      return { mode: '3d', ban: B.id, vung: { l: ins.l * w, t: ins.t * h, r: w - ins.r * w, b: h - ins.b * h }, rot: !!B.stream.visible || B.seq.busy(), cao, mon, chip, canh: B.focus ? B.focus.ids.slice() : null, toi: !FIT.g && FIT.slow <= 0,
        /* B9 (E37): hình B thì 3D phải đứng trước nền giống 2D (tường, gạch, bàn đá, tủ dưới), phòng ảnh cũ ẩn; tủ hút (nếu có) là tủ chuẩn chất liệu (E36) */
        nen: { hinhB: PHONG_THUC && !PHONG_MOI, coNenB: !!(B.nenB && B.nenB.visible), phongAn: !room.visible, denB: denDangB /* E39 */, tuHut: Object.values(B.items).some((it) => it.kind === 'hood') ? Object.values(B.items).some((it) => it.kind === 'hood' && it.obj.userData.chuan === true) : null } };
    },
    update(dt) {
      if (PHONG_MOI && (pmT += dt) > 0.4) { pmT = 0; list.forEach((B) => { apPhongCach(B.g); apPhongCach(B.root); }); } /* món dựng lại giữa chừng (kệ, ống thêm) cũng được tô + viền */
      if (active && tagFocus && benches[active].d.tagFocus && (tagT += dt) > 0.25) { tagT = 0; const B0 = benches[active], fs0 = focusSet(B0), coThe = fs0 && B0.tags.some(([, itemId]) => B0.items[itemId].obj.visible && fs0.has(itemId)), k = fs0 ? (coThe ? '1:' : '0:') + [...fs0].sort().join() : ''; if (k !== B0.tagKey) syncTags(B0); } // việc kế tiếp đổi thì đổi theo bộ thẻ đang hiện
      // Máy quay ở một bàn: tâm nhìn (dời bằng Shift + kéo, kéo chuột phải, hai ngón, hoặc cuộn vào chỗ con trỏ) không rời khỏi bàn đang xem
      /* 7b.2 (06/12, TK2): cận cảnh THEO ĐIỂM (setFocus có extra: đọc vạch buret, mặt khum cao tới 55 cm) thì không kẹp tâm nhìn. Tâm nhìn của cận cảnh đặt trên tia nhìn,
         cách máy quay ≥ minDistance nên nằm sau bàn; kẹp vào hộp bàn (y ≤ 3,4; z ± 3) dời cả máy quay lùi, xuống: mặt khum dạt lên mép trên (850: ra khỏi khung).
         Hết cận cảnh thì chưa kẹp lại ngay (máy quay giật): chờ khung tự canh lia tâm nhìn về trong hộp rồi mới kẹp như cũ (FIT.diem). Bài cũ không dùng extra nên không đổi. */
      const theoDiem = !!(active && FIT.on && benches[active].focus);
      if (theoDiem) FIT.diem = true;
      if (active) {
        const t = CTRL.target, v = benches[active].view.target, isl = benches[active].d.island !== false, hx = benches[active].hx || (isl ? 3.3 : 5.5), hz = benches[active].hx ? 3 : isl ? 1.8 : 0.6, /* bàn theo lớp sâu 6: tâm nhìn tới mép sau (bồn, kệ) */ y0 = isl ? 0.15 : v[1] - 3.2, y1 = isl ? 3.4 : v[1] + 3.2;
        const nx = clamp(t.x, v[0] - hx, v[0] + hx), ny = clamp(t.y, y0, y1), nz = clamp(t.z, v[2] - hz, v[2] + hz), ra = nx !== t.x || ny !== t.y || nz !== t.z;
        if (FIT.diem) { if (!theoDiem && (!ra || !FIT.on)) FIT.diem = false; /* BM_06 (M13b): suốt lúc máy quay tự canh cận cảnh (kể cả món thấp như bát sứ bowl) không kẹp CTRL.target chống lại fitUpdate; hết cận cảnh và lia về hộp bàn thì kẹp lại */ }
        else if (ra) { stage.camera.position.x += nx - t.x; stage.camera.position.y += ny - t.y; stage.camera.position.z += nz - t.z; t.set(nx, ny, nz); }
      }
      fitUpdate(dt); // khung tự canh: bộ dụng cụ của bàn đang xem nằm gọn giữa hai bảng nổi, xoay góc nào cũng vậy
      if (active && !panAtAnyZoom) { const z = 1 / zoomNow(); if (!dragPan && z >= 1.3) setDrag(true); else if (dragPan && z <= 1.1) setDrag(false); }
      if (zoomGoal != null) { // nút + và − của thanh mức zoom: máy quay trượt tới khoảng cách mới
        const cam = stage.camera, v = TMPV.copy(cam.position).sub(CTRL.target), d = v.length(), nd = Math.abs(zoomGoal - d) < 0.02 ? zoomGoal : d + (zoomGoal - d) * Math.min(1, dt * 10);
        cam.position.copy(CTRL.target).add(v.setLength(nd)); if (nd === zoomGoal) zoomGoal = null;
      }
      list.forEach((B) => {
        const was = B.seq.busy(); B.seq.tick(dt); if (was && !B.seq.busy()) { syncRings(B); FIT.key = ''; FIT.age = 9; }
        if (B.focus) { if (B.seq.busy() || (B.run && !B.run.done)) B.focusHold = B.d.closeupHold || 0.8; else if ((B.focusHold -= dt) <= 0) { B.focus = null; FIT.slow = 1.6; glide(); } } // xong thao tác (và lần chạy ngắn sau nó) thì lùi ra
        if (B.run && !B.run.done && !B.rinsing && !B.seq.busy()) {
          const sp = B.d.chem.speed; B.run.t += dt * (typeof sp === 'function' ? B.d.chem.speed(B) : sp || 1);
          const r = B.d.chem.frame(B, B.run.t);
          // TÍN HIỆU PHẢN ỨNG XONG của từng bình: nhãn của bình đổi sang màu "xong" + nháy, vòng sáng dưới bình nháy, và báo cho bài học
          B.run.marks.forEach((m) => { if (m.fired || B.run.t < m.at) return; m.fired = true; stage.setTag(B.id + '/' + m.tag, { done: true }); const el = B.tagEls[m.tag]; if (el) { el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); } if (m.ring) B.pulse[m.ring] = 2.4; syncRings(B); if (cb.mark) cb.mark(B.id, m); });
          if (r && r.done && r.end) { B.run = null; stirVe(B); emit(B); } // lần chạy kết thúc hẳn (ví dụ bàn tự khoá phễu khi khí thoát ra): làm tiếp được, không cần rửa
          else if (r && r.done) { B.run.done = true; B.run.row = B.d.chem.row ? B.d.chem.row(B) : null; dipVe(B); stirVe(B); emit(B); if (cb.done) cb.done(B.id, B.run.row); }
          stirTick(B, dt);
        }
        const pk = Object.keys(B.pulse); if (pk.length) { pk.forEach((id) => { B.pulse[id] -= dt; if (B.pulse[id] <= 0) delete B.pulse[id]; }); if (Object.keys(B.pulse).length !== pk.length) syncRings(B); }
        Object.entries(B.rings).forEach(([id, r]) => { const it = B.items[id], p = it.obj.position; if (it.ringOff) r.position.set(p.x + it.ringOff.x, p.y + it.ringOff.y, p.z + it.ringOff.z); else { r.position.x = p.x; r.position.z = p.z; } r.userData.update(dt); });
        const f = B.fade; if (f.k !== f.goal) { f.k += (f.goal - f.k) * Math.min(1, dt * 7); if (Math.abs(f.goal - f.k) < 0.01) f.k = f.goal; applyFade(B); }
      });
      updaters.forEach((f) => f(dt));
      avoidTags(dt);
      if (wallMats.length) { const goal = active ? (ROOM.dim ?? 0.72) : 1; if (Math.abs(goal - wallK) > 0.002) { wallK += (goal - wallK) * Math.min(1, dt * 5); wallMats.forEach((m) => m.color.setScalar(0.95 * wallK)); } }
    },
  };
  // "Về góc chuẩn" và bấm con số phần trăm: ở một bàn thì về khung chuẩn vừa giải lại (bộ dụng cụ có thể đã đổi từ lần lia trước), không dùng lại khung cũ.
  let warm = 0; stage.onFrame(() => { if (warm >= 0 && ++warm === 4) { warm = -1; stage.precompile(); } }); // sau vài khung đầu: biên dịch sẵn shader, kể cả món đang ẩn
  const reset0 = stage.resetView; stage.resetView = () => { if (active && fitOK(benches[active])) api.view(active); else reset0(); };
  return api;
}
