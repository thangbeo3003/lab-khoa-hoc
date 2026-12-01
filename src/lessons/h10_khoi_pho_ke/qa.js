/* Kịch bản thao tác giao diện cho các việc cần kéo thanh và chọn nhận xét. */
function answer(prefix, verify) {
  return {
    lan:1,
    khi:({doc})=>[...doc.querySelectorAll('.mx-viec [role=radio]')].some(b=>b.textContent.startsWith(prefix)&&!b.disabled),
    viec(ctx){
      const btn=[...ctx.doc.querySelectorAll('.mx-viec [role=radio]')].find(b=>b.textContent.startsWith(prefix));
      btn.click();
      verify(ctx);
      return 'Chọn nhận xét: '+prefix;
    }
  };
}
export const QA={
  '1.0':[
    {lan:1,khi:({doc})=>!!doc.querySelector('.ms-ratios input[type=range]')?.offsetWidth,
      viec({doc,win,D}){
        const range=doc.querySelector('.ms-ratios input[type=range]');
        range.value='50';
        range.dispatchEvent(new win.Event('input',{bubbles:true}));
        range.dispatchEvent(new win.Event('change',{bubbles:true}));
        doc.querySelector('.mx-tabs [data-k=guide]').click();
        if(D.fractions[0]!==50)throw Error('Tỉ lệ trên cửa nạp chưa đổi.');
        return 'Đổi Cl từ 75/25 sang 50/50 trên cửa nạp.';
      }},
    answer('Đổi tỉ lệ đồng vị làm các đỉnh',({D})=>{if(D.explained)throw Error('Câu sai vẫn được công nhận.');}),
    answer('Mỗi đồng vị giữ vị trí',({D})=>{
      if(!D.explained||D.rows.length!==2||D.rows[0].mean!==35.5||D.rows[1].mean!==36)throw Error('Hai lượt Cl hoặc kết luận chưa đúng.');
    })
  ],
  '3.0':[
    answer('¹³¹I có thêm',({D})=>{if(D.applied)throw Error('Câu iodine sai vẫn được công nhận.');}),
    answer('Cùng 53 proton',({D})=>{
      if(!D.applied||D.iodineResult?.mean!==129||D.rows.length!==2)throw Error('Lượt iodine phải ghi riêng và có trung bình 129.');
    })
  ]
};
