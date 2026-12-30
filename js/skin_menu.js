/* The screens' new clothes: which book is open, its picture page, its help line, Q and E for the tabs, and the pause band. */
const SKM={
  /* [family, faint word on the band, title test, line for the trough] */
  F:[['team','Companions',/^(Team|Breeding|Pick a parent|Choose your first|Who takes|Which)/,'Point at a monster to see it. Click to open its page.'],
    ['bag','Satchel',/^(Bag|Teach|A weapon)/,'Everything you carry.'],
    ['dex','Field notes',/^(Field guide|Goals|Letterboxes|Snapshot|Who stands)/,'What you have learned so far.'],
    ['fuse','Laboratory',/^Fusion/,'Two bodies in, one body out.'],
    ['forge','Workshop',/^(Move Factory|Pick a chip|Fresh off|Blacksmith)/,'Hot metal. Mind your sleeves.'],
    ['luck','House rules',/^(High or low|Monster derby|Prize|Lucky|Bet|Step into)/,'Spend what you can lose.'],
    ['cup','Champions',/(Cup|Tournament|Spliceleague|champions)/,'Win, and go through to the next round.'],
    ['opt','System',/^(Options|Lift|Billboards)/,'Changes are saved at once.'],
    ['map','Travel',/(island$|Railway|Tickets)/,'Pick a place to go.'],
    ['shop','Market',/^(Shop|Your garage)/,'Point at a price to buy.'],
    ['dine','On the menu',/^(Dinner for|Supper$)/,'Point at a dish. You settle up when the plate is clean.'],
    ['bar','House measures',/^$a/,'One is plenty. Two is not enough. Three is a story.']],
  hue:{'#5a4230':'shop','#4a5a78':'shop','#b8405a':'luck','#8a2a3a':'shop','#4a4a8a':'shop','#a84a72':'shop','#8a6a1a':'opt','#7a5230':'shop','#4a5068':'shop','#2a7a74':'shop','#3a4458':'dex','#7a2440':'shop','#c8402c':'shop','#a8321c':'shop','#5a6a88':'forge','#6a4fc2':'fuse','#c96a14':'forge','#a3402f':'team','#7a4fb0':'map','#a8741a':'cup','var(--teal)':'bag','var(--coral)':'team'},
  fam(t,c,b){if(t.endsWith('· Parts workshop'))return ['forge','Workshop',null,'Turn to inspect the fit. Apply keeps this look. Reset shows the inherited parts.'];if(SKM.next){const n=SKM.next;SKM.next=0;return SKM.F.find(f=>f[0]===n)}const f=SKM.F.find(f=>f[2].test(t));if(f)return f;const k=b.querySelector('#nick')?'team':b.querySelector('.bracket')?'cup':b.querySelector('#mapbox,.mtmap')?'map':SKM.hue[c]||'cup';return SKM.F.find(f=>f[0]===k)},
  lead(){try{const c=S&&S.party[0];return c?pic(c):el('i.spk')}catch(e){return el('i.spk')}}
};
{
  const sheet=$('sheet'),panel=$('panel'),body=$('pbody'),head=panel.querySelector('header'),
    word=el('div.skword'),coin=el('div.skcoin'),help=el('div.skhelp'),line=el('p'),pg=el('aside.skpic');
  let base='',cur=null,note=null;help.setAttribute('aria-hidden','true');pg.setAttribute('aria-hidden','true');pg.hidden=true;coin.hidden=true;word.setAttribute('aria-hidden','true');
  head.append(coin,word);panel.append(pg,help);help.append(line);
  const say_=t=>{if(line.textContent!==t)line.textContent=t;line.classList.toggle('long',t.length>88)};
  /* the picture page shows whatever row or card you point at */
  const show_=b=>{
    const c=b&&b.querySelector('canvas');if(!c||b===cur)return;cur=b;for(const q of body.querySelectorAll('.at'))q.classList.remove('at');b.classList.add('at');
    const v=document.createElement('canvas');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);
    const nm=b.querySelector('b'),inf=el('div.in');if(b.matches('.pick'))for(const n of b.childNodes)if(n!==nm&&n!==c&&!(n.matches&&n.matches('.mini,.corner,p')))inf.append(n.cloneNode(true));else;
    pg.replaceChildren(v,el('b.nm',nm?nm.textContent:''),inf);if(window.cbPage)cbPage(pg,b)};
  const SRC='button.pick,.item:has(>canvas)';
  const dress=()=>{
    if(sheet.hidden)return;
    /* a leading remark moves to the trough */
    note=[...body.children].find(e=>!e.matches('.tabs'));if(note&&!(note.matches('p.tiny')&&!note.querySelector('button,input')&&note.textContent.length<190))note=null;
    for(const e of body.querySelectorAll('.skh'))if(e!==note)e.classList.remove('skh');if(note)note.classList.add('skh');
    say_(note?note.textContent:base);
    const f=sheet.dataset.fam,has=!body.querySelector('.cols,.stage,.slot,.donors,#mapbox,.mtwrap,.denrow,.bracket,[style*="repeat(3"]')&&f!=='luck'&&f!=='map',src=has?[...body.querySelectorAll(SRC)]:[];
    pg.hidden=!src.length;if(src.length){if(!cur||!body.contains(cur)){cur=null;show_(src.find(e=>e.matches('.item')&&!e.matches('.list *'))||src.find(e=>!e.matches('.dim'))||src[0])}}else cur=null;
  };
  new MutationObserver(dress).observe(body,{childList:true,subtree:true,characterData:true});
  const o=openPanel;openPanel=function(t,c,b,x){
    const r=o(t,c,b,x),f=SKM.fam(String(t),c,body);sheet.dataset.fam=f[0];base=/^Choose your/.test(t)?'One of them goes with you. Point, then click.':/^(Breeding|Pick a parent)/.test(t)?'Two parents, one egg. Neither of them minds.':body.querySelector('.stage>canvas.pop')?'Say hello.':body.querySelector('#nick')?'Click the name to change it.':f[3];word.replaceChildren(el('i',f[1]));
    coin.hidden=!S||S.coins==null||!/^(shop|bag|luck|forge|fuse|cup|dine|bar)$/.test(f[0]);if(!coin.hidden)coin.replaceChildren(el('small','Coins'),String(S.coins));
    $('ptitle').style.fontSize=String(t).length>24?'clamp(15px,2.3vh,21px)':'';$('ptitle').style.whiteSpace=String(t).length>34?'normal':'';
    help.replaceChildren(SKM.lead(),line);dress();return r};
  const over=e=>{if(sheet.hidden||!e.target.closest)return;if(!pg.hidden){const s=e.target.closest(SRC);if(s&&body.contains(s))show_(s)}
    const b=e.target.closest('button,.item');if(!b||!body.contains(b))return;const t=b.title||(b.matches('.pick.dim')?'':b.dataset.help)||'';say_(t||(note?note.textContent:base))};
  body.addEventListener('pointerover',over);body.addEventListener('focusin',over);
  new MutationObserver(()=>{if(!coin.hidden&&S&&coin.lastChild&&coin.lastChild.textContent!==String(S.coins))coin.lastChild.textContent=String(S.coins)}).observe(body,{childList:true,subtree:true,characterData:true});
  /* Q and E turn the ribbon tabs */
  addEventListener('keydown',e=>{if(sheet.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches&&e.target.matches('input,textarea,select'))return;const k=e.key.toLowerCase();if(k!=='q'&&k!=='e')return;
    const T=body.querySelector(':scope>.tabs:first-child');if(!T)return;const L=[...T.querySelectorAll('button:not(:disabled)')],i=L.findIndex(b=>b.matches('.on'));if(L.length<2||i<0)return;e.preventDefault();e.stopImmediatePropagation();L[(i+(k==='e'?1:L.length-1))%L.length].click()},true);

  /* every speaker keeps one colour */
  const TC=[['#d5302b','#5a0705'],['#2f56e8','#0b1466'],['#1fae3d','#063d16'],['#d99a1c','#5a3404'],['#8a4ae0','#2c0f62'],['#e07818','#5a2404'],['#1a9cc4','#053c58'],['#d43a8c','#560a38']],talk=$('talk');
  new MutationObserver(()=>{let h=0;for(const c of $('who').textContent)h=h*31+c.charCodeAt(0)>>>0;const[c,d]=TC[h%8];talk.style.setProperty('--c',c);talk.style.setProperty('--d',d)}).observe($('who'),{childList:true,characterData:true,subtree:true});

  /* pause: Escape while walking */
  let P_=null;const free=()=>isFree()&&!$('vn')&&!$('film')&&!$('snap')&&!$('chase')&&!$('rally')&&!P_;
  const off=()=>{if(!P_)return;P_.remove();P_=null;keys.clear();if(mode==='pause')mode='world'};
  window.skPause=()=>{if(!free()||!S)return;mode='pause';keys.clear();P.path=[];const g=nextGoal(),B_=(n,f,c='')=>el('button'+c,{onclick:f},n);
    P_=el('div',{id:'skpause',role:'dialog','aria-modal':'true','aria-label':'Paused'},el('div.bd',el('h2','Pause'),el('p',g?tx(g[2]):'Every goal is done.'),el('div.st',B_('Carry on',off,'.coral'),B_('Options',()=>{off();settingsPanel()}),B_('Save',()=>{off();save(true);toast('Saved.')}),B_('Title screen',()=>{off();save(true);toTitle()}))));
    document.body.append(P_);P_.querySelector('button').focus()};
  addEventListener('keydown',e=>{
    if(P_){if(P_.skKey&&P_.skKey(e)){e.preventDefault();e.stopImmediatePropagation();return}if(e.key==='Enter'||e.key===' '){e.stopImmediatePropagation();return}e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){if(!e.repeat)off();return}
      const d=e.key==='Tab'?e.shiftKey?-1:1:{ArrowUp:-1,w:-1,ArrowDown:1,s:1}[e.key];if(d){const L=[...P_.querySelectorAll('button')];L[(L.indexOf(document.activeElement)+d+L.length)%L.length].focus()}return}
    if(e.key==='Escape'&&!e.repeat&&free()){e.preventDefault();e.stopImmediatePropagation();skPause()}},true);
}
