(function(){
  const root = document.querySelector('.Filson-designer-wrapper');
  if(!root) return;

  const state = {
    step: 2,
    basePrice: Number(root.getAttribute('data-base-price')) || 500000,
    material: 'cashmere',
    materialPriceMod: 0,
    color: 'xam-nhat',
    colorHex: '#b2b2b2',
    designItems: []
  };

  const el = (s)=>root.querySelector(s);
  const els = (s)=>Array.from(root.querySelectorAll(s));

  function formatCurrency(vnd){
    return new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0})
      .format(vnd).replace('₫','đ');
  }

  function updateStep(newStep){
    if(newStep<2 || newStep>5) return;
    state.step=newStep;
    els('.step-btn').forEach(btn=>{
      btn.classList.toggle('active', Number(btn.dataset.step)===state.step);
    });
    els('.step-panel').forEach(p=>{
      p.classList.toggle('active', Number(p.dataset.stepPanel)===state.step);
    });
    if(state.step===5){
      renderFinalPreview();
      renderSummary();
    }
  }

  function initStepper(){
    els('.step-btn').forEach(btn=>btn.addEventListener('click',()=>{
      updateStep(Number(btn.dataset.step));
    }));

    const prev=el('#btn-prev'), next=el('#btn-next');
    prev && prev.addEventListener('click',()=>updateStep(state.step-1));
    next && next.addEventListener('click',()=>updateStep(state.step+1));
  }

  function recalcPrice(){
    const price=state.basePrice+state.materialPriceMod;
    const span=el('#price-value'); if(span) span.textContent=formatCurrency(price);
  }

  function initMaterialOptions(){
    const container=el('#material-options'); if(!container) return;
    container.addEventListener('click',e=>{
      const btn=e.target.closest('.pill-option'); if(!btn) return;
      container.querySelectorAll('.pill-option').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state.material=btn.dataset.material;
      state.materialPriceMod=Number(btn.dataset.priceMod||0);
      recalcPrice();
    });
  }

  function initColorOptions(){
    const container=el('#color-options'); if(!container) return;
    const baseWrap=el('#scarf-base');
    container.addEventListener('click',e=>{
      const btn=e.target.closest('.pill-option'); if(!btn) return;
      container.querySelectorAll('.pill-option').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state.color=btn.dataset.color;
      state.colorHex=btn.dataset.hex||'#b2b2b2';
      if(baseWrap) baseWrap.style.background=state.colorHex;
    });
  }

  let selectedItemId=null;
  const area = ()=>el('#design-area');

  function createDomItem(item){
    const a=area(); if(!a) return;
    const node=document.createElement('div');
    node.className='design-item '+(item.type==='text'?'text-item':'icon-item');
    node.dataset.id=item.id;

    if(item.type==='text'){
      node.textContent=item.text;
      node.style.color=item.color||'#ffffff';
      node.style.fontSize=(item.fontSize||24)+'px';
      if(item.fontFamily) node.style.fontFamily=item.fontFamily;
    }else{
      const img=document.createElement('img');
      img.src=item.iconSrc;
      img.alt='icon';
      node.appendChild(img);
    }

    if(item.x==null || item.y==null){
      const r=a.getBoundingClientRect();
      item.x=r.width/2; item.y=r.height/2;
    }
    positionNodeWithinArea(node,item.x,item.y);
    a.appendChild(node);
    attachItemEvents(node);
    selectItem(item.id);
  }

  function positionNodeWithinArea(node,x,y){
    const a=area(); if(!a) return;
    const ar=a.getBoundingClientRect();
    if(!node.parentElement) a.appendChild(node);
    const ir=node.getBoundingClientRect();
    let left=x-ir.width/2, top=y-ir.height/2;
    left=Math.max(0,Math.min(left,ar.width-ir.width));
    top=Math.max(0,Math.min(top,ar.height-ir.height));
    node.style.left=left+'px'; node.style.top=top+'px';
  }

  function attachItemEvents(node){
    node.addEventListener('mousedown',e=>{
      e.stopPropagation();
      selectItem(node.dataset.id);
      startDrag(node,e);
    });
    node.addEventListener('click',e=>{
      e.stopPropagation();
      selectItem(node.dataset.id);
      syncFontControls();
    });
  }

  function selectItem(id){
    selectedItemId=id;
    els('.design-item').forEach(n=>n.classList.toggle('selected', n.dataset.id===id));
  }

  function getSelectedItem(){
    return state.designItems.find(it=>it.id===selectedItemId)||null;
  }

  function removeSelectedItem(){
    if(!selectedItemId) return;
    state.designItems=state.designItems.filter(it=>it.id!==selectedItemId);
    const n=el('.design-item[data-id="'+selectedItemId+'"]');
    n && n.remove();
    selectedItemId=null;
  }

  function clearAllItems(){
    state.designItems=[];
    els('.design-item').forEach(n=>n.remove());
    selectedItemId=null;
  }

  function startDrag(node,startEvent){
    const a=area(); if(!a) return;
    const ar=a.getBoundingClientRect();
    const ir=node.getBoundingClientRect();
    const offsetX=startEvent.clientX-ir.left;
    const offsetY=startEvent.clientY-ir.top;

    function onMove(e){
      let left=e.clientX-ar.left-offsetX;
      let top=e.clientY-ar.top-offsetY;
      left=Math.max(0,Math.min(left,ar.width-ir.width));
      top=Math.max(0,Math.min(top,ar.height-ir.height));
      node.style.left=left+'px'; node.style.top=top+'px';
      const item=getSelectedItem();
      if(item){ item.x=left+ir.width/2; item.y=top+ir.height/2; }
    }
    function onUp(){
      document.removeEventListener('mousemove',onMove);
      document.removeEventListener('mouseup',onUp);
    }
    document.addEventListener('mousemove',onMove);
    document.addEventListener('mouseup',onUp);
  }

  function initDesignerControls(){
    const textInput=el('#text-input');
    const textColorInput=el('#text-color');
    const textSizeInput=el('#text-size');
    const textFontSelect=el('#text-font');
    const btnAddText=el('#btn-add-text');
    const btnAddIcon=el('#btn-add-icon');
    const btnDelete=el('#btn-delete-selected');
    const btnClear=el('#btn-clear-all');
    const iconChoices=el('#icon-choices');

    iconChoices && iconChoices.addEventListener('click',e=>{
      const btn=e.target.closest('.icon-choice'); if(!btn) return;
      iconChoices.querySelectorAll('.icon-choice').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
    });

    btnAddText && btnAddText.addEventListener('click',()=>{
      const txt=(textInput.value||'').trim();
      if(!txt){ alert('Vui lòng nhập nội dung text (tối đa 12 ký tự).'); return; }
      const fontFamily=textFontSelect ? textFontSelect.value : "";
      const item={
        id:'item-'+Date.now()+'-'+Math.random().toString(16).slice(2),
        type:'text',
        text:txt,
        color:textColorInput.value||'#ffffff',
        fontSize:Number(textSizeInput.value||24),
        fontFamily:fontFamily,
        x:null,y:null
      };
      state.designItems.push(item);
      createDomItem(item);
    });

    btnAddIcon && btnAddIcon.addEventListener('click',()=>{
      const active=iconChoices?iconChoices.querySelector('.icon-choice.active'):null;
      if(!active){ alert('Vui lòng chọn 1 icon.'); return; }
      const src=active.dataset.iconSrc;
      const item={
        id:'item-'+Date.now()+'-'+Math.random().toString(16).slice(2),
        type:'icon',
        iconSrc:src,
        x:null,y:null
      };
      state.designItems.push(item);
      createDomItem(item);
    });

    btnDelete && btnDelete.addEventListener('click',removeSelectedItem);
    btnClear && btnClear.addEventListener('click',()=>{
      if(state.designItems.length && !confirm('Xoá toàn bộ text/icon trên khăn?')) return;
      clearAllItems();
    });

    textColorInput && textColorInput.addEventListener('input',()=>{
      const item=getSelectedItem(); if(!item || item.type!=='text') return;
      item.color=textColorInput.value;
      const n=el('.design-item[data-id="'+item.id+'"]'); n && (n.style.color=item.color);
    });

    textSizeInput && textSizeInput.addEventListener('input',()=>{
      const item=getSelectedItem(); if(!item || item.type!=='text') return;
      item.fontSize=Number(textSizeInput.value);
      const n=el('.design-item[data-id="'+item.id+'"]'); n && (n.style.fontSize=item.fontSize+'px');
    });

    textFontSelect && textFontSelect.addEventListener('change',()=>{
      const item=getSelectedItem(); if(!item || item.type!=='text') return;
      item.fontFamily=textFontSelect.value;
      const n=el('.design-item[data-id="'+item.id+'"]'); n && (n.style.fontFamily=item.fontFamily);
    });

    const a=area();
    a && a.addEventListener('mousedown',()=>{
      selectedItemId=null;
      els('.design-item').forEach(n=>n.classList.remove('selected'));
    });
  }

  function syncFontControls(){
    const item=getSelectedItem();
    const textFontSelect=el('#text-font');
    const textColorInput=el('#text-color');
    const textSizeInput=el('#text-size');
    if(item && item.type==='text'){
      textFontSelect && (textFontSelect.value = item.fontFamily || textFontSelect.value);
      textColorInput && (textColorInput.value = item.color || textColorInput.value);
      textSizeInput && (textSizeInput.value = item.fontSize || textSizeInput.value);
    }
  }
  function renderFinalPreview(){
    const srcArea=document.querySelector('#design-area');
    const dstArea=document.querySelector('#design-area-final');
    const baseMain=document.querySelector('#scarf-base');
    const baseFinal=document.querySelector('#scarf-base-final');
    if(!srcArea || !dstArea || !baseMain || !baseFinal) return;
    baseFinal.style.background=baseMain.style.background||state.colorHex;
    dstArea.innerHTML='';
    const srcRect=srcArea.getBoundingClientRect();
    const dstRect=dstArea.getBoundingClientRect();
    state.designItems.forEach(item=>{
      const node=document.createElement('div');
      node.className='design-item-static '+(item.type==='text'?'text-item':'icon-item');
      if(item.type==='text'){
        node.textContent=item.text;
        node.style.color=item.color||'#ffffff';
        node.style.fontSize=(item.fontSize||24)+'px';
        if(item.fontFamily) node.style.fontFamily=item.fontFamily;
      }else{
        const img=document.createElement('img');
        img.src=item.iconSrc;
        img.alt='icon'; node.appendChild(img);
      }
      const relX=item.x/srcRect.width, relY=item.y/srcRect.height;
      const xFinal=relX*dstRect.width, yFinal=relY*dstRect.height;
      const temp=document.createElement('div'); temp.style.visibility='hidden'; dstArea.appendChild(temp);
      const ir=temp.getBoundingClientRect(); dstArea.removeChild(temp);
      let left=xFinal-ir.width/2, top=yFinal-ir.height/2;
      node.style.left=left+'px'; node.style.top=top+'px';
      dstArea.appendChild(node);
    });
  }

  function buildPayload(){
    return {
      material:state.material,
      color:state.color,
      colorHex:state.colorHex,
      price:state.basePrice+state.materialPriceMod,
      designItems:state.designItems
    };
  }

  function renderSummary(){
    const out=el('#summary-output'); if(!out) return;
    out.textContent=JSON.stringify(buildPayload(),null,2);
  }

  function initSummarySend(){
    const btnSum=el('#btn-generate-summary');
    const btnSend=el('#btn-send-server');
    const resp=el('#server-response');

    btnSum && btnSum.addEventListener('click',()=>{
      renderFinalPreview();
      renderSummary();
    });

    btnSend && btnSend.addEventListener('click',async()=>{
      const payload=buildPayload();
      if(!window.Filson_SCARF || !Filson_SCARF.apiUrl){
        resp && (resp.textContent='Không tìm thấy Filson_SCARF.apiUrl.');
        return;
      }
      try{
        resp && (resp.textContent='Đang gửi thiết kế...');
        const res=await fetch(Filson_SCARF.apiUrl,{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload)
        });
        const json=await res.json();
        if(!res.ok || json.success===false) throw new Error(json.message||'Lỗi không xác định');
        resp && (resp.textContent=json.message||'Gửi thiết kế thành công.');
      }catch(e){
        resp && (resp.textContent='Lỗi khi gửi thiết kế: '+e.message);
      }
    });
  }

  function init(){
    recalcPrice();
    initStepper();
    initMaterialOptions();
    initColorOptions();
    initDesignerControls();
    initSummarySend();
    updateStep(2);
  }

  document.addEventListener('DOMContentLoaded', init);
})();