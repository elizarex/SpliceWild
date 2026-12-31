/* Six islands at once. Prefix slt. Loaded before game.js, which asks it where to read and write.
   Slot 1 is the save that everybody already had: same name in the browser, same document in the account, never moved.
   Nothing is ever thrown away at once: what you delete or replace waits in the bin until the next time. */
const SLT_N=6,sltKey=n=>n===1?'splicewild.save':'splicewild.save.'+n,SLT_BIN='splicewild.bin';
let SLOT=1,sltBusy=0,sltDlg=null;const sltCloud={},sltMem={};
const sltGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},sltDrop=k=>{try{localStorage.removeItem(k)}catch(e){}};
/* a full browser: the little pictures go first, then it stays in memory and in the account */
function sltPut(k,v){try{localStorage.setItem(k,v);return true}catch(e){for(let i=1;i<=SLT_N;i++)sltDrop('splicewild.pic.'+i);try{localStorage.setItem(k,v);return true}catch(q){return false}}}
const sltRaw=n=>sltMem[n]||sltGet(sltKey(n));
/* null: empty. {bad:1}: something is there that cannot be read, so it is not empty and nothing goes over it by itself */
function sltRead(n){const j=sltRaw(n);if(!j)return null;try{const d=JSON.parse(j);return d&&typeof d==='object'&&d.seed!==undefined?{n,d,t:+d.t||0}:{n,bad:1,t:0}}catch(e){return{n,bad:1,t:0}}}
const sltAll=()=>Array.from({length:SLT_N},(_,i)=>sltRead(i+1)),sltLatest=()=>sltAll().filter(s=>s&&!s.bad).sort((a,b)=>b.t-a.t)[0]||null,sltFree=()=>{const i=sltAll().findIndex(s=>!s);return i<0?0:i+1};
function sltWrite(n,j){const ok=sltPut(sltKey(n),j);if(ok)delete sltMem[n];else sltMem[n]=j;return ok}
function sltUse(n){clearTimeout(saveT);SLOT=n;KEY=sltKey(n);cloud=sltCloud[n]||null;cloudT=0}
const sltUp=(n,j,t)=>{const r=sltCloud[n];if(r)r.set({json:j,t}).catch(()=>{})};
/* into the bin, with its number and picture */
function sltBin(n){const j=sltRaw(n);if(j)sltPut(SLT_BIN,JSON.stringify({n,j,p:sltGet('splicewild.pic.'+n)||''}))}
function sltClear(n){sltBin(n);delete sltMem[n];sltDrop(sltKey(n));sltDrop('splicewild.pic.'+n);const t=Date.now();sltPut('splicewild.gone.'+n,String(t));sltUp(n,'',t)}
function sltSet(n,j,pic){sltDrop('splicewild.gone.'+n);sltWrite(n,j);if(pic)sltPut('splicewild.pic.'+n,pic);else sltDrop('splicewild.pic.'+n);let t=0;try{t=+JSON.parse(j).t||0}catch(e){}sltUp(n,j,t)}
const sltBinned=()=>{try{const b=JSON.parse(sltGet(SLT_BIN));return b&&b.j?b:null}catch(e){return null}};
/* ---------- the account: six documents, each looked at by itself ---------- */
async function sltLink(db,id){
  const L=await Promise.all(Array.from({length:SLT_N},async(_,i)=>{const n=i+1,ref=db.doc('data/users/'+id+'/save'+(n===1?'':n));try{const s=await ref.get();return{n,ref,d:s.exists?s.data():null}}catch(e){return{n,fail:1}}}));
  const good=j=>{try{const g=JSON.parse(j);return g&&typeof g==='object'}catch(e){return false}},has=q=>!!(q.d&&q.d.json&&good(q.d.json));
  /* you were quicker than the account, and began a new island where an old one lives: the new one moves over */
  const me=L[SLOT-1];if(S&&!me.fail&&has(me)&&JSON.parse(me.d.json).seed!==S.seed){const to=L.find(q=>!q.fail&&!has(q)&&!sltRead(q.n));
    if(to){const from=SLOT,j=sltRaw(from),p=sltGet('splicewild.pic.'+from);if(j){sltWrite(to.n,j);if(p)sltPut('splicewild.pic.'+to.n,p)}delete sltMem[from];sltDrop(sltKey(from));sltDrop('splicewild.pic.'+from);clearTimeout(saveT);SLOT=to.n;KEY=sltKey(to.n);setTimeout(()=>save(true),0)}
    else me.fail=1}
  for(const q of L){if(q.fail)continue;sltCloud[q.n]=q.ref;if(!has(q))continue;const l=sltRead(q.n),gone=+sltGet('splicewild.gone.'+q.n)||0,t=+q.d.t||0;
    if(!l&&gone&&t<=gone){sltUp(q.n,'',gone);continue}
    if((!l||l.bad||t>l.t+1000)&&!(S&&SLOT===q.n))sltWrite(q.n,q.d.json)}
  if(L.every(q=>q.fail))throw Error('no account');cloud=sltCloud[SLOT]||null;cloudState='ok'}
