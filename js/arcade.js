/* The Game Corner: island coins only. Odds are printed on every machine. */
const tally=n=>{S.arc=S.arc||{net:0};S.arc.net+=n;S.coins+=n;hud()};
const netLine=()=>el('p.tiny',{style:'margin-top:10px'},!S.arc||!S.arc.net?'You are even with the house.':S.arc.net>0?`You are ${S.arc.net} coins ahead of the house.`:`The house is ${-S.arc.net} coins ahead of you.`);
const bets=(st,re,l=[10,25,50,100])=>el('div.row',l.map(b=>el('button'+(st.bet===b?'.sun':''),{disabled:S.coins<b||st.busy,onclick:()=>{st.bet=b;re()}},`Bet ${b}`)));
const purse=()=>el('p',{style:'font-size:24px'},`${S.coins} coins`);

/* slots: three reels, five symbols */
function slotsPanel(st){
  if(!st||!st.bet)st={bet:10,reel:[0,1,2],busy:0,msg:'Match three. Two of a kind gives your bet back.'};
  const sym=[SP[0],SP[8],SP[15]],pics=[...sym.map(s=>monSnap(s)),propSnap('crown',()=>{const g=new Geo();g.at(0,0,0);for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283,p=(q,y,R=.55)=>[Math.sin(q)*R,y,Math.cos(q)*R];g.quad(p(a,.1),p(b,.1),p(b,.5),p(a,.5),'gold',WHITE,{n:[Math.sin(a),.3,Math.cos(a)]});if(i%2)g.tri(p(a,.48),p(b,.48),p((a+b)/2,1,.62),'gold',WHITE,{n:[Math.sin(a),.3,Math.cos(a)]})}return g.build()},{y:.5,d:3.6}),propSnap('star',()=>{const g=new Geo();g.at(0,0,0);for(let i=0;i<5;i++){const a=i/5*6.283,p=(q,r)=>[Math.sin(q)*r,.6+Math.cos(q)*r,0];for(const s of[-1,1]){g.tri([0,.6,.16],p(a,.66),p(a+s*.628,.28),'gold',s>0?[1,1,1]:[.8,.8,.8],{n:[s*.5,.4,.8]})}}return g.build()},{y:.6,d:3.4,ry:.2})],W5=[3,3,3,2,1],roll=()=>{let q=live()*12;for(let i=0;i<5;i++){q-=W5[i];if(q<0)return i}return 0},re=()=>slotsPanel(st);
  const cell=i=>copyOf(pics[st.reel[i]],'width:100%;max-width:150px;background:#0a1040;border:2px solid #9fb0ff');
  openPanel('Slots','#a82458',()=>[purse(),el('div',{style:'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;justify-items:center;margin:12px 0',id:'reels'},[0,1,2].map(cell)),el('p',{style:'text-align:center;font-size:24px;min-height:32px'},st.msg),
    el('div.row',{style:'justify-content:center;margin:10px 0'},bets(st,re),el('button.big.coral',{disabled:st.busy||S.coins<st.bet,onclick:spin},st.busy?'Spinning':'Spin')),
    el('p.tiny','Three of a monster pays 6 times the bet, three crowns 15, three stars 50. Over many spins the machine returns about 89 coins for every 100.'),netLine()]);
  async function spin(){if(S.coins<st.bet)return;tally(-st.bet);st.busy=1;st.msg='';re();const out=[roll(),roll(),roll()];
    for(let i=0;i<3;i++){const n=isStill.matches?1:7+i*4;for(let q=0;q<n;q++){for(let j=i;j<3;j++)st.reel[j]=(st.reel[j]+1+(q+j)%2)%5;const R=$('reels');if(!R){st.busy=0;finish();return}R.replaceChildren(...[0,1,2].map(cell));await wait(55)}st.reel[i]=out[i];const R=$('reels');if(R)R.replaceChildren(...[0,1,2].map(cell));snd('hit')}finish();
    function finish(){st.reel=out;st.busy=0;const[a,b,c]=out,k=a===b&&b===c?[6,6,6,15,50][a]:a===b||b===c||a===c?1:0;if(k)tally(st.bet*k);snd(k>1?'win':k?'tap':'lose');st.msg=k>1?`${st.bet*k} coins!`:k?r1(['Two alike. Bet returned.','Two alike. You get your bet back, and a look.','So close to three. Bet returned.']):r1(['Nothing this time.','Three strangers. Nothing.','The machine makes a sorry noise. It is not sorry.']);save();if($('reels'))re();else if(k>1)toast(`The slots paid ${st.bet*k} coins.`)}}
}
/* high or low: the pot grows with every right call, and you can stop whenever you like */
const CARD=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function hiloPanel(st){
  if(!st||!st.bet)st={bet:10,card:live.int(2,12),pot:0,msg:'Will the next card be higher or lower?'};const re=()=>hiloPanel(st),up=(13-st.card)/12,dn=(st.card-1)/12,mul=p=>.96/p;
  const face=c=>el('div',{style:'width:120px;height:168px;background:#fff;color:#1a1238;display:grid;place-items:center;font-size:72px;border:4px solid #0b0820;box-shadow:0 0 0 2px #9fb0ff;margin:10px auto;text-shadow:none'},CARD[c]);
  const call=dir=>{if(!st.pot){if(S.coins<st.bet)return;tally(-st.bet);st.pot=st.bet}const p=dir>0?up:dn;let c;do c=live.int(1,13);while(c===st.card);const ok=dir>0?c>st.card:c<st.card;st.card=c;if(ok){st.pot=Math.floor(st.pot*mul(p));st.msg=`${CARD[c]}. Right. The pot is ${st.pot}.`;snd('up')}else{st.msg=`${CARD[c]}. The pot is gone.`;st.pot=0;snd('lose')}save();re()};
  openPanel('High or low','#1f7a4a',()=>[purse(),face(st.card),el('p',{style:'text-align:center;font-size:24px'},st.msg),
    el('div.row',{style:'justify-content:center;margin:12px 0'},st.card<13?el('button.teal',{disabled:!st.pot&&S.coins<st.bet,onclick:()=>call(1)},`Higher (x${mul(up).toFixed(2)})`):null,st.card>1?el('button.coral',{disabled:!st.pot&&S.coins<st.bet,onclick:()=>call(-1)},`Lower (x${mul(dn).toFixed(2)})`):null,st.pot?el('button.sun',{onclick:()=>{const w=st.pot;st.pot=0;tally(w);snd('win');st.msg=`You take ${w} coins.`;save();re()}},`Take ${st.pot}`):null),
    st.pot?el('p.tiny',{style:'text-align:center'},'One wrong call loses the whole pot.'):el('div.row',{style:'justify-content:center'},bets(st,re)),el('p.tiny',{style:'margin-top:10px'},'Aces are low. A matching card is dealt again. The house keeps about 4 coins in 100 on each call.'),netLine()],()=>{if(st.pot){tally(st.pot);toast(`The dealer slides you your ${st.pot} coins.`);st.pot=0}});
}
/* the derby: five monsters, odds from their real speed */
function derbyPanel(st){
  if(!st||!st.run){const r=live,run=r.shuffle(SP.filter(s=>s.rar<3&&!s.queen)).slice(0,5).map(s=>spawn(s,10,r)),w=run.map(c=>stat(c,'spd')**2.2),t=w.reduce((a,b)=>a+b);st={run,p:w.map(v=>v/t),bet:25,pick:0,busy:0,pos:[0,0,0,0,0],msg:'Pick a runner. Faster ones pay less.'}}
  const re=()=>derbyPanel(st),odds=i=>Math.max(1.1,.9/st.p[i]);
  openPanel('Monster derby','#b4581c',()=>[purse(),el('div.list',{style:'margin:10px 0',id:'lanes'},st.run.map((c,i)=>el('button.lane2'+(st.pick===i?'.sel':''),{disabled:st.busy,onclick:()=>{st.pick=i;re()}},el('span.nm',nameOf(c),el('small',`pays x${odds(i).toFixed(1)}`)),el('span.track',(()=>{const v=pic(c);v.style.left=`calc(${st.pos[i]*100}% - ${st.pos[i]*56}px)`;return v})())))),
    el('p',{style:'text-align:center;font-size:24px;min-height:30px'},st.msg),el('div.row',{style:'justify-content:center'},st.done?el('button.big.sun',{onclick:()=>derbyPanel()},'Next race'):[bets(st,re),el('button.big.coral',{disabled:st.busy||S.coins<st.bet,onclick:race},'Race')]),el('p.tiny',{style:'margin-top:10px'},'Odds come from each runner\'s real speed. The house keeps about 10 coins in 100.'),netLine()]);
  async function race(){
    tally(-st.bet);st.busy=1;st.msg='They are off!';re();let q=live(),win=0;for(let i=0;i<5;i++){q-=st.p[i];if(q<0){win=i;break}}
    const end=st.run.map((_,i)=>i===win?1:.72+live()*.23),ph=st.run.map(()=>live()*6),t0=performance.now(),D=isStill.matches?300:5200;let step=0;
    while(performance.now()-t0<D&&$('lanes')){const u=(performance.now()-t0)/D;st.run.forEach((_,i)=>{const v=clamp01(end[i]*(u+Math.sin(u*9+ph[i])*.05*(1-u)*Math.min(1,u*6)));st.pos[i]=v;const c=$('lanes').children[i].querySelector('canvas');c.style.left=`calc(${v*100}% - ${v*56}px)`;c.style.transform=`translateY(${-Math.abs(Math.sin(u*46+ph[i]))*9}px)`});if(++step%9===0)snd('step');await wait(33)}
    st.pos=end;st.busy=0;st.done=1;const ok=win===st.pick,w=ok?Math.round(st.bet*odds(win)):0;if(w)tally(w);snd(ok?'win':'lose');st.msg=`${nameOf(st.run[win])} wins! ${ok?`You collect ${w} coins.`:r1(['Not yours.','Yours stopped to look at a cloud.','Yours is still running, bless it.'])}`;save();if($('lanes'))re();else toast(st.msg);
  }
}
function prizePanel(){
  const r=makeRng(W.seed+'prize'+S.cup.n),sw=['jian','shamshir','macuahuitl'],L=[...sw.map(id=>({t:SWORDS[id].n,s:`A sword from ${/Empire/.test(SWORDS[id].o)?'the ':''}${SWORDS[id].o}. ${SWORDS[id].t}`,p:Math.round(SWORDS[id].p*.85),pic:()=>swordPic(id,72),own:hasSword(id),go:()=>{S.swords.push(id);toast(`${SWORDS[id].n} is yours. Equip it from the bag.`)}})),{t:'Mystery egg',s:'Something mutated is inside. Nobody will say what.',p:900,own:false,off:S.eggs.length>=4,go:()=>{const k=live.pick(Object.keys(MUTANT)),c=spawn(live.pick(SP.filter(s=>s.rar>=1&&s.rar<3)),8,live,{special:1});c.g[k]=[MUTANT[k],MUTANT[k]];c.made=['egg'];S.eggs.push({c,notes:[`a mutant ${PART_LABEL[k].toLowerCase()}: ${PART_NAME[MUTANT[k]]}`],steps:0,need:80,label:'Mystery egg from the Game Corner'})}},{t:'Mutagen x3',s:ITEMS.mutagen.t,p:360,go:()=>S.bag.mutagen=(S.bag.mutagen||0)+3}];
  openPanel('Prize desk','#7a3ab0',()=>[purse(),el('div.list',{style:'margin-top:10px'},L.map(q=>el('div.item',q.pic?q.pic():null,el('div',el('b',q.t),el('small',q.s)),el('button.sun',{disabled:q.own||q.off||S.coins<q.p,onclick:()=>{if(pay(q.p)){q.go();save();prizePanel()}}},q.own?'Owned':String(q.p)))))]);
}
const hasSword=id=>S.swords.includes(id)||everyone().some(c=>c.w===id);
