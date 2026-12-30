/* Claude's opening calls await ccOpen() with the new island already initialised.
   The returned name is also S.hl.hero.name. S.name always belongs to the island. */
let ccPending=null;
function ccOpen(){
  if(ccPending)return ccPending;
  if(!S)throw Error('ccOpen needs an initialised island');
  const previous=mode,h=S.hl?.hero||{};
  const draft={skin:HL.base.skin,hair:HL.base.hair,style:'messy',shirt:HL.base.shirt,
    pants:HL.base.pants,hat:HL.base.hat,bag:HL.base.bag,...h};
  // Everything new lives in two short strings, so old saves and shops read the same look.
  const b0=ofBaseOf(draft.base),f0=ofFitOf(draft.fit);
  const own={build:b0.build||'lean',extra:b0.extra,fit:f0&&f0.o?f0.o.id:'',way:f0?f0.way:0};
  if(draft.soft===undefined)draft.soft=0;draft.beard=draft.beard?1:0;
  const pack=()=>{draft.base=own.build+':'+own.extra.join(',');if(own.fit)draft.fit=own.fit+':'+own.way+':1';else delete draft.fit};pack();
  const skin=[['#ffe0c2','Porcelain'],['#efbe96','Peach'],['#e0a478','Honey'],
    ['#c38459','Amber'],['#9e6042','Chestnut'],['#75412f','Umber'],['#502e29','Espresso']];
  const root=el('dialog',{id:'cc-creator','aria-labelledby':'cc-title'});
  const form=el('form'),picture=el('div.cc-picture'),caption=el('strong.cc-caption');
  const input=el('input',{id:'cc-name',value:h.name||'',maxLength:18,placeholder:'Your name',autocomplete:'off',spellcheck:false});
  const done=el('button.cc-done',{type:'submit'},'Confirm look');
  const sync=()=>{
    const name=hlPlayerName(input.value);
    caption.textContent=name||'New arrival';done.disabled=!name;
  };
  input.oninput=sync;
  input.onblur=()=>{input.value=hlPlayerName(input.value);sync()};
  let angle=0;const remark=[];
  const draw=()=>{
    pack();
    const model=personModel(hlLook(draft),5);
    model.rotation.y=.34+angle*Math.PI/4;
    model.userData.tick(.4,0,true);
    const canvas=snap(model,400,{y:.67,d:3.78,up:.32});
    canvas.setAttribute('aria-label','Your character');
    picture.replaceChildren(canvas);
  };
  const turn=(step,label)=>el('button.cc-turn',{type:'button','aria-label':label,
    onclick:()=>{angle=(angle+step+8)%8;draw()}},step<0?'‹':'›');
  let rows=[];
  const pages={},from=k=>['build','fit','way'].includes(k)?own:draft;
  function row(k,label,options,big){
    const value=el('span.cc-value'),buttons=[];
    function mark(){
      options.forEach(([v,n],i)=>{
        const active=from(k)[k]===v;
        buttons[i].setAttribute('aria-pressed',String(active));
        buttons[i].tabIndex=active?0:-1;
        if(active)value.textContent=n;
      });
    }
    for(const [v,n,two] of options){
      const style=big||k==='style';
      buttons.push(el('button.'+(style?'cc-cut':'cc-chip'),{type:'button',title:n,
        'aria-label':label+' · '+n,style:style?'':'--paint:'+(two?`linear-gradient(135deg,${two[0]} 50%,${two[1]} 50%)`:v||'#fffdf4'),
        onclick:()=>{
          from(k)[k]=v;if(k==='fit'){own.way=0;clothes()}mark();
          if(k==='bag')angle=4;
          else if(!['pants','shirt','fit','way','build'].includes(k))angle=0;
          draw();
        }},style?n:v||two?'':'∅'));
    }
    mark();remark.push(mark);
    // One Tab stop per row. Left and right cycle through the available swatches.
    if(!buttons.some(b=>b.tabIndex===0))buttons[0].tabIndex=0;
    const group=el('div.cc-options'+(big?'.wrap':''),buttons);
    group.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const step=e.key==='ArrowLeft'?-1:1;
      const next=buttons[(buttons.indexOf(e.target)+step+buttons.length)%buttons.length];
      next.click();next.focus();
    };
    rows.push(el('div.cc-row'+(big&&options.length>6?'.tall':''),{role:'group','aria-label':label},el('div.cc-key',label,big?null:value),group));
  }
  // Four pages, one open at a time.
  const page=(k,f)=>{rows=[];f();pages[k]=el('div.cc-page',{role:'tabpanel','data-page':k},rows)};
  page('Body',()=>{row('build','Build',OF_BUILDS,1);row('skin','Skin tone',skin);row('soft','Face shape',[[0,'Sharp'],[1,'Soft']],1)});
  page('Hair',()=>{row('style','Haircut',HL_HAIRS,1);row('hair','Hair colour',HL_HAIRC);row('beard','Beard',[[0,'None'],[1,'Full beard']],1)});
  page('Face',()=>{
    const all=OF_EXTRAS.map(([k,n])=>el('button.cc-cut',{type:'button','aria-label':'Face · '+n,'aria-pressed':String(own.extra.includes(k)),onclick:e=>{
      own.extra=own.extra.includes(k)?own.extra.filter(q=>q!==k):[...own.extra,k];
      e.currentTarget.setAttribute('aria-pressed',String(own.extra.includes(k)));angle=0;draw();
    }},n));
    rows.push(el('div.cc-row.tall',{role:'group','aria-label':'Face'},el('div.cc-key','Extras',el('span.cc-value','As many as you like')),el('div.cc-options.wrap',all)));
  });
  function clothes(){
    const old=pages.Clothes;
    page('Clothes',()=>{
      row('fit','Outfit',OF_FREE.map(id=>[id,id?OF_BY[id].n:'Plain jacket']),1);
      if(own.fit)row('way','Colours',OF_BY[own.fit].ways.map((w,i)=>[i,'Set '+(i+1),w]));
      else{row('shirt','Jacket',HL_SHIRT);row('pants','Trousers',HL_PANT);row('bag','Bag',HL_BAGC)}
      if(!own.fit||!OF_BY[own.fit].k)row('hat','Hat',HL_HATC);
    });
    if(old){pages.Clothes.hidden=old.hidden;old.replaceWith(pages.Clothes);const b=pages.Clothes.querySelector('[aria-label^="Outfit"] [aria-pressed=true]');if(b)b.focus()}
  }
  clothes();
  const tabs=el('div.cc-tabs',{role:'tablist'},Object.keys(pages).map(k=>el('button.cc-tab',{type:'button',role:'tab','aria-selected':'false',onclick:()=>show(k)},k)));
  function show(k){for(const q in pages)pages[q].hidden=q!==k;for(const b of tabs.children){const on=b.textContent===k;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1}}
  tabs.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const L=[...tabs.children],b=L[(L.indexOf(e.target)+d+L.length)%L.length];b.click();b.focus()};
  show('Body');
  const any=L=>L[Math.floor(Math.random()*L.length)];
  const dice=el('button.cc-dice',{type:'button',onclick:()=>{
    Object.assign(draft,{skin:any(skin)[0],hair:any(HL_HAIRC)[0],style:any(HL_HAIRS)[0],soft:any([0,1]),beard:Math.random()<.12?1:0,shirt:any(HL_SHIRT)[0],pants:any(HL_PANT)[0],hat:Math.random()<.5?0:any(HL_HATC)[0],bag:any(HL_BAGC)[0]});
    Object.assign(own,{build:any(OF_BUILDS)[0],extra:OF_EXTRAS.map(q=>q[0]).filter(()=>Math.random()<.1),fit:any(OF_FREE),way:Math.floor(Math.random()*4)});
    const open=Object.keys(pages).find(k=>!pages[k].hidden);
    for(const r of remark)r();clothes();for(const b of pages.Face.querySelectorAll('.cc-cut'))b.setAttribute('aria-pressed',String(own.extra.some(k=>'Face · '+OF_EXTRAS.find(q=>q[0]===k)[1]===b.getAttribute('aria-label'))));
    show(open);angle=0;draw();dice.focus();
  }},'Surprise me');
  const card=el('section.cc-card',el('div.cc-stamp','ISLAND PASS'),picture,
    el('div.cc-turns',turn(-1,'Turn left'),caption,turn(1,'Turn right')),dice,el('div.cc-island',S.name));
  const status=el('span',{role:'status'},'First look is free.');
  const pane=el('section.cc-pane',el('h1',{id:'cc-title'},'Who’s arriving?'),
    el('label.cc-name',{htmlFor:'cc-name'},'Name',input),tabs,Object.values(pages),
    el('div.cc-actions',status,done));
  form.append(card,pane);root.append(form);
  // Keep the old save intact even on tab switches. No draft values enter the live wardrobe.
  draw();sync();
  clearTimeout(saveT);
  let finish;
  ccPending=new Promise(resolve=>{finish=resolve});
  let accepted=false,warned=0;
  form.onsubmit=e=>{
    e.preventDefault();
    const name=hlPlayerName(input.value);
    if(!name||accepted)return;
    accepted=true;
    const pending=ccPending,wardrobe=hlS(),original=wardrobe.hero;
    pack();wardrobe.hero={...draft,name};
    if(own.fit)ofOwn()[own.fit]=1;
    try{
      hlDress();
      ccPending=null;
      save(true);
      if(!localOk&&!cloud&&!warned){warned=1;throw Error('Storage unavailable')}/* a second press plays on without a save, as the game always could */
    }catch(error){
      ccPending=pending;accepted=false;
      wardrobe.hero=original;hlDress();
      status.textContent=warned?'This browser will not save. Press again to play anyway.':'Could not save. Check storage and try again.';
      console.warn('Character save failed',error);
      return;
    }
    root.close();root.remove();mode=previous;
    finish(name);
  };
  root.oncancel=e=>e.preventDefault();
  root.onkeydown=root.onkeyup=e=>e.stopPropagation();
  mode='talk';document.body.append(root);root.showModal();input.focus();
  return ccPending;
}
{const prior=save;save=(...a)=>{if(!ccPending)return prior(...a)}}
{const prior=loadGame;loadGame=(...a)=>{const result=prior(...a);hlDress();return result}}
