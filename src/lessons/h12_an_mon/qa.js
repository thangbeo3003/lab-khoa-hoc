export const QA={
  '3.0':[
    {lan:1,khi:({D})=>!D.seaCase.prediction&&!D.seaCase.aged,
      viec({lab,bid}){lab.act(bid,'Fe');return 'Dự đoán Fe trần trước khi tua.';}},
    {lan:1,khi:({D})=>D.seaCase.aged&&!D.seaCase.order.length,
      viec({lab,bid,D}){
        for(const m of ['Zn','Cu','Fe','Sn'])lab.act(bid,m);
        if(D.seaCase.order.length)throw Error('Nhận thứ tự gỉ sai.');
        for(const m of ['Cu','Sn','Fe','Zn'])lab.act(bid,m);
        return 'Xếp thử sai rồi đối chiếu lại bốn mẫu ở ngày 30.';
      }},
    {lan:1,khi:({D})=>D.ship?.connected&&D.ship.metal==='Zn'&&!D.ship.optimal,
    viec({doc,win}){
      const input=doc.querySelector('input[aria-label="Cân Zn trên cầu tàu (kg)"]');input.value='7.1';input.dispatchEvent(new win.Event('change'));
      return 'Tăng từ 7,0 lên 7,1 kg sau khi thấy thiếu điện lượng.';}}],
  '3.1':[false,true].map(correct=>({lan:1,khi:({doc})=>!!doc.querySelector('form.dock-form')?.offsetWidth,
    viec({doc,win,D}){const form=doc.querySelector('form.dock-form');
      for(const [i,field] of [...form.querySelectorAll('input:not([type=checkbox])')].entries()){
        field.value=['820','95',correct?'7,0':'5'][i];field.dispatchEvent(new win.Event('input'));
      }
      for(const input of form.querySelectorAll('input[type=checkbox]')){
        input.checked=input.value!=='name';input.dispatchEvent(new win.Event('change'));
      }
      form.requestSubmit();if(D.signed!==correct)throw Error('Phiếu nghiệm thu chấm sai.');
      return correct?'Nghiệm thu đủ bốn hạng mục và ba đại lượng.':'Thử sai khối lượng, phiếu yêu cầu tính lại.';
    }}))
};
