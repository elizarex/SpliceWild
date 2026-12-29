/* The teller. A line that nobody says is still a picture: somebody does it, or something is seen. This file listens to the narration and answers with a shot, a gesture
   and, when a thing is named, the thing. Written lines may do better by hand (a direction after the line wins); nothing is ever told over an empty street again. */
const TL={kinds:{}};
/* ---------- gestures that narration needs and dialogue does not ---------- */
{const r={aR:.02,oR:.1,eR:.25,aL:.02,oL:.1,eL:.25};
akClip('crouch',2700,[[0,r],[.08,{...r,rx:-.05,hx:.18}],[.24,{s:-.92,rx:.4,hx:.22,aR:-1.05,oR:.06,eR:.2,aL:-.55,oL:.12,eL:1.35,fzA:-.2,fzB:.06},'o','dn/flat'],[.55,{s:-.94,rx:.44,hx:.3,hz:.1,aR:-1.18,oR:-.02,eR:.12,aL:-.55,oL:.12,eL:1.35,fzA:-.2,fzB:.06},'s','dn/U'],[.82,{s:-.9,rx:.36,hx:.1,aR:-.9,oR:.04,eR:.9,aL:-.55,oL:.12,eL:1.35,fzA:-.2,fzB:.06}],[1,r]],[[0,{}],[.25,{s:-.2,rx:.16,hx:.4},'o'],[.8,{s:-.2,rx:.16,hx:.36}],[1,{}]]);
akClip('offer',1900,[[0,r],[.14,{...r,rx:-.05,aR:.12,eR:1.5},'s'],[.36,{rx:.14,hx:.06,aR:-1.32,oR:.02,eR:.22,tR:.3,aL:.1,oL:.12,eL:.4,fzA:.1},'b','open/smile'],[.8,{rx:.12,hx:.04,aR:-1.28,oR:.02,eR:.26,tR:.3,aL:.1,oL:.12,eL:.4,fzA:.1}],[1,r]],[[0,{}],[.4,{hx:-.1,z:.1,rx:.08},'o'],[.8,{hx:-.1,z:.1,rx:.08}],[1,{}]]);
akClip('listen',2500,[[0,r],[.12,{...r,hy:-.1},'l','wide/flat'],[.3,{hy:.42,hz:.24,rx:.08,aR:-1.2,oR:.75,eR:2.3,aL:.02,oL:.1,eL:.3,sh:.02},'o','lp/M'],[.85,{hy:.46,hz:.27,rx:.1,aR:-1.22,oR:.76,eR:2.3,aL:.02,oL:.1,eL:.3,sh:.02},'l'],[1,r]],[[0,{}],[.25,{hy:.3,hz:.3,hx:-.12},'o'],[.85,{hy:.34,hz:.32,hx:-.12}],[1,{}]]);
akClip('lookup',2600,[[0,r],[.1,{...r,hx:.12}],[.34,{hx:-.52,rx:-.13,aR:.12,oR:.14,eR:.3,aL:.12,oL:.14,eL:.3,fzB:-.08},'o','wide/U'],[.84,{hx:-.56,rx:-.15,aR:.12,oR:.16,eR:.3,aL:.12,oL:.16,eL:.3,fzB:-.08},'l'],[1,r]],[[0,{}],[.3,{hx:-.5,rx:-.08},'o'],[.85,{hx:-.52,rx:-.08}],[1,{}]]);
akClip('shrinkback',1700,[[0,r],[.1,{...r,rx:.05},'l','wide/flat'],[.24,{z:-.1,rx:-.2,hx:.06,sh:.05,aR:-.95,oR:.3,eR:1.7,aL:-.75,oL:.35,eL:1.8,fzB:-.2,fzA:-.04},'b','wide/gasp'],[.8,{z:-.11,rx:-.17,hx:.06,sh:.05,aR:-.85,oR:.28,eR:1.8,aL:-.7,oL:.32,eL:1.85,fzB:-.2,fzA:-.04},'l','wide/wobble'],[1,r]],[[0,{}],[.2,{z:-.14,rx:-.12,s:-.1,tail:-.5},'o','shock'],[.8,{z:-.14,rx:-.1,s:-.1,tail:-.5}],[1,{}]]);
akClip('pocket',1900,[[0,r],[.2,{aR:-.9,oR:.05,eR:1.7,hx:.3},'o','dn/flat'],[.45,{aR:-.8,oR:.05,eR:1.9,hx:.34}],[.65,{aR:.15,oR:.2,eR:.8,hx:.1},'s'],[.85,{aR:.18,oR:.2,eR:.7,hy:.2}],[1,r]],null);
for(const n of['crouch','offer','listen','lookup','shrinkback','pocket'])ACT.clips.push(n)}

