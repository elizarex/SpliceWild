/* The Game Corner: island coins only. Odds are printed on every machine. */
const tally=n=>{S.arc=S.arc||{net:0};S.arc.net+=n;S.coins+=n;hud()};
const netLine=()=>el('p.tiny',{style:'margin-top:10px'},!S.arc||!S.arc.net?'You are even with the house.':S.arc.net>0?`You are ${S.arc.net} coins ahead of the house.`:`The house is ${-S.arc.net} coins ahead of you.`);
const bets=(st,re,l=[10,25,50,100])=>el('div.row',l.map(b=>el('button'+(st.bet===b?'.sun':''),{disabled:S.coins<b||st.busy,onclick:()=>{st.bet=b;re()}},`Bet ${b}`)));
const purse=()=>el('p',{style:'font-size:24px'},`${S.coins} coins`);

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
  const r=makeRng(W.seed+'prize'+S.cup.n),sw=['jian','shamshir','macuahuitl',...makeRng(W.seed+'armprize'+S.cup.n).shuffle(ARMS.filter(id=>!DEALERS.some(d=>d.best===id))).slice(0,4)],L=[...sw.map(id=>({t:SWORDS[id].n,s:SWORDS[id].fam?SWORDS[id].t:`A sword from ${/Empire/.test(SWORDS[id].o)?'the ':''}${SWORDS[id].o}. ${SWORDS[id].t}`,p:Math.round(SWORDS[id].p*.85),pic:()=>swordPic(id,72),own:hasSword(id),go:()=>{S.swords.push(id);toast(`${SWORDS[id].n} is yours. Equip it from the bag.`)}})),{t:'Mystery egg',s:'Something mutated is inside. Nobody will say what.',p:900,own:false,off:S.eggs.length>=4,go:()=>{const k=live.pick(Object.keys(MUTANT)),c=spawn(live.pick(SP.filter(s=>s.rar>=1&&s.rar<3)),8,live,{special:1});c.g[k]=[MUTANT[k],MUTANT[k]];c.made=['egg'];S.eggs.push({c,notes:[`a mutant ${PART_LABEL[k].toLowerCase()}: ${PART_NAME[MUTANT[k]]}`],steps:0,need:80,label:'Mystery egg from the Game Corner'})}},{t:'Mutagen x3',s:ITEMS.mutagen.t,p:360,go:()=>S.bag.mutagen=(S.bag.mutagen||0)+3}];
  openPanel('Prize desk','#7a3ab0',()=>[purse(),el('div.list',{style:'margin-top:10px'},L.map(q=>el('div.item',q.pic?q.pic():null,el('div',el('b',q.t),el('small',q.s)),el('button.sun',{disabled:q.own||q.off||S.coins<q.p,onclick:()=>{if(pay(q.p)){q.go();save();prizePanel()}}},q.own?'Owned':String(q.p)))))]);
}
const hasSword=id=>S.swords.includes(id)||everyone().some(c=>c.w===id);
