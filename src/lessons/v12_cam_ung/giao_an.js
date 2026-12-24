/* GIÁO ÁN bài PHY12-04 · Cảm ứng điện từ và máy phát điện xoay chiều (Vật lí 12 · Bài 16, liên quan Bài 17).
   BẢN 4 (24/12/2026): sa bàn Thuỷ điện Hoà Bình theo đủ phạm vi sa bàn của bài PHY12-04 bên STEMLabs (cửa van, mực hồ, số cặp cực, hoà lưới, công suất, 8 tổ máy),
   dựng trên khuôn sa bàn nhà máy của Hoá (kit/sa_ban_nha_may.js, kit/man_sa_ban.js). Chỉ có màn sa bàn 3D; Lab nguyên lí 2D chưa dựng.
   Tệp thuần dữ liệu. Số ở mo_hinh.js, nguồn ở facts.md. */
import { TOC_DO_TUA_BIN, TAN_SO_LUOI_HZ } from './mo_hinh.js';

export const meta = {
  id: 'v12_cam_ung', grade: 'Vật lí 12', layout: 'full',
  book: { code: 'PHY12-04', series: 'Kết nối tri thức', chapter: 3, chapterTitle: 'Từ trường', lesson: 16, lessonTitle: 'Từ thông. Hiện tượng cảm ứng điện từ', pages: '67–70', modes: ['3d'] },
  title: 'Vì sao rôto Thuỷ điện Hoà Bình có 48 cực?',
  mainQuestion: `Tua bin Hoà Bình chỉ quay hơn 2 vòng mỗi giây, nhưng điện lưới vẫn ${TAN_SO_LUOI_HZ} Hz. Bí mật nằm ở đâu?`,
  chain: [['Cửa van', 'nước làm quay tua bin'], ['Rôto', 'p cặp cực, n vòng/phút'], ['Tần số', 'f = p·n/60'], ['Hoà lưới', '50 Hz rồi mới phát công suất']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Sa bàn dựng theo bài PHY12-04 của STEMLabs (đối chiếu 24/12): bố trí đơn giản hoá, không theo tỉ lệ Nhà máy Thuỷ điện Hoà Bình; hình quay chậm hơn thật. Cột nước, lưu lượng, hiệu suất là số tính của bài, chưa kiểm với số của nhà máy. Số trang SGK 67–70 chưa đối chiếu sách in.',
};
export const BUOC = {
  short: 'Thuỷ điện Hoà Bình', bench: null, link: [1, 2],
  q: `Tua bin nước chỉ quay ${TOC_DO_TUA_BIN} vòng/phút. Làm thế nào để tổ máy phát ra dòng điện ${TAN_SO_LUOI_HZ} Hz và đưa điện lên lưới?`,
  todo: 'Dự đoán, rồi vận hành tổ máy 1: mở cửa van, đưa tần số về 50 Hz, thử rôto ít cặp cực, gài hoà lưới, tăng công suất; cuối cùng chạy cả 8 tổ máy và thử mùa khô.',
};
export const steps = [BUOC];
export const COT = ['tdVan', 'tdCuc', 'tdToc', 'tdTanSo', 'tdCongSuat'];
export const MIX = {
  tongKet: `Tần số dòng điện của máy phát: f = p·n/60, với p là số cặp cực của rôto, n là tốc độ quay tính bằng vòng/phút. Tua bin nước quay chậm (${TOC_DO_TUA_BIN} vòng/phút) nên rôto có 24 cặp cực, tức 48 cực, để ra đúng ${TAN_SO_LUOI_HZ} Hz. Chưa nối lưới, cửa van quyết định tốc độ quay; đã nối lưới, tốc độ bị lưới giữ, cửa van quyết định công suất P = η·ρ·g·Q·H.`,
  tu: [
    ['Tua bin', 'Bánh công tác nằm trong buồng xoắn đầy nước. Nước vào quanh vành, đẩy cánh quay rồi theo ống hút đi xuống, ra kênh xả.'], ['Rôto', 'Phần quay của máy phát, nối cùng trục với tua bin, mang các cực từ N và S xen kẽ. Ở máy phát lớn, cực từ là nam châm điện: cuộn dây quấn trên lõi thép, có dòng điện một chiều chạy qua.'], ['Stato', 'Phần đứng yên, mang các cuộn dây. Từ thông qua cuộn dây biến thiên thì trong cuộn dây có suất điện động cảm ứng.'],
    ['Cặp cực', 'Một cực N và một cực S cạnh nhau. Mỗi cặp cực đi qua một cuộn dây cho một chu kì của dòng điện.'], ['Tần số', 'Số chu kì trong một giây, đơn vị Hz.'],
    ['Cửa van', 'Cửa chặn ở đầu ống áp lực. Mở rộng hơn thì lưu lượng nước Q qua tua bin lớn hơn.'], ['Cột nước', 'Độ chênh H giữa mực nước hồ và mực nước hạ lưu. Hồ cạn thì H giảm, công suất giảm theo.'],
    ['Hoà lưới', 'Đóng máy cắt nối máy phát vào lưới điện. Chỉ đóng được khi tần số của máy phát bằng tần số lưới.'],
  ],
  parts: [
    { name: 'Vận dụng', sub: 'Tổ máy phát của nhà máy thuỷ điện', kind: 'rieng', scenes: [{ n: 'Thuỷ điện Hoà Bình', sub: 'Vận hành tổ máy 240 MW và hoà lưới', steps: [0], cot: COT, so: 'tdTanSo', kq: 'đã trả lời' }] },
  ],
};
