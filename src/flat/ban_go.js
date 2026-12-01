// MẶT BÀN GỖ SỒI dùng chung mọi bàn thí nghiệm 2D (chủ 30/11: "bàn thí nghiệm đặt trên bàn gỗ để tăng tính tương phản", rồi "Áp cho mọi bàn").
// Ảnh vân gỗ kho LAB-017 (`wood_bench`, lặp ngang liền mạch). Bàn = mặt trên (ép thấp, như nhìn hơi từ trên) + cạnh trước (tối hơn).
// Gỗ và mọi lớp màu phủ CÙNG một khung (x, y, w) để không lộ khúc sáng ở đầu; mép dưới là một nét sắc, không bóng mờ.
// Không import bench2d.js (bench2d dùng hàm này; nạp ảnh bằng await ở cấp tệp nên import vòng sẽ treo): ảnh truyền vào qua tham số `im`.
// Sơ đồ nhà máy, sa bàn (Ammonia, lò cao) đứng trên đất, không dùng bàn này.

/* c: ngữ cảnh vẽ · im: ảnh wood_bench (thiếu thì tô màu `nen`) · hTren: bề cao mặt trên · hTruoc: bề cao cạnh trước (có thể rất cao, ảnh lặp dọc)
   dai: bề ngang một ô vân (cùng đơn vị vẽ; nên ứng với ~90 cm thật) · net: độ dày nét sáng mép · toiTren: phủ tối thêm mặt trên (bàn có dung dịch đứng trên mặt gỗ) */
export function veBanGo(c, im, x, y, w, hTren, hTruoc, { dai = 420, net = 1.2, toiTren = 0, nen = '#d9dde2', day = true } = {}) {
  const H = hTren + hTruoc;
  if (!im) { c.fillStyle = nen; c.fillRect(x, y, w, H); return false; }
  const k = dai / im.width, ih = im.height * k;
  c.save(); c.beginPath(); c.rect(x, y, w, H); c.clip();
  const xa = Math.floor(x / dai) * dai; /* lưới ô neo theo toạ độ: khung xê dịch thì vân không trượt */
  for (let xx = xa; xx < x + w; xx += dai) {
    if (hTren > 0) c.drawImage(im, 0, 0, im.width, im.height * 0.25, xx, y, dai + 1, hTren);
    for (let yy = y + hTren; yy < y + H; yy += ih) c.drawImage(im, 0, 0, im.width, im.height, xx, yy, dai + 1, ih + 1);
  }
  if (toiTren > 0) { c.fillStyle = `rgba(30,16,6,${toiTren})`; c.fillRect(x, y, w, hTren); }
  if (hTruoc > 0) { c.fillStyle = 'rgba(40,20,6,0.32)'; c.fillRect(x, y + hTren, w, hTruoc); c.fillStyle = 'rgba(255,235,205,0.35)'; c.fillRect(x, y + hTren, w, net * 0.8); }
  c.fillStyle = 'rgba(255,240,215,0.45)'; c.fillRect(x, y, w, net);
  if (day && hTruoc > 0) { c.fillStyle = 'rgba(45,25,10,0.55)'; c.fillRect(x, y + H - net, w, net); }
  c.restore(); return true;
}
