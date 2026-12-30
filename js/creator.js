/* Claude's opening calls await ccOpen() with the new island already initialised.
   The returned name is also S.hl.hero.name. S.name always belongs to the island. */
let ccPending=null;
function ccOpen(){
  if(ccPending)return ccPending;
  if(!S)throw Error('ccOpen needs an initialised island');
  const previous=mode,h=S.hl?.hero||{};
  const draft={skin:HL.base.skin,hair:HL.base.hair,style:'messy',shirt:HL.base.shirt,
    pants:HL.base.pants,hat:HL.base.hat,bag:HL.base.bag,...h};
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
  let angle=0;
  const draw=()=>{
    const model=personModel(hlLook(draft),5);
    model.rotation.y=.34+angle*Math.PI/4;
    model.userData.tick(.4,0,true);
    const canvas=snap(model,400,{y:.67,d:3.78,up:.32});
    canvas.setAttribute('aria-label','Your character');
    picture.replaceChildren(canvas);
  };
  const turn=(step,label)=>el('button.cc-turn',{type:'button','aria-label':label,
    onclick:()=>{angle=(angle+step+8)%8;draw()}},step<0?'‹':'›');
  const rows=[];
  function row(k,label,options){
    const value=el('span.cc-value'),buttons=[];
    function mark(){
      options.forEach(([v,n],i)=>{
        const active=draft[k]===v;
        buttons[i].setAttribute('aria-pressed',String(active));
        buttons[i].tabIndex=active?0:-1;
        if(active)value.textContent=n;
      });
    }
    for(const [v,n] of options){
      const style=k==='style';
      buttons.push(el('button.'+(style?'cc-cut':'cc-chip'),{type:'button',title:n,
        'aria-label':label+' · '+n,style:style?'':'--paint:'+(v||'#fffdf4'),
        onclick:()=>{
          draft[k]=v;mark();
          if(k==='bag')angle=4;
          else if(k!=='pants'&&k!=='shirt')angle=0;
          draw();
        }},style?n:v?'':'∅'));
    }
    mark();
    // One Tab stop per row. Left and right cycle through the available swatches.
    if(!buttons.some(b=>b.tabIndex===0))buttons[0].tabIndex=0;
    const group=el('div.cc-options',buttons);
    group.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const step=e.key==='ArrowLeft'?-1:1;
      const next=buttons[(buttons.indexOf(e.target)+step+buttons.length)%buttons.length];
      next.click();next.focus();
    };
    rows.push(el('div.cc-row',{role:'group','aria-label':label},el('div.cc-key',label,k==='style'?null:value),group));
  }
  row('skin','Skin tone',skin);
  row('style','Haircut',[['messy','Short'],['long','Long']]);
  row('hair','Hair colour',HL_HAIRC);
  row('shirt','Jacket',HL_SHIRT);
  row('pants','Trousers',HL_PANT);
  row('hat','Hat',HL_HATC);
  row('bag','Bag',HL_BAGC);
  const card=el('section.cc-card',el('div.cc-stamp','ISLAND PASS'),picture,
    el('div.cc-turns',turn(-1,'Turn left'),caption,turn(1,'Turn right')),el('div.cc-island',S.name));
  const status=el('span',{role:'status'},'First look is free.');
  const pane=el('section.cc-pane',el('h1',{id:'cc-title'},'Who’s arriving?'),
    el('label.cc-name',{htmlFor:'cc-name'},'Name',input),rows,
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
    wardrobe.hero={...draft,name};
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
