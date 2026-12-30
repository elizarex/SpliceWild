/* More to a fight, third part: what you see of it. The guts bar and flow pips on the name plates, the temper, what lies on the ground,
   the Assist button, the prompts in a Brawl, and a page in the Guide that says it all in plain words. */
document.head.append(el('style',`
.cxg{position:relative;height:5px;margin:2px 0 3px;border-radius:3px;background:#07060c;box-shadow:inset 0 1px 2px #000,0 1px 0 rgba(255,255,255,.14);overflow:hidden}
.cxg i{position:absolute;inset:0;transform-origin:0 50%;background:linear-gradient(180deg,#d8f6ff,#4fc3ef 45%,#1b6fa8);transition:transform .18s}
.cxg.hot i{background:linear-gradient(180deg,#fff,#ff8adf 45%,#b01f86);animation:cxhot .36s steps(2) infinite}
.cxf{display:inline-flex;gap:3px;margin-left:7px;vertical-align:middle}.cxf i{width:8px;height:12px;transform:skewX(-16deg);border-radius:2px;background:#ffcf3a;box-shadow:0 0 6px #ffb52e,inset 0 1px 0 #fff8}
@keyframes cxhot{50%{opacity:.45}}
#cxgr{position:absolute;left:50%;top:14px;transform:translateX(-50%);padding:4px 14px;border-radius:14px;background:linear-gradient(180deg,#191624,#060509);box-shadow:inset 0 0 0 2px var(--c,#888),0 3px 8px #0008;color:#f1f0ea;font:italic 700 14px var(--body,sans-serif);text-shadow:1px 1px 0 #000;pointer-events:none;z-index:4}
#cxgr small{font-style:normal;font-weight:500;opacity:.75;margin-left:7px}#battle.cine #cxgr{opacity:0}
.cxgd b{color:#ffcf3a}@media (prefers-reduced-motion:reduce){.cxg.hot i{animation:none}}`));
CMD_KEY.assist='V';UI_IC.assist='M8 3a3 3 0 1 0 .01 0zM16 6a2.500 2.500 0 1 0 .01 0zM2 21l3-10h6l2 4 4-3h4l1 9h-3l-1-5-5 4-3-4-1 5z';
/* ---------- the plates ---------- */
{const o=plate;plate=function(s){
  o(s);if(!B||!B.b)return;const p=$('plate'+s),b=B.b.a(s),bar=p.querySelector('.bar'),n=p.querySelector('.n span'),sub=p.querySelector('.sub'),g=clamp((b.gt||0)/CX_GUT_MAX,0,1);
  if(bar)bar.after(el('div.cxg'+(g>.8||b.bk?'.hot':''),{title:'Guts. Full means broken'},el('i',{style:`transform:scaleX(${b.bk?1:g})`})));if(n&&b.fl>0)n.append(el('span.cxf',{title:'Flow '+b.fl},[...Array(b.fl)].map(()=>el('i'))));
  if(sub&&b.bk)sub.prepend(el('span.tag.r2','BROKEN'));if(s===1&&sub&&!BW&&(B.opt.smart||B.opt.boss||B.opt.duel||b.c.lv>=9)){const h=cxTemper();sub.append(el('span.tag',{title:h.t},h.n))}}}
