// BỘ MÁY DẠNG MÔ HÌNH HẠT · đọc ảnh HDR studio (Radiance .hdr, RGBE, có hoặc không RLE) và tính chiếu sáng khuếch tán SH bậc 2 (9 hệ số), 12/12/2026.
// studio.hdr do Blender xuất (tools/dung_hat_nacl.py, quy ước equirect của three: hàng đầu là trên cùng, u = atan(z, x)/2π + 0.5, v = asin(y)/π + 0.5).
// Thuần tính (không DOM, không three): chạy được bằng node. three.js dùng cho PMREM (A) và cho bộ dò tia (B, kit/hat/do_tia.js).

/* Giải mã RGBE. buf: Uint8Array cả tệp. Trả { w, h, f: Float32Array RGBA tuyến tính, hàng 0 = trên cùng } */
export function docHdr(buf) {
  let i = 0;
  const dong = () => { let s = ''; while (i < buf.length && buf[i] !== 10) s += String.fromCharCode(buf[i++]); i++; return s; };
  if (!dong().startsWith('#?')) throw new Error('không phải tệp Radiance HDR');
  while (i < buf.length && dong() !== '') { /* bỏ phần đầu tệp tới dòng trống */ }
  const m = dong().match(/-Y\s+(\d+)\s+\+X\s+(\d+)/); if (!m) throw new Error('HDR: thiếu cỡ ảnh -Y H +X W');
  const h = +m[1], w = +m[2], rgbe = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const o = y * w * 4;
    if (w >= 8 && w < 32768 && buf[i] === 2 && buf[i + 1] === 2 && ((buf[i + 2] << 8) | buf[i + 3]) === w) {
      i += 4; /* RLE kiểu mới: từng kênh một */
      for (let c = 0; c < 4; c++) for (let x = 0; x < w;) {
        let n = buf[i++];
        if (n > 128) { n -= 128; const v = buf[i++]; for (let k = 0; k < n; k++) rgbe[o + (x++) * 4 + c] = v; }
        else for (let k = 0; k < n; k++) rgbe[o + (x++) * 4 + c] = buf[i++];
      }
    } else { rgbe.set(buf.subarray(i, i + w * 4), o); i += w * 4; }
  }
  const f = new Float32Array(w * h * 4);
  for (let k = 0; k < w * h; k++) { const e = rgbe[k * 4 + 3], s = e ? 2 ** (e - 136) : 0; f[k * 4] = rgbe[k * 4] * s; f[k * 4 + 1] = rgbe[k * 4 + 1] * s; f[k * 4 + 2] = rgbe[k * 4 + 2] * s; f[k * 4 + 3] = 1; }
  return { w, h, f };
}

/* Hàm cơ sở SH bậc 2 tại hướng d (đơn vị). Cùng thứ tự với GLSL của do_tia.js */
export const coSoSH = ([x, y, z]) => [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];
/* Chiếu ảnh equirect lên SH rồi nhân hệ số tích chập cosin (π, 2π/3, π/4) và chia π: bức xạ ra của mặt khuếch tán trắng = Σ c_i · Y_i(n).
   Trả mảng 9 × [r, g, b] */
export function shKhuechTan({ w, h, f }, buoc = 2) {
  const c = Array.from({ length: 9 }, () => [0, 0, 0]);
  for (let y = 0; y < h; y += buoc) {
    const v = 1 - (y + 0.5) / h, th = (v - 0.5) * Math.PI, dw = ((2 * Math.PI) / w) * (Math.PI / h) * Math.cos(th) * buoc * buoc;
    for (let x = 0; x < w; x += buoc) {
      const ph = ((x + 0.5) / w - 0.5) * 2 * Math.PI, d = [Math.cos(th) * Math.cos(ph), Math.sin(th), Math.cos(th) * Math.sin(ph)], Y = coSoSH(d), k = (y * w + x) * 4;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) c[i][j] += f[k + j] * Y[i] * dw;
    }
  }
  const A = [1, 2 / 3, 2 / 3, 2 / 3, 1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 4]; /* Â_l / π */
  return c.map((v, i) => v.map((x) => x * A[i]));
}
/* Bức xạ khuếch tán theo pháp tuyến n (để kiểm bằng node) */
export const sangSH = (sh, n) => { const Y = coSoSH(n); return [0, 1, 2].map((j) => sh.reduce((s, c, i) => s + c[j] * Y[i], 0)); };
