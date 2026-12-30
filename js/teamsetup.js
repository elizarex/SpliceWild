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

async function tfSetup(pTeam,opt={}){
  const q=tfPrefs();
  if(B||opt.spectate||!(opt.ixPair||opt.ixTag))return pTeam;
  const fit=pTeam.filter(c=>c.hp>0);
  if(fit.length<2)return pTeam;
  const lineup=fit.slice(),list=el('div.tf-list',{'aria-live':'polite'}),note=el('span');
  const portraits=new Map(fit.map(c=>[c,pic(c,128)]));
  function draw(){
    const ask=q.order==='ask';
    note.textContent=ask?'This line-up lasts one fight. Your settings are saved.':'Using Team page order. Choose Ask to move fighters.';
    list.replaceChildren(...(ask?lineup:fit).map((c,i)=>{
      const move=(step,label,arrow)=>el('button',{type:'button',disabled:!lineup[i+step],
        'aria-label':'Move '+nameOf(c)+' '+label,onclick:()=>{
          lineup.splice(i,1);lineup.splice(i+step,0,c);draw();
          const buttons=list.children[i+step].querySelectorAll('button');
          const same=buttons[step<0?0:1];
          (same.disabled?list.children[i+step].querySelector('button:enabled'):same).focus();
        }},arrow);
      return el('div.tf-slot.sk-well',el('strong',String(i+1)),portraits.get(c),
        el('div',el('b',nameOf(c)),el('small','Lv '+c.lv+'   '+c.hp+'/'+maxHp(c)+' HP')),
        ask?[move(-1,'up','↑'),move(1,'down','↓')]:null);
    }));
  }
  draw();
  const start=el('button.tf-start.sk-raise',{type:'button'},'Start fight');
  const dialog=el('dialog.tf-setup',{'aria-labelledby':'tf-title'},
    el('header',el('h2.sk-title',{id:'tf-title'},'Team fights'),
      el('strong',({death:'Deathblow',brawl:'Brawl'})[S.bmode]||'Classic')),
    el('div.tf-grid',tfOptions(q,key=>{if(key==='order')draw()}),el('section',el('b','Fighting order'),list)),
    el('footer',note,start));
  const prior=mode;
  mode='talk';keys.clear();
  try{
    document.body.append(dialog);dialog.showModal();start.focus();
    await new Promise(resolve=>{
      start.onclick=resolve;
      dialog.oncancel=e=>{e.preventDefault();start.focus()};
      dialog.onkeydown=e=>{e.stopPropagation();if(e.repeat&&['Enter',' '].includes(e.key))e.preventDefault()};
    });
    S.tf=tfClean(q);save();
    if(q.order==='team')return pTeam;
    let i=0;
    return pTeam.map(c=>c.hp>0?lineup[i++]:c);
  }finally{
    dialog.close();dialog.remove();keys.clear();mode=prior;
  }
}