/* ---------- the ground ---------- */
function cxGrTag(){
  let e=$('cxgr');const k=!B||!arena.on?null:BW?(BW.wind>0?'wind':BW.fog>0?'fog':null):B.b.gd&&B.b.gd.k;if(!k){if(e)e.remove();return}
  const g=CX_GR[k];if(e&&e.dataset.k===k)return;if(e)e.remove();e=el('div',{id:'cxgr',style:`--c:${g.c}`},g.n,g.up.length?el('small',`${g.up.join(', ')} up${g.dn.length?' · '+g.dn.join(', ')+' down':''}`):null);e.dataset.k=k;$('battle').append(e)}
{const o=finish;finish=async function(){const e=$('cxgr');if(e)e.remove();return await o()}}
/* ---------- the button ---------- */
function cxAssistBtn(){
  const b=B&&B.b,c=$('acts').querySelector('.cmds');if(!b||!c||b.s[0].team.length<2)return;const i=b.cxBench(0);if(i<0)return;const ac=b.s[0].ac||0,k=b.cxKind(0,i);
  c.prepend(el('button',{onclick:cxDoAssist,disabled:!b.cxCan(0),title:`${nameOf(b.s[0].team[i].c)} leaps in with a ${k==='hit'?'kick':'shield'}. It does not cost your turn`},ac>0?`Assist in ${ac}`:'Assist'))}
{const o=menu;menu=function(){o();if(!isDeath())cxAssistBtn();cxGrTag()}}
{const o=dbMenu;dbMenu=function(){const r=o();cxAssistBtn();return r}}
/* ---------- Brawl ---------- */
{const o=bwHud;bwHud=function(){o();if(!BW)return;const k=$('acts').querySelector('.keys');if(k){for(const n of k.childNodes)if(n.nodeType===3)n.data=n.data.replace('X heavy','X heavy (hold: charge)').replace(' · Esc pause',`${B.b.s[0].team.length>1?' · F friend':''} · T taunt · Esc pause`)}}}
{let t=0;const o=bwTick;bwTick=function(dt){o(dt);if(!BW||(t-=dt)>0)return;t=.09;for(const s of[0,1]){const e=document.querySelector(`#plate${s} .cxg`),b=B.b.a(s);if(e){const g=b.bk?1:clamp((b.gt||0)/100,0,1);e.firstChild.style.transform=`scaleX(${g})`;e.classList.toggle('hot',g>.8)}}cxGrTag()}}
{const o=bwOver;bwOver=function(dt){
  o(dt);const w=BW;if(!w||w.cine||w.over||w.ko)return;const C=stage.cam;
  /* arms getting tired: a blue ring that closes */
  for(const f of w.f){if(!(f.gg>8))continue;const p=project(C,f.x,f.y+topOf(f.s)*.55,f.z);if(p.w>1)continue;const u=f.gg/100,r=lowH*.062;X.save();X.globalAlpha=.4+u*.6;X.lineWidth=3;X.strokeStyle='#0b0820';X.beginPath();X.arc(p.x,p.y,r,0,7);X.stroke();X.lineWidth=2;X.strokeStyle=u>.7?'#ff7ad8':'#6ac8ff';X.beginPath();X.arc(p.x,p.y,r,-PI/2,-PI/2+u*2*PI);X.stroke();X.restore()}
  const say=(s,y,c)=>{X.save();X.font='italic 700 15px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillStyle='#0b0820';for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1]])X.fillText(s,lowW/2+a,y+b);X.fillStyle=c;X.fillText(s,lowW/2,y);X.restore()},y=lowH*.72,bl=Math.floor(bpNow()/110)%2;
  if(w.f[1].st==='broke')say(cxbDuoOk(0)>=0?'Z  FOLLOW-UP     F  TOGETHER':'Z  FOLLOW-UP',y,bl?'#fff':'#ffd84a');else if(w.f[0].st==='broke')say('MASH TO GET UP',y,bl?'#fff':'#9ff0ff');else if(cxbCanRev(0)&&w.f[0].got>1)say('C  REVERSAL',y,bl?'#fff':'#ffb04a')}}
/* ---------- the page in the Guide ---------- */
function cxGuide(){
  const P=(t,...x)=>[el('h3',t),...x.map(s=>el('p',{innerHTML:''},...s.split('*').map((q,i)=>i%2?el('b',q):q)))],T=S.bmode==='brawl';
  return el('div.cxgd',{style:'max-width:760px'},
    ...P('Reading them','*Z* jumps over a sweep, *X* gets out of the way of a shot, *C* counters a fist. Watch the wind-up, press on the white flash.','Every monster has a temper and it is on its name plate. '+Object.values(CX_TEMPER).map(q=>`*${q.n}:* ${q.t}.`).join(' ')),
    ...P('Guts','The thin bar under the health. Being hit fills it, being countered fills it faster. Full, and they are *BROKEN*: on one knee, open, taking half as much damage again. Then you get a *follow-up*. All of this works on you as well.'),
    ...P('Flow','Clean dodges, counters and flawless combos raise it, up to three. A little stronger, a little faster. One clean hit and it is gone.'),
    ...P('Team fights','Choose *Tag* or *Strikers* in Options or before a team fight. Both sides use the same rules. Your choice of Classic, Deathblow or Brawl stays put.',
      '*Tag*: press *Tab* to change fighters. In Brawl you can pass a combo on, but a hit can stop the handover. In turns you can tag for free every other turn. The pale part of the health bar comes back on the bench if healing is on. A knockout wipes it out.',
      '*Strikers*: choose the order, then fight until you fall. The dots show how many calls you have left. A knockout gives your side another call and the winner a little health. Nobody heals on the bench.',
      'Press *F* for your chosen partner action. In turns a call takes your move. Pick a name for attack or cover, or a throw in Strikers. A helper can be hit, so call while your opponent is recovering.'),
    ...P('Other fights','Somebody on your bench can leap in: *V* in a turn-based fight, *F* in a Brawl. A kick from the strong ones, a shield from the solid ones. Then they need a rest.','Two who like you (a heart each) and one enemy on its knees: go in *together*. Once a fight.'),
    ...P('The ground','Big moves leave things behind for everybody. '+Object.values(CX_GR).map(g=>`*${g.n}*${g.up.length?`: good for ${g.up.join(' and ')}`:''}.`).join(' ')+' They mix. Try it.'),
    ...P('In a Brawl','*Hold X* for a charged heavy that goes through a guard. *Space* at the edge kicks off the wall, *Shift* at the edge in the air runs along it, *Shift* in the air dashes once.','*X* beside a lamp post tips it over, beside a pole swings you round it. Block forever and your arms give up: that is the blue ring. *T* taunts, and fills the special bar if you live. Nearly done and being hit? *C*, once: *REVERSAL*.'))}
{const o=guidePanel;guidePanel=function(tab,pick){if(tab!=='fight')return o(tab,pick);o('type');const b=$('pbody'),t=b.querySelector('.tabs');for(const x of t.children)x.classList.toggle('on',x.textContent==='Fighting');while(t.nextSibling)t.nextSibling.remove();t.after(cxGuide())}}
document.head.append(el('style','#battle .plate.foe .cxg{order:1;height:6px;margin:4px 6px 0 14px}#battle .plate.me .cxg{order:3;height:6px;margin:3px 40px 2px 10px}#battle .plate .bar+.cxg{flex:none;align-self:stretch;width:auto}'));
