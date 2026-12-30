import re
K=open('kit.json').read();J=open('kit.js').read();F=open('/home/claude/splicewild/cabfont.css').read();D=open('/tmp/dots.txt').read()
H='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Splicewild monster bench</title>
<meta name="claude:search" content="A workbench for putting low-poly cartoon monsters together from separate parts. Swap the body, head, eyes, nose, horns, ears, crest, arms, legs, back, tail and colour, splice a random one, or pull it apart to see the joints. Orange arcade look with halftone dots. A monster maker, creature creator or character builder.">
<style>'''+F+'''
:root{--dots:'''+D+''';--sc:#f07a1c;--st:#ffc23c;--ink:#0c0a10;--paper:#fbf7ec;--steel:#b9bcc6}
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{background:linear-gradient(0deg,var(--ink) 54px,transparent 0),linear-gradient(112deg,#25222e 40%,transparent 0),linear-gradient(112deg,transparent 41%,var(--sc) 0 42.2%,transparent 0),#1b1922;background-attachment:fixed;color:var(--paper);font:600 16px/1.35 'Cab Text',Arial,sans-serif;display:grid;grid-template:auto 1fr 54px/minmax(300px,460px) 1fr;gap:0 clamp(16px,2.4vw,44px);padding-right:clamp(16px,3vw,56px);overflow:hidden}
header{grid-column:1/-1;margin:22px 0 14px;display:flex;align-items:stretch}
h1{margin:0;font:italic 900 clamp(26px,4.4vw,56px)/1 'Cab Wide',sans-serif;letter-spacing:-.02em;text-transform:uppercase;background:var(--ink);padding:20px 90px 20px clamp(16px,3vw,56px);clip-path:polygon(0 0,100% 0,calc(100% - 60px) 100%,0 100%)}
#rows{padding-left:clamp(16px,3vw,56px);overflow:auto;display:grid;gap:7px;align-content:start;scrollbar-color:var(--sc) #25222e;padding-bottom:14px}
.r{display:grid;grid-template-columns:44px 1fr 44px;height:clamp(36px,5.4vh,50px);gap:4px;width:calc(100% - var(--i)*0px);max-width:400px}
button{appearance:none;border:0;cursor:pointer;background:var(--steel);color:var(--ink);font:900 15px/1 'Cab Wide',sans-serif}
button:hover,button:focus-visible{background:var(--paper);outline:0}
.r button{clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);font-size:20px}
.r div{background:var(--ink);display:flex;align-items:center;justify-content:space-between;padding:0 18px;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%)}
.r small{font:700 12px/1 'Cab Tag',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--steel)}.r b{font:900 16px/1 'Cab Wide',sans-serif;text-transform:uppercase}
main{position:relative;min-height:0;background:var(--st);clip-path:polygon(0 0,calc(100% - 64px) 0,100% 64px,100% 100%,0 100%);margin-bottom:18px}
main .in{position:absolute;inset:5px;background:var(--sc);clip-path:polygon(0 0,calc(100% - 62px) 0,100% 62px,100% 100%,0 100%);overflow:hidden}
main .in::before{content:"";position:absolute;inset:0;background:var(--st);opacity:.72;-webkit-mask:var(--dots) center/cover no-repeat;mask:var(--dots) center/cover no-repeat}
canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
#act{position:absolute;left:20px;bottom:20px;display:flex;flex-wrap:wrap;gap:8px;right:20px}
#act button{padding:15px 24px;text-transform:uppercase;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);background:var(--ink);color:var(--paper)}#act button:hover,#act button:focus-visible{background:var(--paper);color:var(--ink)}#act .go{background:#e0303f}
#n{position:absolute;left:20px;top:18px;background:var(--ink);padding:9px 16px;font:700 13px/1.2 'Cab Tag',monospace;letter-spacing:.06em}
footer{grid-column:1/-1;display:flex;align-items:center;gap:26px;padding-left:clamp(16px,3vw,56px);white-space:nowrap;overflow:hidden}kbd{font:700 12px/1.6 'Cab Tag',monospace;background:var(--paper);color:var(--ink);padding:0 8px;margin-right:8px;text-transform:uppercase}
@media(max-width:820px){body{grid-template:auto 52vh auto/1fr;padding:0 0 60px;overflow:auto;height:auto;background-attachment:scroll}main{grid-row:2;margin:0 16px 16px}#rows{grid-row:3;padding-right:16px;overflow:visible}footer{display:none}.r{max-width:none}}
</style></head><body>
<header><h1>Monster bench</h1></header><div id="rows"></div><main><div class="in"><canvas id="c" aria-label="The monster. Drag to turn it."></canvas><div id="n" aria-live="polite"></div><div id="act"></div></div></main>
<footer><span><kbd>Drag</kbd>Turn</span><span><kbd>Wheel</kbd>Closer</span><span><kbd>Space</kbd>Splice</span><span><kbd>X</kbd>Pull apart</span></footer>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>const KIT='''+K+''';
'''+J+'''
const SLOTS=[['body','Body'],['head','Head'],['eye','Eyes'],['nose','Nose'],['horn','Horns'],['ear','Ears'],['crest','Crest'],['arm','Arms'],['leg','Legs'],['back','Back'],['tail','Tail'],['main','Colour']],WORD={round:'Round',tall:'Tall',long:'Four legs',hog:'Hog',fowl:'Fowl',drake:'Drake',cross:'Cross',keen:'Keen',wide:'Startled',slit:'Mean',snout:'Snout',beak:'Beak',jaw:'Jaw',short:'Short',ram:'Ram',tall_:'Tall',leaf:'Leaf',paw:'Paws',claw:'Claws',wing:'Wings',stub:'Stubs',stalk:'Stalks',hoof:'Hooves',quills:'Quills',fins:'Fins',wings:'Wings',bare:'None',nub:'Nub',plume:'Plume',whip:'Whip',mohawk:'Mohawk',puss:'Puss',bull:'Bull',dome:'Dome',mantis:'Mantis',tusks:'Tusks',bill:'Bill',needle:'Needle',fangs:'Fangs',button:'Button',bat:'Bat',lop:'Lop',sleepy:'Sleepy',bead:'Beads',brute:'Brute',giant:'One big one',glad:'Glad',mask:'Mask',narrow:'Narrow',ice:'Frost',ash:'Ash',sun:'Sun'};
const opts=k=>k==='main'?Object.keys(PAL):k==='horn'||k==='ear'?[0,...Object.keys(KIT[k])]:Object.keys(KIT[k]);
let look_=0,q={...MON.hog},m=null,apart=0,to=0,yaw=-.55,dist=1,hop=0,pop=0,drag=null,t=0;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=document.getElementById('c'),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true}),s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,60),sh=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#0c0a10',transparent:true,opacity:.34,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.004;s.add(sh);r.setPixelRatio(Math.min(2,devicePixelRatio||1));
const box=new THREE.Box3();let tall_=2,wide=1;
function build(){if(m)s.remove(m);m=monster(q,0);m.position.y=0;const x=settle(m);m.userData.y=m.position.y;tall_=x.max.y-x.min.y;wide=Math.max(x.max.x-x.min.x,x.max.z-x.min.z);sh.scale.set(Math.min(1.3,wide*.42),Math.min(1.3,wide*.42),1);s.add(m);let n=0;m.traverse(o=>{if(o.isMesh&&o.material===TOON)n+=o.geometry.attributes.position.count/3});document.getElementById('n').textContent=n+' facets, '+(Object.keys(m.userData.J).length+1)+' parts'+(q.seed?', face '+q.seed:'');pop=1;for(const[k]of SLOTS){const b=document.getElementById('b_'+k);if(b)b.textContent=q[k]?WORD[q[k]]||q[k]:'None'}}
const step=(k,d)=>{const L=opts(k),i=L.indexOf(q[k]||0);q={...q,[k]:L[(i+d+L.length)%L.length]};if(k==='main')q.pal=0;q.seed=q.seed||1+Math.floor(Math.random()*1e6);build()};
const el=(t,o,...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
SLOTS.forEach(([k,n],i)=>{const row=el('div',{className:'r'},el('button',{textContent:'\\u2039',onclick:()=>step(k,-1),ariaLabel:n+', the one before'}),el('div',{},el('small',{textContent:n}),el('b',{id:'b_'+k})),el('button',{textContent:'\\u203a',onclick:()=>step(k,1),ariaLabel:n+', the next one'}));document.getElementById('rows').append(row)});
const any=L=>L[Math.floor(Math.random()*L.length)],splice=()=>{const o={};for(const[k]of SLOTS)o[k]=any(opts(k));const a=Object.keys(PAL),two=any(a);o.pal={};for(const k of['head','nose','eye','ear','crest','back','tail','arm'])if(Math.random()<.42)o.pal[k]=two;o.pal.nose=o.pal.eye=o.pal.ear=o.pal.head;o.seed=1+Math.floor(Math.random()*1e6);q=o;build();hop=1},pull=()=>{to=to?0:1};
document.getElementById('act').append(el('button',{className:'go',textContent:'Splice',onclick:splice}),el('button',{textContent:'New face',onclick:()=>{q={...q,seed:1+Math.floor(Math.random()*1e6)};build()}}),el('button',{textContent:'Pull apart',onclick:pull}),el('button',{id:'lk',textContent:'Look: anime',onclick:()=>{look_=(look_+1)%3;U.m.value=[.62,.12,.95][look_];U.dots.value=look_===1?0:1;document.getElementById('lk').textContent='Look: '+['anime','facets','smooth'][look_]}}),...['hog','fowl','drake'].map(k=>el('button',{textContent:WORD[k],onclick:()=>{q={...MON[k]};build();hop=1}})));
c.onpointerdown=e=>{drag=[e.clientX,yaw,0];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){yaw=drag[1]+(e.clientX-drag[0])*.009;drag[2]=Math.max(drag[2],Math.abs(e.clientX-drag[0]))}};c.onpointerup=()=>{if(drag&&drag[2]<4)hop=1;drag=null};c.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(1.8,Math.max(.55,dist*(e.deltaY>0?1.08:.93)))},{passive:false});
addEventListener('keydown',e=>{if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();splice()}if(e.key==='x'||e.key==='X')pull()});
let was=performance.now(),far=[];
function frame(n){requestAnimationFrame(frame);const d=Math.min(.05,(n-was)/1000);was=n;t+=d;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;if(c.width!==Math.round(w*r.getPixelRatio())||c.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);U.px.value=r.getPixelRatio();cam.aspect=w/h;cam.updateProjectionMatrix()}
  apart+=(to-apart)*Math.min(1,d*7);hop=Math.max(0,hop-d*1.7);pop=Math.max(0,pop-d*4);
  const J=m.userData.J,b=calm?0:Math.sin(t*2.2),F={legL:.7,legR:.7,armL:.7,armR:.7,back:.95,tail:.75,neck:0,hornL:.45,hornR:.45,earL:.45,earR:.45,nose:.5,crest:.6,eyeL:.34,eyeR:.34,eyeC:.34};
  for(const k in J){const o=J[k];if(k==='neck'){o.position.set(0,-apart*.05,apart*.95+b*.012);o.rotation.set(b*.02,0,(calm?0:Math.sin(t*1.1))*.05);continue}o.position.z=apart*F[k];const u=1-apart;if(k==='armL'||k==='armR'){const g=k==='armL'?1:-1;o.rotation.set((calm?0:Math.sin(t*2.2+g))*.09*u-hop*1.1*u,0,0)}else if(k==='tail')o.rotation.set((calm?0:Math.sin(t*2.6))*.06*u,(calm?0:Math.sin(t*3.1))*.20*u,0);else if(k==='back')o.rotation.set((calm?0:Math.sin(t*1.6))*.02*u,0,0)}
  const H=Math.sin((1-hop)*Math.PI)*(hop>0?1:0);m.position.y=m.userData.y+H*.5+apart*.42;m.userData.body.scale.set(1-b*.006+pop*.05-H*.04,1-b*.006+pop*.05,1+b*.010-pop*.06+H*.06);if(!drag&&!calm)yaw+=d*.12*(1-hop);m.rotation.y=yaw;sh.material.opacity=.34*(1-H*.5)*(1-apart*.5);
  const size=Math.max(tall_*1.42+apart*2.7,(wide+apart*1.7)*1.12/cam.aspect),D=size/2/Math.tan(13*Math.PI/180)*dist,y=tall_*.5+apart*.5-size*.075;cam.position.set(0,y+D*.13,D);cam.lookAt(0,y,0);r.render(s,cam)}
build();requestAnimationFrame(frame);
</script></body></html>'''
open('bench-page.html','w').write(H);open('t2.html','w').write(H.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js'));print(len(H))
