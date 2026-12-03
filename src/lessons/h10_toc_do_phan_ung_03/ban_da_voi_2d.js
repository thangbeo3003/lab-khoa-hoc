// Mỗi ảnh được neo theo thước cm của bàn và trục xi-lanh. Đổi khung chỉ đổi tỉ lệ nhìn.
function asset(file) {
  const img = new Image();
  img.src = new URL('../../../assets/flat/h10_toc_do/' + file, import.meta.url).href;
  return img;
}

// Biên trong của bình Blender, camera trực giao ghi 800 px mỗi đơn vị.
function flaskProfile() {
  const sections = [[20,.151], [333,.15], [394,.155], [452,.179], [1097,.398], [1118,.398], [1136,.378], [1144,.34]];
  const prof = [];
  for (let i = 1; i < sections.length; i++) {
    const [y0, r0] = sections[i - 1], [y1, r1] = sections[i];
    for (let y = y0; y < y1; y += 5) {
      const r = 800 * (r0 + (r1 - r0) * (y - y0) / (y1 - y0));
      prof.push([y, 360 - r, 360 + r]);
    }
  }
  prof.push([1144, 88, 632]);
  return { file: 'binh_thuy_tinh.webp', w: 720, h: 1200, cx: 360, top: 20, bottom: 1180, floor: 36, body: 680, prof };
}

export async function equipmentSprites() {
  const metaUrl = new URL('../../../assets/flat/h10_toc_do/mat_dung_cu.json', import.meta.url);
  const meta = await (await fetch(metaUrl)).json();
  const entries = await Promise.all(Object.entries(meta).map(async ([kind, m]) => {
    const image = asset(kind + '.webp');
    await image.decode();
    return [kind, { image, meta: m, scale: m.cmPerPx * (kind === 'timer' ? .85 : 1) }];
  }));
  return Object.fromEntries(entries);
}

export async function surfaceBench() {
  const table = asset('ban_go.webp'), stand = asset('gia_kep.webp'), jaw = asset('ngam_truoc.webp');
  const flask = asset('binh_thuy_tinh.webp'), barrel = asset('than_xi_lanh.webp'), piston = asset('pit_tong.webp');
  const scale = asset('vach_xi_lanh.svg');
  const decoded = await Promise.allSettled([flask, barrel, piston, scale].map(img => img.decode()));
  const hasSyringe = decoded.slice(1).every(r => r.status === 'fulfilled');
  return {
    flaskSprite: decoded[0].status === 'fulfilled' ? { image: flask, meta: flaskProfile(), height: 18.5 } : null,
    topAlign: .21,
    drawBarrel(c, it, vol) {
      if (!hasSyringe) return false;
      // Mốc x của mesh Blender: đầu vòi .14, gioăng ở .53, hành trình 100 mL dài 1.10.
      const k = 10, dx = 1.1 * vol / 100;
      c.save(); c.translate(it.tipX, it.axisY); c.scale(it.dir * k, k);
      c.drawImage(piston, 1.255 - .14 - .78 + dx, -.24, 1.56, .48);
      c.globalCompositeOperation = 'hard-light';
      c.drawImage(barrel, 1 - .14 - .915, -.244, 1.83, .488);
      c.restore();
      // Vòng cao su chụp lên đầu côn, cùng điểm nối với ống dẫn mềm.
      c.save(); c.translate(it.tipX, it.axisY); c.scale(it.dir, 1);
      const collar = c.createLinearGradient(0, -.32, 0, .32);
      collar.addColorStop(0, '#263334'); collar.addColorStop(.32, '#a1abaa'); collar.addColorStop(1, '#323c3c');
      c.fillStyle = collar; c.fillRect(-.14, -.32, .74, .64); c.restore();
      const cmPerPx = 1.1 * k / 560;
      const zero = it.tipX + it.dir * .39 * k;
      const left = Math.min(zero, zero + it.dir * 1.1 * k) - 40 * cmPerPx;
      c.drawImage(scale, 0, it.dir > 0 ? 0 : 84, 640, 84,
        left, it.axisY - 1.58, 640 * cmPerPx, 84 * cmPerPx);
      return true;
    },
    sample: asset('da_voi.png'),
    drawTable(c, { SC, OX, OY }, R) {
      const bg = c.createLinearGradient(R.x, R.y, R.x + R.w * .8, R.y + R.h);
      bg.addColorStop(0, '#eef1f5');
      bg.addColorStop(.49, '#dfe4eb');
      bg.addColorStop(1, '#cbd2dc');
      c.fillStyle = bg;
      c.fillRect(R.x, R.y, R.w, R.h);
      const k = SC / 12;  /* ảnh 1560 px phủ 130 cm, y = 156 tại hàng đặt dụng cụ */
      if (table.naturalWidth) c.drawImage(table, OX - 780*k, OY - 156*k, table.width*k, table.height*k);
    },
    showTag(it, hot) {
      if (it.kind === 'gasrig' || hot.has(it.id)) return true;
      if (it.kind === 'dish') return !it.B.run;
      return it.kind === 'cylinder' && it.mL > 0;
    },
    drawPost(c, it, x, front = false) {
      const photo = front ? jaw : stand;
      if (!photo.naturalWidth) return false;
      const floor = -it.host.elev, k = (floor - it.axisY) / (616.7 - 101.91);
      c.drawImage(photo, x - 128*k, floor - 616.7*k, photo.width*k, photo.height*k);
      return true;
    },
  };
}