/* ---------- small things, one hand big ---------- */
const TL_P={
  candle(g){SG_PROP.wax(g,.3,1)},stub(g){SG_PROP.wax(g,.09,0)},
  paper(g){g.quad([-.15,.012,.11],[.13,.012,.14],[.15,.02,-.1],[-.13,.035,-.13],'white',[.95,.9,.78],{n:[0,1,.2]});for(let i=0;i<5;i++)g.limb([-.09,.03,.07-i*.04],[.02+(i*7%4)*.022,.03,.08-i*.04],.004,.004,'white',[.2,.18,.3],{n:3,s:-1})},
  book(g){g.box(-.17,0,-.12,.17,.05,.12,'fabric',[.42,.16,.14],{back:1});g.box(-.155,.01,-.105,.175,.042,.125,'white',[.93,.88,.76],{back:1});g.box(-.17,.05,-.12,.17,.06,.12,'fabric',[.48,.18,.16],{back:1});g.box(-.08,.06,-.03,.08,.064,.03,'gold',[1,.8,.35],{back:1})},
  coat(g){g.ellipsoid(0,.05,0,.34,.075,.22,'fabric',[.17,.17,.22],{seg:11,ring:5});g.limb([.2,.06,.05],[.5,.03,.24],.07,.05,'fabric',[.2,.2,.26],{n:7});g.limb([-.2,.06,.05],[-.46,.03,.2],.07,.05,'fabric',[.15,.15,.2],{n:7});g.ellipsoid(0,.01,.05,.6,.008,.36,'white',[.16,.2,.3],{seg:12,ring:3})},
  key(g){for(let k=0;k<9;k++){const a=k*.698,b=(k+1)*.698;g.limb([-.12+Math.sin(a)*.05,.02,Math.cos(a)*.05],[-.12+Math.sin(b)*.05,.02,Math.cos(b)*.05],.013,.013,'gold',[1,.82,.4],{n:4})}g.limb([-.07,.02,0],[.14,.02,0],.012,.012,'gold',[1,.82,.4],{n:5});for(const x of[.09,.13])g.box(x-.01,.012,0,x+.01,.03,.05,'gold',[1,.82,.4],{back:1})},
  cup(g){g.limb([0,0,0],[0,.13,0],.05,.065,'white',[.92,.9,.86],{n:10});g.ellipsoid(0,.125,0,.055,.008,.055,'white',[.42,.24,.12],{seg:9,ring:3});g.limb([0,0,0],[0,.012,0],.11,.12,'white',[.92,.9,.86],{n:12,cap:1})},
  bowl(g){g.limb([0,0,0],[0,.1,0],.07,.16,'white',[.35,.42,.62],{n:12});g.ellipsoid(0,.09,0,.14,.02,.14,'white',[.9,.7,.38],{seg:11,ring:3})},
  shoe(g){for(const s of[-1,1]){g.ellipsoid(s*.09,.045,.05,.05,.045,.09,'fabric',[.34,.2,.13],{seg:8,ring:5});g.box(s*.09-.045,.02,-.11,s*.09+.045,.12,.0,'fabric',[.3,.18,.12],{back:1});g.box(s*.09-.05,0,-.12,s*.09+.05,.02,.14,'white',[.12,.1,.1],{back:1})}},
  ribbon(g){g.limb([-.16,.02,.02],[0,.05,0],.03,.012,'fabric',[.85,.14,.2],{n:5});g.limb([.16,.02,-.02],[0,.05,0],.03,.012,'fabric',[.85,.14,.2],{n:5});g.limb([0,.05,0],[.06,.01,.17],.012,.03,'fabric',[.75,.1,.17],{n:5})},
  feather(g){g.limb([-.16,.02,.04],[.14,.05,-.05],.006,.004,'white',[.9,.9,.92],{n:4});for(let i=0;i<9;i++){const u=i/9,x=-.1+u*.24,y=.03+u*.02,z=.02-u*.07;for(const s of[-1,1])g.tri([x,y,z],[x+.05,y+.01,z+s*.055*(1-u*.6)],[x+.03,y,z],'fabric',[.14,.14,.2],{n:[0,1,0]})}}
};
/* what is named, and what it looks like. Only things that lie, stand or are put somewhere: nobody wants a coat on the ground because a man wears one */
const TL_T=[['candle',/\bcandle\b/i],['stub',/\bstub\b/i],['coat',/\bcoat on the (ground|floor|grass|step)|there is a coat\b/i],['book',/\b(a|the|her|his) (book|ledger|notebook|register)\b/i],['paper',/\b(letter|page|note|envelope|a card|paper|label|ticket|receipt|photograph|picture of)\b/i],['key',/\b(a|the) (small |little |brass |old )?key\b/i],
  ['cup',/\b(cup|mug|tea)\b/i],['bowl',/\b(bowl|soup|noodles)\b/i],['shoe',/\b(shoes|boots)\b/i],['ribbon',/\b(ribbon|strip of black cloth)\b/i],['feather',/\bfeather\b/i]];
