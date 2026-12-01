/* Nhập từ thẻ Hướng dẫn như học sinh. Chạy cả trường hợp đảo hai khối lượng. */
function fields(doc) {
  return [
    doc.querySelector('input[aria-label="Khối lượng SO₂ (t/ngày)"]'),
    doc.querySelector('input[aria-label="Khối lượng CaCO₃ (t/ngày)"]'),
  ];
}

function calculation(values, expected) {
  return {
    lan: 1,
    khi: ({doc}) => fields(doc).every(el => el && el.offsetParent && !el.disabled),
    async viec({doc, win, settle}) {
      for (const [i, value] of values.entries()) {
        const input = fields(doc)[i];
        input.value = value;
        input.dispatchEvent(new win.Event('input', {bubbles:true}));
        input.dispatchEvent(new win.Event('change', {bubbles:true}));
      }
      const submit = [...doc.querySelectorAll('button')].find(b => b.textContent.trim() === 'Kiểm tra phép tính' && !b.disabled && b.offsetParent);
      if (!submit) throw new Error('Chưa thấy nút kiểm tra hai khối lượng.');
      submit.click();
      await settle();
      const done = doc.querySelector('.mx-run .mx-pill')?.classList.contains('is-done');
      if (done !== expected) throw new Error('Trạng thái hoàn thành chưa đúng sau khi nhập ' + values.join(' và ') + ' t/ngày.');
      return expected ? 'Xác nhận 200 t SO₂ và 312,5 t CaCO₃ mỗi ngày.' : 'Đảo hai khối lượng, màn vẫn yêu cầu sửa.';
    },
  };
}
export const QA = {
  '3.0':['NOₓ chuyển thành CO₂','NOₓ từ động cơ'].map((prefix,index)=>({
    lan:1,khi:({doc})=>[...doc.querySelectorAll('.mx-viec [role=radio]')].some(b=>b.textContent.startsWith(prefix)&&!b.disabled),
    viec({doc,D}){const b=[...doc.querySelectorAll('.mx-viec [role=radio]')].find(b=>b.textContent.startsWith(prefix));b.click();if(D.cause!==['CO2','HNO3'][index])throw Error('Chưa ghi nhận nhận xét về NOₓ.');return 'Chọn nhận xét về nguồn HNO₃.';}
  })),
  '3.1': [calculation(['312.5', '200'], false), calculation(['200', '312.5'], true)],
};
