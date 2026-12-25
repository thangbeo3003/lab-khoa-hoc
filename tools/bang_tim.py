"""Bảng ảnh bốn quả tim có nhãn để chủ duyệt.  /usr/bin/python3 tools/bang_tim.py <ra.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont
V = '/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/kho_sinh_20261222/vat_mau/'
f = lambda c: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf', c)
O = [('tim_con_trung', 'Côn trùng · ống tim (hệ tuần hoàn hở)', [((.62, .50), (.62, .28), 'Ống tim nhiều buồng'), ((.358, .495), (.42, .72), 'Lỗ tim: máu vào'), ((.10, .53), (.17, .72), 'Động mạch, đầu hở')]),
     ('tim_ca', 'Cá · tim 2 ngăn', [((.55, .38), (.55, .16), 'Tâm nhĩ'), ((.55, .63), (.60, .84), 'Tâm thất'), ((.88, .42), (.86, .24), 'Xoang tĩnh mạch'), ((.31, .55), (.30, .78), 'Hành động mạch'), ((.10, .51), (.13, .34), 'Động mạch tới mang')]),
     ('tim_ech', 'Ếch · tim 3 ngăn', [((.33, .38), (.13, .47), 'Tâm nhĩ phải'), ((.68, .38), (.88, .47), 'Tâm nhĩ trái'), ((.50, .72), (.82, .76), 'Tâm thất chung: máu pha'), ((.53, .40), (.70, .24), 'Vách liên nhĩ'), ((.48, .30), (.27, .24), 'Thân động mạch'), ((.36, .57), (.13, .63), 'Van nhĩ thất')]),
     ('tim_nguoi', 'Chim, thú · tim 4 ngăn (mẫu tim người)', [((.32, .50), (.12, .40), 'Tâm nhĩ phải'), ((.63, .43), (.87, .33), 'Tâm nhĩ trái'), ((.37, .74), (.12, .68), 'Tâm thất phải'), ((.67, .70), (.89, .62), 'Tâm thất trái'), ((.58, .74), (.76, .95), 'Vách liên thất'), ((.48, .17), (.74, .08), 'Động mạch chủ'), ((.62, .24), (.84, .19), 'Động mạch phổi'), ((.30, .24), (.12, .28), 'Tĩnh mạch chủ trên'), ((.38, .64), (.12, .55), 'Van ba lá'), ((.64, .56), (.90, .47), 'Van hai lá')])]
S = 900; im = Image.new('RGB', (S * 2, (S + 60) * 2), '#eef1f5'); d = ImageDraw.Draw(im)
for i, (v, t, L) in enumerate(O):
    x0, y0 = i % 2 * S, i // 2 * (S + 60); im.paste(Image.open(V + v + '/truoc.png').convert('RGB').resize((S, S), Image.LANCZOS), (x0, y0 + 60)); d.text((x0 + 24, y0 + 10), t, fill='#1c2430', font=f(30))
    for (a, b), (u, w), c in L:
        A, B = (x0 + a * S, y0 + 60 + b * S), (x0 + u * S, y0 + 60 + w * S); d.line((A, B), fill='#1c2430', width=2); d.ellipse((A[0] - 5, A[1] - 5, A[0] + 5, A[1] + 5), fill='#ffffff', outline='#1c2430', width=2)
        q = d.textbbox((0, 0), c, font=f(22)); h = (q[2] - q[0]) / 2 + 10; cx = min(max(B[0], x0 + h + 6), x0 + S - h - 6); d.rounded_rectangle((cx - h, B[1] - 19, cx + h, B[1] + 19), 9, fill='#ffffff', outline='#c3cad6'); d.text((cx, B[1]), c, fill='#1c2430', font=f(22), anchor='mm')
im.save(sys.argv[1], quality=90)