/* what is done. The first that fits */
const TL_ME=[[/\bpick(ed)? (it|them|him|her)? ?up|kneel|bend down|gap behind|scratched|on the (ground|floor)|under (it|the)\b/i,'crouch'],[/\b(fold|put|puts) (it|them|the \w+) (into|in|away|back|in your)|pocket/i,'pocket'],[/\b(give|hand|hold (it|them) out|offer|pass)\b/i,'offer'],[/\b(hear|listen|sound|noise|quiet|singing|whisper|breath)/i,'listen'],[/\b(over your head|sky|ceiling|roof|star|moon|look up|above)\b/i,'lookup'],
  [/\b(gets up|not alone|nobody (there|in it)|behind you|cold|teeth|moves|does not stop|lights anyway|blood|scream|too many|wrong)\b/i,'shrinkback'],[/\b(laugh|grin|funny)\b/i,'laughfit'],[/\b(fall asleep|asleep|tired|sleep)\b/i,'yawn'],[/\b(run|hurry)\b/i,'windup'],[/\b(think|remember|wonder|notice)\b/i,'scratch'],[/\b(sorry|sad|cry|crying|goodbye|gone)\b/i,'slump'],[/\b(sit|sits)\b/i,'sulk'],[/\bnod/i,'nod']];
const TL_LEAD=[[/\b(sniff|smell|nose)\b/i,'sniff'],[/\b(growl|hackle|teeth|snarl)\b/i,'stomp'],[/\b(behind|hide|hidden|shiver|shake|under your)\b/i,'tremble'],[/\b(not (look )?convinced|look(s|ing)? (at|away)|watch|stare)\b/i,'look'],[/\b(laugh|happy|hop|wag|proud)\b/i,'wiggle'],[/\b(asleep|sleep|yawn)\b/i,'yawn'],[/\b(ear|listen|hear)/i,'listen'],[/\b(up|sky)\b/i,'lookup'],[/\bnod/i,'nod'],[/\bput(s)? (its|a) (head|claw|paw)/i,'crouch']];
const TL_OTH=[[/\b(hold(s)? (something|it|them|one)? ?out|give|hand(s)? you|pour|puts? (a|the|two|it) )/i,'offer'],...TL_ME.filter(q=>q[1]!=='offer'),[/\b(shout|shouts|bang|bring(s)? (her|his) hammer)\b/i,'stomp'],[/\b(point|finger)\b/i,'bigpoint'],[/\bwink|smile/i,'nod'],[/\bbow/i,'bow'],[/\bwalk|goes|gets down/i,'strut']];
const tlPick=(T,t)=>{for(const[r,c]of T)if(r.test(t))return c;return null};

