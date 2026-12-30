// The save holds preferences. Each battle gets its own copy.
function tfClean(q){
  return {
    style:q?.style==='strikers'?'strikers':'tag',
    heal:['slow','off'].includes(q?.heal)?q.heal:'normal',
    calls:[1,5].includes(q?.calls)?q.calls:3,
    order:q?.order==='ask'?'ask':'team',
    partner:['attack','cover'].includes(q?.partner)?q.partner:'auto'
  };
}
function tfPrefs(){return tfClean(S?.tf)}
{const read=cleanSave;cleanSave=raw=>{
  const d=read(raw);d.tf=tfClean(d.tf);return d;
}}

function tfOptions(q=tfPrefs(),change=()=>{if(!B){S.tf=tfClean(q);save()}}){
  const box=el('div.tf-options');
  function choice(key,value,label,hint){
    const active=q[key]===value;
    return el('button'+(active?'.sun':''),{type:'button','aria-pressed':String(active),
      'data-tf':key+'-'+value,disabled:!!B,onclick:()=>{
        if(B||active)return;
        q[key]=value;change(key);draw();
        box.querySelector('[data-tf="'+key+'-'+value+'"]').focus({preventScroll:true});
      }},label,hint?el('small',hint):null);
  }
  const row=(key,title,choices)=>el('div.tf-row',{role:'group','aria-label':title},
    el('b',title),el('div.tf-buttons',choices.map(([v,n])=>choice(key,v,n))));
  function draw(){
    const tag=q.style==='tag';
    box.replaceChildren(
      el('div.tf-styles',
        choice('style','tag','Tag','Swap fighters and rest on the bench.'),
        choice('style','strikers','Strikers','Fight until you fall. Call for help a few times.')),
      tag?row('heal','Bench healing',[['off','Off'],['slow','Slow'],['normal','Normal']]):
        row('calls','Striker calls',[[1,'1'],[3,'3'],[5,'5']]),
      row('order','Fighting order',[['ask','Ask before each fight'],['team','Team page']]),
      row('partner','Partner action',[['auto','Auto'],['attack','Attack'],['cover','Cover']]),
      el('div.tf-note',tag?
        (S.bmode==='brawl'?'Tab swaps fighters, even mid-combo. F calls your partner.':
          'Swap for free every other turn. Your partner can attack or cover you.'):
        'No swaps or bench healing. Get one call back when a teammate falls.'));
  }
  draw();return box;
}

/* The order screen: your team down the left, theirs down the right, one choice in the middle. */
async function tfSetup(pTeam,opt={},foes=[]){
  const q=tfPrefs();
  if(B||opt.spectate||!(opt.ixPair||opt.ixTag))return pTeam;
  const fit=pTeam.filter(c=>c.hp>0);
  if(fit.length<2)return pTeam;
  const lineup=fit.slice(),rivals=[].concat(foes||[]).filter(c=>c&&c.g&&c.mv);
  const portraits=new Map([...fit,...rivals].map(c=>[c,pic(c,256)]));
  const you=el('div.tf-side.you',{role:'group','aria-label':'Your team'});
  const face=(tag,props,c,i,info)=>el(tag,props,portraits.get(c),
    el('span.tf-plate',el('strong',String(i+1)),el('span',el('b',nameOf(c)),el('small',info))));
  function draw(){
    you.replaceChildren(...lineup.map((c,i)=>face('button.tf-face',{type:'button',
      'aria-label':nameOf(c)+', number '+(i+1)+(i?'. Send in first':''),onclick:()=>{
        if(!i)return;
        lineup.splice(i,1);lineup.unshift(c);
        if(q.order!=='ask'){q.order='ask';rules()}
        draw();
        you.firstChild.focus({preventScroll:true});cbSlide(you.firstChild,0,70,0,200,0);
      }},c,i,'Lv '+c.lv+'  '+c.hp+'/'+maxHp(c)+' HP')));
  }
  const them=el('div.tf-side.them',{role:'group','aria-label':'Their team'},
    rivals.map((c,i)=>face('div.tf-face',{},c,i,'Lv '+c.lv)));
  let options;
  function rules(){
    const next=tfOptions(q,key=>{
      if(key==='order'&&q.order==='team'){lineup.splice(0,lineup.length,...fit);draw()}
    });
    options?.replaceWith(next);options=next;
  }
  draw();rules();
  const start=el('button.tf-start',{type:'button'},'Start fight');
  const more=el('button.tf-more',{type:'button','aria-expanded':'false',onclick:()=>{
    const open=dialog.classList.toggle('rules');
    more.setAttribute('aria-expanded',String(open));more.textContent=open?'Fewer rules':'More rules';
  }},'More rules');
  const dialog=el('dialog.tf-setup',{'aria-labelledby':'tf-title'},you,
    el('div.tf-mid',
      el('div.tf-head',el('h2',{id:'tf-title'},'Team fights'),
        el('strong',({death:'Deathblow',brawl:'Brawl'})[S.bmode]||'Classic')),
      el('div.tf-vs',{'aria-hidden':'true'},'VS'),options,more,
      el('p','Press one of your fighters to send it in first. The order lasts one fight.'),start),them);
  const prior=mode;
  mode='talk';keys.clear();
  try{
    document.body.append(dialog);dialog.showModal();start.focus();
    cbSlide(you,-innerWidth*.25,0,0,260,0);cbSlide(them,innerWidth*.25,0,0,260,0);
    await new Promise(resolve=>{
      start.onclick=resolve;
      dialog.oncancel=e=>{e.preventDefault();start.focus()};
      dialog.onkeydown=e=>{e.stopPropagation();
        const d={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];
        if(d){e.preventDefault();pzMove(d);return}
        if(e.repeat&&['Enter',' '].includes(e.key))e.preventDefault()};
    });
    S.tf=tfClean(q);save();
    if(q.order==='team')return pTeam;
    let i=0;
    return pTeam.map(c=>c.hp>0?lineup[i++]:c);
  }finally{
    dialog.close();dialog.remove();keys.clear();mode=prior;
  }
}
