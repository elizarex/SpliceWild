/* The fitting room, as designed in Subframe ("Fitting room"). Prefix wr. One screen for three places: the tailor sells,
   the wardrobe in your room and the pause menu only show what you own. Colours and the hat are free once a thing is yours. */
const wrThumb=new Map();let wrOpen=null;
const wrHero=()=>hlS().hero,wrFit=()=>ofFitOf(wrHero().fit)||{o:null,way:0,hat:1};
function wrSnap(h,size,rot,o){const m=personModel(hlLook(h),5);m.rotation.y=rot;m.userData.tick(.4,0,true);return snap(m,size,o)}
function wrRoom(shop,done){
  if(wrOpen||!S)return;const was=mode,ids=['',...OF_LIST.filter(o=>shop||ofOwn()[o.id]).map(o=>o.id)];let cur=wrFit(),cat='all',turn=.4,raf=0,out=false;
  const face=JSON.stringify({...wrHero(),fit:0}),mine=id=>!id||!!ofOwn()[id],code=q=>`${q.o?q.o.id:''}:${q.way}:${q.hat}`;
  const root=el('dialog',{id:'wr-room','aria-label':'Clothes'}),pic_=el('div.wr-glass'),card=el('div.wr-card'),go=el('button.wr-go',{type:'button'}),purse=el('span.wr-coins'),grid=el('div.wr-grid',{role:'listbox','aria-label':'Outfits'}),tabs=el('div.wr-tabs',{role:'tablist'});
  const draw=()=>{const c=wrSnap({...wrHero(),fit:cur.o?code(cur):''},480,turn,{y:.68,d:3.35,up:.28});c.setAttribute('aria-label','You, in this');pic_.replaceChildren(c,el('span.wr-hint',el('kbd','Q'),' turn ',el('kbd','E')))};
  const worn=()=>{const w=wrFit();return cur.o?w.o===cur.o&&w.way===cur.way&&w.hat===cur.hat:!w.o};
  const info=()=>{const o=cur.o,own=mine(o?o.id:'');purse.textContent=S.coins+' coins';
    card.replaceChildren(el('div.wr-line',el('b',o?o.n:'Your own jacket'),el('span',!o?'Always yours':own?'Yours':o.price+' coins')),el('p',o?o.say:'The one you arrived in. Colours by the piece, at the counter.'),
      o?el('div.wr-line',el('div.wr-ways',o.ways.map((w,i)=>el('button'+(i===cur.way?'.on':''),{type:'button','aria-label':'Colours '+(i+1),'aria-pressed':String(i===cur.way),style:`background:linear-gradient(135deg,${w[0]} 50%,${w[1]} 50%)`,onclick:()=>{cur={...cur,way:i};info();draw()}}))),
        o.k&&o.k!=='none'?el('button.wr-hat',{type:'button','aria-pressed':String(!!cur.hat),onclick:()=>{cur={...cur,hat:cur.hat?0:1};info();draw()}},cur.hat?'Headwear on':'Headwear off'):null):'');
    const w=worn();go.disabled=w||!own&&S.coins<o.price;go.textContent=w?'You are wearing it':own?'Wear it':S.coins<o.price?`${o.price-S.coins} coins short`:'Buy it and wear it'};
  const cards=()=>[...grid.children],pick=(id,focus)=>{const w=wrFit(),o=OF_BY[id]||null;cur=o&&w.o===o?w:{o,way:0,hat:1};for(const b of cards()){const on=b.dataset.id===id;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&focus){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}}info();draw()};
  const b_on=id=>(cur.o?cur.o.id:'')===id&&!!grid.querySelector('.on');
  const list=()=>{const L=ids.filter(id=>cat==='all'||id&&OF_BY[id].cat===cat);
    grid.replaceChildren(...L.map(id=>{const o=OF_BY[id],own=mine(id);return el('button.wr-item'+(own?'.own':''),{type:'button',role:'option','data-id':id,onclick:e=>{/* a controller has one button: the second press on the same card buys or wears it */if(!e.isTrusted&&b_on(id))wear();else pick(id,1)},ondblclick:()=>go.click()},el('i'),el('b',o?o.n:'Your own jacket'),el('small',own?'Yours':String(o.price)))}));
    tabs.replaceChildren(...[['all','All '+(ids.length-1)],...OF_CATS.filter(c=>ids.some(i=>i&&OF_BY[i].cat===c[0]))].map(([k,n])=>el('button'+(k===cat?'.on':''),{type:'button',role:'tab','aria-selected':String(k===cat),onclick:()=>{cat=k;list();pick(grid.firstElementChild.dataset.id);tabs.querySelector('.on').focus()}},n)));
    if(!L.length)grid.append(el('p','Nothing here yet.'));thumbs()};
  /* pictures come a few at a time, so that the room opens at once */
  function thumbs(){cancelAnimationFrame(raf);const todo=cards().filter(b=>b.dataset.id!==undefined&&!b.querySelector('canvas'));const step=()=>{const t=performance.now();while(todo.length&&performance.now()-t<9){const b=todo.shift(),k=face+b.dataset.id;let c=wrThumb.get(k);if(!c){c=wrSnap({...wrHero(),fit:b.dataset.id?b.dataset.id+':0:1':''},192,.4,{y:.67,d:3.2,up:.3});if(wrThumb.size>90)wrThumb.clear();wrThumb.set(k,c)}b.firstElementChild.replaceChildren(copyOf(c,''))}if(todo.length&&!out)raf=requestAnimationFrame(step)};step()}
  const wear=()=>{const o=cur.o;if(worn())return;const dress=()=>{const h=wrHero();if(o)h.fit=code(cur);else delete h.fit;hlDress();save()};
    if(!mine(o?o.id:'')){if(S.coins<o.price)return snd('miss');pay(o.price);ofOwn()[o.id]=1;snd('up');hud()}else snd('tap');dress();for(const b of cards())if(b.dataset.id===(o?o.id:'')){b.classList.add('own');b.lastElementChild.textContent='Yours'}info();go.blur();const s=grid.querySelector('.on');if(s)s.focus({preventScroll:true})};
  const leave=()=>{if(out)return;out=true;wrOpen=null;cancelAnimationFrame(raf);root.close();root.remove();mode=was;clearEnts();if(done)done()};
  go.onclick=wear;
  root.append(el('div.wr-band',el('section.wr-you',el('div.wr-line',el('h1',shop?'Clothes':'Wardrobe'),purse),pic_,card,go),el('section.wr-rails',tabs,grid)),el('footer',el('span',el('kbd','Arrows'),'Choose'),el('span',el('kbd','Enter'),shop?'Buy or wear':'Wear'),el('span',el('kbd','Q  E'),'Turn round'),el('button.wr-out',{type:'button'},'Leave')));
  root.oncancel=e=>{e.preventDefault();leave()};root.querySelector('.wr-out').onclick=leave;root.onkeyup=e=>e.stopPropagation();
  root.onkeydown=e=>{e.stopPropagation();const k=e.key,L=cards(),i=L.findIndex(b=>b.classList.contains('on'));if(k==='q'||k==='Q'||k==='e'||k==='E'){turn+=/q/i.test(k)?-PI/4:PI/4;draw();return}
    if(!grid.contains(e.target))return;const n=getComputedStyle(grid).gridTemplateColumns.split(' ').length,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[k];if(d&&L[i+d]){e.preventDefault();pick(L[i+d].dataset.id,1)}else if(d)e.preventDefault();else if(k==='Enter'){e.preventDefault();if(!e.repeat)wear()}};
  wrOpen=root;mode='talk';document.body.append(root);root.showModal();list();pick(cur.o&&ids.includes(cur.o.id)?cur.o.id:'',1);
}
/* ---------- where you find it ---------- */
/* the tailor: the rails first, colours by the piece under it */
{const o=HL_SH.tailor.open;HL_SH.tailor.open=function(re){const r=o.call(this,re),box=$('sheet').querySelector('.bd')||$('sheet'),h=box.querySelector('h3'),w=wrFit().o;if(!h)return r;
  h.before(el('button.coral.wr-door',{onclick:()=>wrRoom(1,re)},`Look through the rails: ${OF_LIST.length} outfits`),w?el('p',`You are wearing "${w.n}". The pieces below show again when you take it off.`):'',w?el('button',{onclick:()=>{delete wrHero().fit;hlDress();save();re()}},'Take it off'):'');return r}}
/* the barber also does faces */
{const o=HL_SH.barber.open;HL_SH.barber.open=function(re){const r=o.call(this,re),box=$('sheet').querySelector('.bd')||$('sheet'),b=ofBaseOf(wrHero().base);
  box.append(el('h3','The face, for an extra twenty-five'),el('div.row',{style:'flex-wrap:wrap'},OF_EXTRAS.map(([k,n])=>el('button'+(b.extra.includes(k)?'.on':'.sun'),{onclick:()=>{const on=b.extra.includes(k),f=()=>{wrHero().base=b.build+':'+(on?b.extra.filter(q=>q!==k):[...b.extra,k]).join(',');hlDress();re()};on?(f(),save()):hlPay(25,f)}},n))));return r}}
/* your own wardrobe at home */
{const o=useFurn;useFurn=async function(f,...a){if(f.k==='wardrobe'&&room&&room.n==='Your room')return wrRoom(0);return o(f,...a)}}