/* who is this line about? The first one named wins */
function tlWho(raw){
  const R=RS,o=R.lastA&&!R.lastA.gone&&R.lastA!==R.act.me&&R.lastA!==R.act.lead?R.lastA:Object.values(R.act).find(a=>!a.gone&&a.id!=='me'&&a.id!=='lead')||null,at=r=>{const i=raw.search(r);return i<0?1e9:i};
  const L=[[at(/\{lead\}|\bmonster\b/),'lead'],[at(/\bYou\b|\byour?\b|\bWe\b/i)+(/^\W*You\b/.test(raw)?-1:14),'me'],[o?Math.min(at(/\{He\}|\{he\}|\bShe\b|\bHe\b|\b(man|woman|boy|girl|lady|gentleman|watchman|child|keeper|clown|doctor)\b/),o.n?at(new RegExp('\\b'+String(o.n).split(' ').pop().replace(/[^\w]/g,'')+'\\b')):1e9):1e9,'o']].sort((a,b)=>a[0]-b[0]);
  if(L[0][0]>=1e8)return[null,o];return[L[0][1]==='lead'?R.act.lead||null:L[0][1]==='me'?R.act.me:o,o]}
/* the thing itself: on the ground between you and the lens, and you behind it, soft */
function tlThing(kind,R){
  const me=R.act.me,fx=Math.sin(R.th),fz=Math.cos(R.th),x=me.x+fx*.62,z=me.z+fz*.62,g=new Geo();g.at(0,0,0);if(kind==='stub'&&R.thing&&R.thing.kind==='candle')R.thing.m.visible=false;(TL_P[kind]||(()=>{}))(g);const m=new THREE.Mesh(g.build(),plainMat),y=room?0:heightAt(x,z);m.position.set(x,y+.01,z);m.rotation.y=R.th+.3;(room?roomScene:worldScene).add(m);R.junk.push(m);me.yaw=R.th;return R.thing={kind,x,y,z,m}}
function tlInsert(R,q){
  const s=R.turn%2?1:-1,a=R.th+s*.55,fx=Math.sin(a),fz=Math.cos(a),h={candle:.24,coat:.1,cup:.12,book:.05}[q.kind]||.06,T=[q.x-fz*0,q.y+h,q.z],K=q.kind==='candle'?1.5:q.kind==='coat'?1.6:1.05,p=[q.x+fx*K,q.y+.2+K*.17,q.z+fz*K],p2=[q.x+fx*K*.8,q.y+.16+K*.13,q.z+fz*K*.8],side=[Math.cos(a)*.14*K*s,0,-Math.sin(a)*.14*K*s];
  if(!room){const gy=heightAt(p[0],p[2])+.12;p[1]=Math.max(p[1],gy);p2[1]=Math.max(p2[1],heightAt(p2[0],p2[2])+.12)}
  R.cnNext=null;const A=T.map((v,i)=>v+side[i]);A[1]+=.07;R.cam={p,p2,q:A,q2:A,f:30,t:0,d:6,r:0,k:'thing',ax:0,az:0};if(typeof cnS!=='undefined'){cnS.cutAt=1;cnS.plan={...(cnS.plan||{}),dof:.036,expo:1.04};cnFocus(K*.92)}R.words=1}