/* ---------- a small picture of where you were ---------- */
let sltPicT=0;
function sltPic(now){if(now<sltPicT||mode!=='world'||!S||!$('sheet').hidden||sltDlg||document.hidden)return;sltPicT=now+30000;if(!sltRaw(SLOT))return void(sltPicT=now+4000);
  try{const c=document.createElement('canvas');c.width=256;c.height=144;const x=c.getContext('2d'),w=GLC.width,h=GLC.height,k=Math.min(w/256,h/144);x.drawImage(GLC,(w-256*k)/2,(h-144*k)/2,256*k,144*k,0,0,256,144);localStorage.setItem('splicewild.pic.'+SLOT,c.toDataURL('image/jpeg',.62))}catch(e){}}
/* ---------- the page with the six ---------- */
const sltWhen=t=>{if(!t)return'';const d=new Date(t),n=new Date(),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),k=Math.round((day(n)-day(d))/864e5),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');return k===0?'Today, '+h:k===1?'Yesterday, '+h:d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})+', '+h};
/* how: 'load' and 'new' on the title, 'play' while you are on an island */
function sltOpen(how){
  if(sltDlg)return;const back=mode;if(how==='play'){save(true);mode='talk'}
  const D=sltDlg=el('dialog.slt',{'aria-label':'Save slots'}),grid=el('div.slt-grid'),say=el('p.slt-say',{role:'status'}),undo=el('button.slt-undo',{type:'button'});let sure='',copy=0;
  const shut=()=>{if(sltDlg!==D)return;sltDlg=null;D.close();D.remove();if(how==='play'&&mode==='talk')mode=back;if(mode==='title')sltTitle()};
  const tell=t=>{say.textContent=t},base=()=>how==='new'?'All six are full. Pick the one that makes room. It waits in the bin, in case you miss it.':how==='play'?`Saved in slot ${SLOT}. Pick an empty one to keep a copy there.`:'Pick an island. Each one saves by itself, in its own slot.';
  /* anything that puts something away asks twice */
  const twice=(k,t,f)=>{if(sure===k){sure='';f();return}sure=k;draw(k);tell(t)};
  const go=n=>{const s=sltRead(n);if(!s||s.bad)return tell('That save is damaged and was not opened. It has been left as it is.');shut();if(S){save(true);$('sheet').hidden=true;toTitle()}sltPlay(n)};
  const fresh=n=>{shut();sltNew(n)};
  const put=(from,to)=>{if(sltRead(to))sltBin(to);sltSet(to,sltRaw(from),sltGet('splicewild.pic.'+from));copy=0;sure='';draw('c'+to);tell(`Slot ${to} is now a copy of slot ${from}.`)};
  function card(n){const s=sltRead(n),d=s&&s.d,here=how==='play'&&n===SLOT,p=sltGet('splicewild.pic.'+n),ask=sure.slice(1)===String(n)?sure[0]:'';
    const pt=d&&Array.isArray(d.party)?d.party:[],rb=d&&d.rib&&d.rib.won?Object.keys(d.rib.won).length:0,nm=c=>String(c&&(c.nick||(Array.isArray(c.nm)?c.nm.join(''):''))||'Somebody').slice(0,16);
    const main=el('button.slt-main',{type:'button','data-k':'c'+n},el('span.slt-pic',p&&/^data:image\/jpeg;base64,/.test(p)?el('img',{src:p,alt:''}):el('i',s?'':'+')),el('b.slt-no',String(n)),
      el('span.slt-tx',el('strong',s?s.bad?'Damaged':String(d.name||'An island').slice(0,22):'Empty'),
        el('span',s?s.bad?'It cannot be read. It is left as it is.':`Trainer Lv ${d.tl&&d.tl.lv||1}  ·  ${rb} ${rb===1?'ribbon':'ribbons'}  ·  ${Math.round(+d.coins||0)} coins`:how==='play'?'Keep a copy here':copy?'Copy it here':'Start a new island here'),
        el('small',s&&!s.bad?pt.slice(0,3).map(nm).join(', ')+(pt.length>3?` and ${pt.length-3} more`:''):''),
        el('em',ask==='c'?how==='play'?'Press again to go there':'Press again to replace it':here?'You are here':s&&!s.bad?sltWhen(s.t):'')));
    main.onclick=()=>{
      if(copy){if(n===copy){copy=0;draw('c'+n);return tell(base())}const f=copy;return s?twice('c'+n,`Slot ${n} is taken. Press again to put slot ${f} over it.`,()=>put(f,n)):put(f,n)}
      if(how==='new')return twice('c'+n,`This replaces slot ${n}. Press again if you mean it.`,()=>{sltClear(n);fresh(n)});
      if(how==='play'){if(here){save(true);draw('c'+n);return tell('Saved.')}if(!s)return put(SLOT,n);return twice('c'+n,`Slot ${SLOT} is saved. Press again to go to slot ${n}.`,()=>go(n))}
      s?go(n):fresh(n)};
    const c=el('div.slt-card'+(here?'.here':'')+(s?'':'.none')+(ask?'.ask':'')+(copy===n?'.from':''),main);
    if(s&&how!=='new'&&!copy)c.append(el('div.slt-row',s.bad?null:el('button',{type:'button','data-k':'y'+n,onclick:()=>{copy=n;sure='';draw('c'+n);tell(`Where should the copy of slot ${n} go?`)}},'Copy'),here?null:el('button.no',{type:'button','data-k':'d'+n,onclick:()=>twice('d'+n,`This empties slot ${n}. Press again if you mean it.`,()=>{sltClear(n);draw('c'+n);tell(`Slot ${n} is empty. You can still bring it back.`)})},ask==='d'?'Really?':'Delete')));
    return c}
  function draw(k){grid.replaceChildren(...Array.from({length:SLT_N},(_,i)=>card(i+1)));const b=sltBinned();undo.hidden=!b||how==='new';if(b)undo.textContent='Bring back what was in slot '+b.n;const f=k&&grid.querySelector(`[data-k="${k}"]`);if(f)f.focus({preventScroll:true})}
  undo.onclick=()=>{const b=sltBinned();if(!b)return;const to=!sltRead(b.n)?b.n:sltFree();if(!to)return tell('All six are full. Empty one first.');sltSet(to,b.j,b.p);sltDrop(SLT_BIN);sure='';draw('c'+to);tell(`It is back, in slot ${to}.`)};
  D.append(el('header',el('h2.sk-title',how==='new'?'Make room':'Save slots'),el('button.slt-x',{type:'button',onclick:shut},'Back')),grid,el('footer',say,undo));
  const stop=()=>{if(copy||sure){const n=copy||+sure.slice(1);copy=0;sure='';draw('c'+n);tell(base())}else shut()};
  D.addEventListener('cancel',e=>{e.preventDefault();stop()});D.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();stop();return}
    const A={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];if(!A||!e.isTrusted)return;e.preventDefault();const L=[...grid.querySelectorAll('.slt-main')],at=L.findIndex(q=>q.parentNode.contains(document.activeElement)),to=at<0?0:at+A;if(L[to])L[to].focus()});
  document.body.append(D);draw();tell(base());D.showModal();const l=sltLatest(),f=grid.querySelector(`[data-k="c${how==='play'?SLOT:l?l.n:1}"]`);if(f)f.focus({preventScroll:true})}
/* ---------- the title, and going in ---------- */
function sltTitle(){const l=sltLatest(),any=sltAll().some(Boolean);pending=l?l.d:null;showContinue();$('btnSlots').hidden=!any;const n=sltFree();$('btnNew').textContent='New island';$('btnNew').title=n?'Goes into slot '+n:'All six slots are full'}
function sltPlay(n){const s=sltRead(n),was=S;if(!s||s.bad)return;sltUse(n);try{loadGame(s.d)}catch(e){S=was;$('titleNote').textContent='That save is damaged and was not opened. It has been left as it is.'}}
function sltNew(n){if(sltBusy||mode!=='title')return;n=n||sltFree();if(!n)return sltOpen('new');sltBusy=1;setTimeout(()=>{sltBusy=0},2500);sltDrop('splicewild.gone.'+n);sltDrop('splicewild.pic.'+n);sltUse(n);newGame($('seed').value.trim()||newSeed())}