/* ---------- the narrator speaks ---------- */
{const o=raAuto;raAuto=function(A,w,raw){
  const R=RS;if(!R||A||R.keep)return o(A,w,raw);R.turn++;R.cnTx=raw;R.sp=null;
  try{const t=raTx(raw),[W_,oth]=tlWho(raw),me=R.act.me,ld=R.act.lead&&!R.act.lead.gone?R.act.lead:null,seen=R.tlP||(R.tlP={}),n=R.tlN=(R.tlN||0)+1;
    /* a gesture for whoever it is about, and one for whoever has to see it */
    const cue=(a,c)=>{if(a&&c&&!a.mv&&!a.gone)a.cue=[c,ACL[c]?ACL[c].ms:1300]};
    let act=null;if(W_===me)act=tlPick(TL_ME,t);else if(W_===ld&&ld)act=tlPick(TL_LEAD,t)||'look';else if(W_)act=tlPick(TL_OTH,t);
    const th=!Object.keys(R.act).some(k=>k!=='me'&&k!=='lead'&&!R.act[k].gone)||W_===me?TL_T.find(q=>q[1].test(t)&&!seen[q[0]]):null;
    if(th&&!(W_===ld&&ld)){seen[th[0]]=1;tlThing(th[0],R);cue(me,'crouch');tlInsert(R,R.thing);return}
    if(R.thing&&n<4&&/\b(it|the wax|the flame|the ink|scratched|written)\b/i.test(t)&&W_!==ld&&R.cam&&R.cam.k!=='thing'){tlInsert(R,R.thing);cue(me,'shrinkback');return}
    cue(W_||me,act||(W_?null:tlPick(TL_ME,t)||(n%2?'look':null)));if(ld&&W_===me&&act==='shrinkback')cue(ld,'shrinkback');
    if(W_===ld&&ld){raShot('lead',ld,me);return}
    if(act==='lookup'){raShot('low',W_||me,null);return}
    /* you are still on your way in: the camera goes along beside you, and lets you come */
    if(me.path.length&&(!W_||W_===me)){raShot('side',me,oth||ld,{trk:1});return}
    if(W_&&W_!==me&&n===1){raShot('two',W_,me);return}
    if(W_&&W_!==me){raShot(n%3===0?'face':n%3===1?'ots':'side',W_,me);return}
    const alone=!oth;if(/\b(far|road|hill|horizon|street|town|distance|other side|past|across|in front of you|there is a (man|woman|boy|girl|big|tall))\b/i.test(t)){raShot('back',me,ld||oth);return}
    raShot((alone?['side','face','low','wide','face','two']:['face','two','wide','low','face'])[(n-1)%(alone?6:5)],me,alone?ld:oth)
  }finally{R.cnTx=''}}}
/* nobody waits for a story standing to attention: when you are the only one there, you walk into it */
{const o=raOpen;raOpen=async function(ev){const R=await o(ev);if(!R||room||ev&&(ev.cast||ev.npc))return R;
  /* "there is a boy under a rock": then he is there, and has been for some time */
  try{const st=ev&&ev.do||[],f=st[0],who=raWhoIn(st).find(w=>w!=='me'&&w!=='lead');if(f&&f[0]==='say'&&!f[1]&&who&&!R.act[who]&&/\b(man|woman|boy|girl|lady|gentleman|watchman|child|keeper|clown|doctor|he|she|somebody|people|crowd)\b|\{/i.test(raLines(f[2]).join(' '))){const p=raPt(...RA_SLOT[R.slot++]),a=raActor(who,p.x,p.z);if(a){a.yaw=raYaw(a,'me');R.tlIn=a;raShot('two',a,R.act.me)}}}catch(e){}
  if(isStill.matches)return R;try{for(const[id,b]of[['me',1.5],['lead',1.9]]){const a=R.act[id];if(!a)continue;const s=Math.sin(R.th+1.2),c=Math.cos(R.th+1.2),p=raSnap(a.x-s*b,a.z-c*b,id);if(!p||Math.hypot(p.x-a.x,p.z-a.z)>2.6)continue;const e=[a.x,a.z];a.x=p.x;a.z=p.z;a.gx=e[0];a.gz=e[1];a.path=raPath(p.x,p.z,e[0],e[1]);a.end=id==='me'?R.tlIn?R.tlIn.id:.35:'me'}}catch(e){}return R}}
