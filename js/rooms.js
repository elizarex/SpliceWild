/* Interiors: every building opens into a furnished room. Rooms use the same tile grid as the island, so walking works the same way. */
let room=null;const area=()=>room||W;const roomScene=new THREE.Scene();

/* ---------- furniture, drawn around the middle of its footprint; the front faces +z ---------- */
const WOOD=[.78,.54,.34],DARKW=[.5,.33,.24],STEEL=[.78,.82,.9];
const legs4=(g,w,d,h,c)=>{for(const a of[-1,1])for(const b of[-1,1])g.box(a*w-.04,0,b*d-.04,a*w+.04,h,b*d+.04,'board',c)};
const FURN={
  bed:(g,f)=>{const w=f.w/2-.08,c=f.c||[.4,.55,.9];g.box(-w,0,-.92,w,.28,.92,'board',DARKW);g.box(-w+.03,.28,-.86,w-.03,.42,.88,'bed',[.96,.95,.92]);g.box(-w+.01,.3,-.3,w-.01,.47,.9,'bed',c);for(let i=0;i<f.w;i++)g.ellipsoid(-w+.42+i*.86-(f.w>1?.0:.0)-(f.w>1?0:0),.46,-.62,.3,.09,.18,'fur',[1,1,1],{seg:8,ring:4});g.box(-w,0,-.98,w,.82,-.9,'board',DARKW,{back:1})},
  table:(g,f)=>{const w=f.w/2-.08;legs4(g,w-.06,.3,.46,DARKW);g.box(-w,.46,-.4,w,.53,.4,'board',WOOD,{back:1});g.limb([-.3,.53,.05],[-.3,.55,.05],.14,.15,'white',[1,1,1],{n:8,cap:1});g.limb([.25,.53,-.1],[.25,.66,-.1],.05,.06,'white',[.9,.4,.35],{n:7,cap:1});g.ellipsoid(-.3,.59,.05,.08,.06,.08,'white',[.95,.7,.3],{seg:6,ring:4})},
  chair:(g,f)=>{const c=f.c||WOOD;legs4(g,.2,.2,.28,DARKW);g.box(-.25,.28,-.25,.25,.34,.25,'board',c,{back:1});g.box(-.25,.34,-.25,.25,.78,-.19,'board',c,{back:1})},
  sofa:(g,f)=>{const w=f.w/2-.06,c=f.c||[.75,.3,.35];g.box(-w,0,-.36,w,.3,.36,'fur',mulc(c,.8),{back:1});g.box(-w,.3,-.38,w,.74,-.14,'fur',c,{back:1});for(const s of[-1,1])g.box(s*w-(s>0?.18:0),0,-.38,s*w+(s>0?0:.18),.5,.38,'fur',c,{back:1});for(let i=0;i<f.w;i++)g.box(-w+.2+i*(w*2-.4)/f.w,.3,-.14,-w+.17+(i+1)*(w*2-.4)/f.w,.4,.34,'fur',mulc(c,1.12))},
  tv:g=>{g.box(-.42,0,-.25,.42,.34,.25,'board',DARKW,{back:1});g.box(-.38,.36,-.2,.38,.92,.16,'metal',[.24,.24,.3],{back:1});g.quad([-.32,.42,.17],[.32,.42,.17],[.32,.86,.17],[-.32,.86,.17],'screen',[1.1,1.1,1.1],{s:-1});for(const s of[-1,1])g.limb([0,.92,0],[s*.2,1.2,-.05],.01,.008,'metal',STEEL,{n:3})},
  books:(g,f)=>{const w=f.w/2-.04;g.box(-w,0,-.42,w,1.75,-.02,'board',DARKW,{back:1});for(let i=0;i<f.w;i++)for(let j=0;j<2;j++)g.quad([-w+.07+i*(w*2-.1)/f.w,.1+j*.8,.0],[-w+.03+(i+1)*(w*2-.1)/f.w,.1+j*.8,.0],[-w+.03+(i+1)*(w*2-.1)/f.w,.86+j*.8,.0],[-w+.07+i*(w*2-.1)/f.w,.86+j*.8,.0],'books',WHITE,{n:[0,.3,.95]})},
  stove:g=>{g.box(-.44,0,-.44,.44,.82,.28,'metal',[.92,.92,.95],{back:1});g.quad([-.32,.14,.29],[.32,.14,.29],[.32,.58,.29],[-.32,.58,.29],'white',[.18,.16,.2],{n:[0,.2,1]});for(const a of[-.2,.2])for(const b of[-.26,.08])g.limb([a,.82,b],[a,.835,b],.13,.13,'metal',[.25,.25,.3],{n:8,cap:1});g.limb([.2,.83,-.26],[.2,1.02,-.26],.13,.15,'metal',[.8,.36,.3],{n:8,cap:1})},
  sink:g=>{g.box(-.48,0,-.44,.48,.8,.28,'board',[.86,.84,.8],{back:1});g.box(-.5,.8,-.46,.5,.86,.32,'pave',[.82,.84,.9],{back:1});g.box(-.26,.861,-.24,.26,.87,.18,'water',WHITE);g.limb([0,.86,-.34],[0,1.12,-.34],.025,.025,'metal',STEEL,{n:5});g.limb([0,1.12,-.34],[0,1.06,-.14],.025,.02,'metal',STEEL,{n:5})},
  fridge:(g,f)=>{g.box(-.42,0,-.44,.42,1.62,.26,'metal',f.c||[.8,.9,.92],{back:1});g.box(-.42,.98,.255,.42,1.0,.28,'white',[.3,.32,.36]);g.box(.26,.55,.27,.31,.88,.32,'metal',STEEL);g.box(.26,1.1,.27,.31,1.4,.32,'metal',STEEL);g.quad([-.25,1.15,.272],[-.05,1.15,.272],[-.05,1.38,.272],[-.25,1.38,.272],'painting',WHITE,{n:[0,.2,1]})},
  plant:g=>{g.limb([0,0,0],[0,.34,0],.17,.23,'brick',[.85,.5,.34],{n:8,cap:1});for(let i=0;i<9;i++){const a=i*2.4,h=.7+(i%3)*.2;g.fan([[0,.32,0],[Math.sin(a)*.18-.05,h*.7,Math.cos(a)*.18],[Math.sin(a)*.36,h,Math.cos(a)*.36],[Math.sin(a)*.18+.05,h*.7,Math.cos(a)*.18]],'leaf',i%2?[.3,.66,.3]:[.4,.76,.34],{n:[Math.sin(a)*.5,.7,Math.cos(a)*.5+.3]})}},
  lamp:g=>{g.limb([0,0,0],[0,.05,0],.18,.16,'metal',[.4,.36,.4],{n:8,cap:1});g.limb([0,.05,0],[0,1.2,0],.02,.02,'metal',[.6,.55,.5],{n:4});g.limb([0,1.12,0],[0,1.5,0],.27,.15,'white',[1,.9,.62],{n:9,s:-1})},
  fireplace:(g,f)=>{g.box(-.95,0,-.45,.95,1.25,.12,'brick',[.72,.46,.4],{back:1});g.quad([-.52,.06,.13],[.52,.06,.13],[.52,.84,.13],[-.52,.84,.13],'brickfire',[1.1,1.05,1],{s:-1});g.box(-1.02,1.22,-.45,1.02,1.32,.22,'board',DARKW,{back:1});g.box(-.4,1.25,-.45,.4,2.1,-.1,'brick',[.68,.44,.4]);g.limb([-.6,1.32,0],[-.6,1.52,0],.05,.07,'white',[.4,.6,.9],{n:7,cap:1});g.box(.45,1.32,-.05,.75,1.6,.0,'painting',WHITE)},
  wardrobe:(g,f)=>{const c=f.c||WOOD;g.box(-.45,0,-.44,.45,1.72,.14,'board',c,{back:1});g.quad([-.4,.1,.15],[-.01,.1,.15],[-.01,1.62,.15],[-.4,1.62,.15],'door',c,{n:[0,.2,1]});g.quad([.4,.1,.15],[.01,.1,.15],[.01,1.62,.15],[.4,1.62,.15],'door',c,{n:[0,.2,1]})},
  desk:g=>{legs4(g,.86,.3,.5,DARKW);g.box(-.94,.5,-.4,.94,.57,.36,'board',WOOD,{back:1});g.box(-.5,.6,-.3,.2,1.12,-.18,'metal',[.2,.2,.26],{back:1});g.quad([-.45,.65,-.17],[.15,.65,-.17],[.15,1.08,-.17],[-.45,1.08,-.17],'screen',[1.1,1.1,1.1],{s:-1});g.box(-.42,.57,.04,.12,.6,.24,'metal',[.8,.8,.86]);g.box(.5,.0,-.3,.8,.5,.2,'metal',[.3,.3,.4],{back:1})},
  piano:g=>{g.box(-.92,0,-.42,.92,1.05,-.02,'board',[.2,.14,.16],{back:1});g.box(-.92,.42,-.02,.92,.56,.3,'board',[.24,.17,.18]);for(let i=0;i<13;i++)g.quad([-.84+i*.13,.565,.28],[-.73+i*.13,.565,.28],[-.73+i*.13,.565,.04],[-.84+i*.13,.565,.04],'white',WHITE,{n:[0,1,0]});for(let i=0;i<12;i++)if(![2,6,9].includes(i))g.box(-.75+i*.13,.566,.04,-.69+i*.13,.6,.17,'white',[.1,.1,.12]);g.quad([-.25,.7,-.01],[.25,.7,-.01],[.25,.98,-.01],[-.25,.98,-.01],'paper',WHITE,{n:[0,.3,1]})},
  aquarium:g=>{g.box(-.86,0,-.4,.86,.5,.24,'board',DARKW,{back:1});g.box(-.84,.5,-.38,.84,1.14,.22,'water',[1,1.05,1.1],{s:-1});for(const[x,y,c]of[[-.5,.8,[1,.5,.2]],[.1,.95,[1,.85,.3]],[.5,.72,[1,.4,.6]]]){g.ellipsoid(x,y,.24,.09,.055,.02,'white',c,{seg:7,ring:4,s:-1});g.tri([x-.07,y,.24],[x-.16,y+.05,.24],[x-.16,y-.05,.24],'white',c,{s:-1})}},
  cauldron:g=>{g.ellipsoid(0,.36,0,.38,.34,.38,'metal',[.26,.24,.32],{seg:10,ring:6,hi:.7});g.limb([0,.56,0],[0,.57,0],.31,.02,'water',[.5,1.2,.4],{n:10,s:-1});for(let i=0;i<3;i++){const a=i*2.1;g.limb([Math.sin(a)*.3,.15,Math.cos(a)*.3],[Math.sin(a)*.4,0,Math.cos(a)*.4],.04,.03,'metal',[.3,.28,.34],{n:4})}for(let i=0;i<5;i++)g.limb([0,.03,0],[Math.sin(i*1.26)*.26,.12,Math.cos(i*1.26)*.26],.05,0,'white',[1,.55,.15],{n:4,s:-1})},
  bag:g=>{g.box(-.4,0,-.4,.4,.06,.4,'metal',[.3,.3,.36]);g.limb([-.34,0,-.3],[-.34,1.9,-.3],.03,.03,'metal',STEEL,{n:4});g.limb([-.34,1.88,-.3],[0,1.88,0],.03,.03,'metal',STEEL,{n:4});g.limb([0,1.86,0],[0,1.6,0],.012,.012,'metal',STEEL,{n:3});g.limb([0,.6,0],[0,1.6,0],.19,.19,'fur',[.8,.26,.26],{n:9,cap:1});g.limb([0,1.0,0],[0,1.12,0],.195,.195,'white',[.95,.95,.95],{n:9})},
  weights:g=>{g.box(-.85,.3,-.2,.85,.38,.16,'metal',[.35,.36,.42],{back:1});legs4(g,.75,.12,.3,[.3,.3,.35]);for(let i=0;i<4;i++){const x=-.62+i*.42;g.limb([x-.1,.5,0],[x+.1,.5,0],.03,.03,'metal',STEEL,{n:5});for(const s of[-1,1])g.limb([x+s*.07,.5,0],[x+s*.15,.5,0],.1,.1,'metal',[.22,.22,.28],{n:8,cap:1})}},
  easel:g=>{for(const s of[-1,1])g.limb([s*.3,0,.1],[0,1.5,-.05],.025,.02,'board',WOOD,{n:4});g.limb([0,0,-.35],[0,1.4,-.06],.025,.02,'board',WOOD,{n:4});g.quad([-.4,.6,.08],[.4,.6,.08],[.4,1.3,.02],[-.4,1.3,.02],'painting',WHITE,{n:[0,.3,1]})},
  toilet:g=>{g.limb([0,0,.05],[0,.34,.05],.14,.2,'white',WHITE,{n:8,cap:1});g.limb([0,.34,.05],[0,.38,.05],.22,.22,'white',[.92,.92,.95],{n:9,cap:1});g.box(-.2,.3,-.36,.2,.78,-.14,'white',WHITE,{back:1})},
  crate:g=>{g.box(-.38,0,-.38,.38,.66,.38,'board',WOOD,{back:1,step:.4})},barrel:g=>{g.limb([0,0,0],[0,.36,0],.26,.33,'board',WOOD,{n:9});g.limb([0,.36,0],[0,.74,0],.33,.26,'board',WOOD,{n:9,cap:1})},
  counter:(g,f)=>{const w=f.w/2;g.box(-w+.02,0,-.34,w-.02,.72,.34,'board',f.c||[.62,.42,.3],{back:1});g.box(-w-.02,.72,-.4,w+.02,.8,.4,'board',[.88,.68,.44],{back:1})},
  register:g=>{g.box(-.24,.8,-.22,.24,1.02,.2,'metal',[.8,.3,.3],{back:1});g.quad([-.2,1.02,.02],[.2,1.02,.02],[.2,1.24,-.16],[-.2,1.24,-.16],'screen',[1.1,1.1,1],{s:-1});for(let i=0;i<6;i++)g.box(-.18+(i%3)*.13,1.02,.05+(i>2?.07:0),-.09+(i%3)*.13,1.05,.1+(i>2?.07:0),'white',WHITE)},
  rack:(g,f)=>{const w=f.w/2-.04;g.box(-w,0,-.32,w,.1,.32,'metal',[.5,.5,.6],{back:1});for(const y of[.42,.86])g.box(-w,y,-.3,w,y+.05,.3,'board',[.9,.86,.78],{back:1});for(const s of[-1,1])g.box(s*w-.03,0,-.32,s*w+.03,1.4,.32,'metal',[.55,.55,.68],{back:1});g.quad([-w,1.2,.3],[w,1.2,.3],[w,1.42,.3],[-w,1.42,.3],'fabric',WHITE,{n:[0,.3,1]});g.quad([w,.1,-.3],[-w,.1,-.3],[-w,1.4,-.3],[w,1.4,-.3],'board',[.7,.6,.5],{n:[0,.2,.9]})},
  hay:g=>{g.box(-.46,0,-.32,.46,.5,.32,'hay',WHITE,{back:1})},trough:g=>{g.box(-.9,.1,-.26,.9,.4,.26,'board',DARKW,{back:1});g.box(-.82,.36,-.2,.82,.42,.2,'water',WHITE)},
  fence:(g,f)=>{const w=f.w/2;for(let i=0;i<=f.w;i++)g.limb([-w+i,0,0],[-w+i,.62,0],.05,.045,'bark',WOOD,{n:5,cap:1});for(const y of[.24,.48])g.box(-w,y-.04,-.025,w,y+.04,.025,'board',WOOD,{back:1})},
  tube:g=>{g.limb([0,0,0],[0,.24,0],.46,.42,'metal',[.6,.62,.74],{n:12,cap:1});g.limb([0,1.72,0],[0,1.98,0],.42,.46,'metal',[.6,.62,.74],{n:12,cap:1});for(let i=0;i<4;i++){const a=i*1.57+.78;g.limb([Math.sin(a)*.42,.2,Math.cos(a)*.42],[Math.sin(a)*.42,1.75,Math.cos(a)*.42],.03,.03,'metal',STEEL,{n:4})}g.limb([0,.24,0],[0,.27,0],.38,.38,'white',[.4,1,.85],{n:12,cap:1,s:-1})},
  console:(g,f)=>{const w=f.w/2-.05;g.box(-w,0,-.3,w,.6,.3,'metal',[.62,.6,.76],{back:1});g.quad([-w,.6,.3],[w,.6,.3],[w,.86,-.3],[-w,.86,-.3],'metal',[.36,.34,.48],{n:[0,.8,.5]});for(let i=0;i<f.w*3;i++)g.ellipsoid(-w+.2+i*.32,.72,.02,.06,.04,.06,'white',[[1,.35,.4],[.4,1,.6],[1,.85,.3]][i%3],{seg:6,ring:3,s:-1});g.box(-.5,.86,-.34,.5,1.5,-.26,'metal',[.2,.2,.28],{back:1});g.quad([-.44,.92,-.25],[.44,.92,-.25],[.44,1.44,-.25],[-.44,1.44,-.25],'screen',[1.1,1.1,1.1],{s:-1})},
  press:g=>{for(const s of[-1,1])g.box(s*.8-.12,0,-.7,s*.8+.12,2.2,.5,'metal',[.9,.55,.22],{back:1});g.box(-.92,1.9,-.7,.92,2.3,.5,'metal',[.9,.55,.22],{back:1});g.box(-.68,0,-.6,.68,.5,.6,'metal',[.42,.4,.5],{back:1});g.box(-.5,1.15,-.42,.5,1.5,.4,'metal',[.72,.74,.82],{back:1});g.limb([0,1.5,0],[0,1.95,0],.14,.14,'metal',STEEL,{n:8});g.box(-.2,.5,-.12,.2,.6,.12,'gold',WHITE,{back:1})},
  belt:(g,f)=>{const w=f.w/2;g.box(-w,.28,-.32,w,.42,.32,'metal',[.26,.26,.32],{back:1});for(let i=0;i<=f.w*2;i++)g.limb([-w+i*.5,.35,-.34],[-w+i*.5,.35,.34],.08,.08,'metal',STEEL,{n:7,cap:1});for(let i=0;i<f.w;i++)g.box(-w+.3+i,.43,-.12,-w+.62+i,.52,.12,'gold',[[1,.6,.6],[.6,.8,1],[.7,1,.6]][i%3],{back:1});legs4(g,w-.1,.2,.28,[.4,.4,.5])},
  gear:g=>{for(let i=0;i<10;i++){const a=i/10*6.283;g.limb([Math.sin(a)*.4,.85+Math.cos(a)*.4,-.3],[Math.sin(a)*.56,.85+Math.cos(a)*.56,-.3],.08,.06,'metal',[.85,.7,.35],{n:4,cap:1})}g.limb([0,.85,-.38],[0,.85,-.22],.44,.44,'metal',[.85,.7,.35],{n:14,cap:1});g.limb([0,.85,-.22],[0,.85,-.14],.12,.12,'metal',[.3,.3,.36],{n:8,cap:1})},
  forge:g=>{g.box(-.95,0,-.45,.95,.75,.35,'brick',[.5,.44,.46],{back:1});g.box(-.7,.75,-.3,.7,.82,.2,'white',[1,.5,.15],{s:-1});g.limb([0,1.3,-.1],[0,2.3,-.2],.6,.24,'brick',[.46,.4,.42],{n:6});for(let i=0;i<7;i++)g.limb([-.5+i*.17,.8,-.05],[-.5+i*.17+.03,1.02+(i%3)*.08,-.05],.07,0,'white',i%2?[1,.75,.25]:[1,.45,.12],{n:4,s:-1})},
  anvil:g=>{g.limb([0,0,0],[0,.36,0],.24,.22,'bark',DARKW,{n:8,cap:1});g.box(-.2,.36,-.12,.2,.46,.12,'metal',[.4,.4,.48],{back:1});g.box(-.3,.46,-.16,.3,.62,.16,'metal',[.5,.5,.58],{back:1});g.limb([.3,.55,0],[.56,.6,0],.1,0,'metal',[.5,.5,.58],{n:6})},
  swords:(g,f)=>{g.box(-f.w/2+.05,.95,-.44,f.w/2-.05,1.1,-.38,'board',DARKW,{back:1});g.box(-f.w/2+.05,1.65,-.44,f.w/2-.05,1.78,-.38,'board',DARKW,{back:1})},
  trophies:g=>{g.box(-.92,0,-.42,.92,.3,.2,'board',DARKW,{back:1});g.box(-.92,1.5,-.42,.92,1.6,.2,'board',DARKW,{back:1});for(const s of[-1,1])g.box(s*.9-.04,.3,-.42,s*.9+.04,1.5,.2,'board',DARKW,{back:1});g.quad([-.86,.3,-.36],[.86,.3,-.36],[.86,1.5,-.36],[-.86,1.5,-.36],'fabric',[.4,.3,.5],{n:[0,.2,1]});for(const[x,k]of[[-.55,1],[0,1.3],[.55,.95]]){g.box(x-.12*k,.3,-.2,x+.12*k,.42,.02,'board',[.4,.2,.2]);g.limb([x,.42,-.09],[x,.6*k+.06,-.09],.04,.03,'gold',WHITE,{n:6});g.limb([x,.58*k+.06,-.09],[x,.92*k+.04,-.09],.05,.17*k,'gold',WHITE,{n:8})}},
  slot:g=>{g.box(-.38,0,-.36,.38,.72,.26,'metal',[.72,.16,.36],{back:1});g.box(-.38,.72,-.36,.38,1.5,.1,'metal',[.86,.2,.42],{back:1});g.quad([-.34,.82,.11],[.34,.82,.11],[.34,1.46,.11],[-.34,1.46,.11],'slots',[1.1,1.1,1.1],{s:-1});g.quad([-.38,.72,.26],[.38,.72,.26],[.38,.8,.1],[-.38,.8,.1],'metal',STEEL,{n:[0,.8,.5]});g.limb([.4,.8,-.1],[.48,1.2,-.1],.025,.025,'metal',STEEL,{n:5});g.ellipsoid(.48,1.24,-.1,.07,.07,.07,'white',[1,.3,.3],{seg:7,ring:4});for(let i=0;i<4;i++)g.ellipsoid(-.28+i*.19,1.55,0,.06,.06,.06,'white',[[1,.8,.3],[.4,.9,1]][i%2],{seg:6,ring:3,s:-1})},
  cards:g=>{g.limb([0,0,0],[0,.5,0],.24,.16,'board',DARKW,{n:8});g.box(-.95,.5,-.44,.95,.58,.44,'board',DARKW,{back:1});g.quad([-.88,.585,.38],[.88,.585,.38],[.88,.585,-.38],[-.88,.585,-.38],'cardfelt',WHITE,{n:[0,1,0]});for(const[x,z,r]of[[-.4,.1,1],[-.2,.12,0],[.1,.08,1]])g.quad([x,.59,z+.12],[x+.15,.59,z+.12],[x+.15,.59,z-.1],[x,.59,z-.1],'white',r?WHITE:[.85,.25,.3],{n:[0,1,0]});for(let i=0;i<3;i++)g.limb([.5+i*.13,.585,-.05],[.5+i*.13,.65+i*.03,-.05],.055,.055,'white',[[1,.35,.35],[.35,.6,1],[1,.85,.3]][i],{n:8,cap:1})},
  bigscreen:(g,f)=>{const w=f.w/2-.05;g.box(-w,.7,-.46,w,2.1,-.38,'metal',[.2,.2,.28],{back:1});const n=f.w;for(let i=0;i<n;i++)g.quad([-w+.06+i*(w*2-.12)/n,.78,-.37],[-w+.06+(i+1)*(w*2-.12)/n,.78,-.37],[-w+.06+(i+1)*(w*2-.12)/n,2.02,-.37],[-w+.06+i*(w*2-.12)/n,2.02,-.37],'screen',[1.1,1.15,1.1],{s:-1})},
  bench:g=>propBench(g),stool:(g,f)=>{g.limb([0,0,0],[0,.44,0],.05,.05,'metal',STEEL,{n:5});g.limb([0,.44,0],[0,.52,0],.2,.2,'fur',f.c||[.9,.3,.4],{n:9,cap:1})}
};
/* flat things and wall things never block the way */
const FLAT={
  rug:(g,f)=>{const w=f.w/2,h=f.h/2;for(let i=0;i<f.w;i++)for(let j=0;j<f.h;j++)g.quad([-w+i,.012,-h+j+1],[-w+i+1,.012,-h+j+1],[-w+i+1,.012,-h+j],[-w+i,.012,-h+j],'carpet',f.c||[.8,.35,.35],{n:[0,1,0]})},
  painting:g=>g.quad([-.42,1.05,-.47],[.42,1.05,-.47],[.42,1.75,-.47],[-.42,1.75,-.47],'painting',WHITE,{n:[0,.3,1]}),
  window:g=>g.quad([-.45,.85,-.47],[.45,.85,-.47],[.45,1.8,-.47],[-.45,1.8,-.47],'window',[1.1,1.1,1.1],{s:-1}),
  banner:(g,f)=>g.fan([[-.3,2.1,-.46],[.3,2.1,-.46],[.3,1.1,-.46],[0,.9,-.46],[-.3,1.1,-.46]],'fabric',f.c||WHITE,{n:[0,.3,1]}),
  sign:(g,f)=>g.quad([-.45,1.1,-.46],[.45,1.1,-.46],[.45,2,-.46],[-.45,2,-.46],f.cell,WHITE,{n:[0,.3,1]}),
  mat:g=>g.quad([-.45,.014,.42],[.45,.014,.42],[.45,.014,-.3],[-.45,.014,-.3],'wrap',[.6,.42,.3],{n:[0,1,0]})
};
const LOOKAT={bed:['Soft. Slightly warm. Somebody just got up.','The blanket has little comets on it.'],table:['Crumbs. A half-finished cup of something.'],chair:['One leg is shorter than the others.'],sofa:['You find a button and no coins.','It has a monster-shaped dent in it.'],tv:['A cooking show. The host is fusing two soups.','It is the Splice Cup replay. Again.'],books:['"Fusing for Beginners." Page 40 is stuck together.','"So Your Worm Has Opinions."','A row of diaries. You leave them alone.'],stove:['Soup. It has been soup for days.'],sink:['One spoon. It has always been that one spoon.'],fridge:['A jar labelled DO NOT. Nothing else.','Leftovers, stacked by age.'],plant:['Somebody talks to this plant. It looks smug.'],lamp:['Warm light. A moth is making plans.'],fireplace:['It crackles. You could stay here a while.'],wardrobe:['Seven identical scarves.','Coats. You check for a secret door. No.'],desk:['Forty-one tabs open. All of them about eggs.'],piano:['You press a key. The pet looks up, hopeful.'],aquarium:['Three fish. One of them has clearly noticed you.'],cauldron:['It bubbles in a way that sounds like gossip.'],bag:['You give it a polite punch. It wins.'],weights:['The heaviest one has dust on it.'],easel:['A landscape. The sun has been painted over twice.'],toilet:['You decide this is not the time.'],crate:['It says FRAGILE. Something inside agrees.'],barrel:['Smells like pickles.'],hay:['Poky.'],trough:['Fresh water.'],gear:['It turns, very slowly, all day long.'],belt:['Chips roll past, still warm.'],press:['It could flatten a bad idea into a good one.'],forge:['Hot enough to make you step back.'],anvil:['Dented by a hundred good swords and one bad one.'],trophies:['Every cup but this year\'s.'],tube:['Something is asleep in there. It is snoring bubbles.'],console:['Five dials: head, torso, arms, legs, tail.'],stool:['Swivels.'],bench:['Comfortable enough.'],bigscreen:['Next race starts when somebody bets.']};

/* ---------- building a room ---------- */
const THEMES=[
  {n:'cozy',wall:[.95,.86,.72],floor:'plank',fc:[1,.95,.9],a:'fireplace',b:'books',rug:[.8,.35,.35],sofa:[.45,.6,.4],bed:[.8,.4,.4],lines:['Come in, come in. The kettle is on.','I leave the door open. Keeps the house from getting lonely.']},
  {n:'modern',wall:[.8,.88,.95],floor:'tile',fc:[.95,.97,1],a:'tv',b:'desk',rug:[.35,.6,.8],sofa:[.3,.34,.5],bed:[.3,.6,.8],lines:['I work from home. The home is winning.','Shoes off, please. Paws are fine.']},
  {n:'witch',wall:[.5,.4,.66],floor:'plank',fc:[.7,.55,.62],a:'cauldron',b:'books',rug:[.5,.3,.7],sofa:[.4,.28,.5],bed:[.45,.3,.65],lines:['It is not a potion. It is lunch.','I read your palm when you came in. You wave too much.']},
  {n:'gym',wall:[.88,.8,.76],floor:'plank',fc:[.95,.85,.75],a:'weights',b:'bag',rug:[.3,.32,.4],sofa:[.7,.25,.25],bed:[.35,.35,.45],lines:['Two hundred beats a day. That is how combos get clean.','My monster lifts. I mostly count.']},
  {n:'gamer',wall:[.34,.32,.5],floor:'carpet',fc:[.42,.4,.6],a:'desk',b:'tv',rug:[.2,.75,.75],sofa:[.7,.3,.65],bed:[.25,.7,.75],lines:['One more round. Then sleep. One more round.','The slots at the Game Corner pay back about nine coins in ten. I did the math. Then I went anyway.']},
  {n:'artist',wall:[.98,.95,.88],floor:'plank',fc:[1,.92,.82],a:'easel',b:'piano',rug:[.95,.7,.3],sofa:[.95,.6,.45],bed:[.95,.75,.4],lines:['Hold still. No, not you. The one behind you.','I paint monsters. They never like their noses.']},
  {n:'botanist',wall:[.82,.93,.78],floor:'tile',fc:[.9,1,.88],a:'aquarium',b:'plant',rug:[.4,.7,.4],sofa:[.55,.72,.42],bed:[.5,.75,.5],lines:['Mind the seedlings. And the one that bites.','Grass types make good roommates. They hardly shed.']},
  {n:'family',wall:[1,.88,.82],floor:'plank',fc:[1,.94,.86],a:'tv',b:'books',rug:[.95,.55,.5],sofa:[.85,.5,.35],bed:[.95,.6,.6],lines:['Dinner is at six. It is always at six.','The little one wants a worm with a sword. I said maybe for a birthday.']}
];
function makeRoom(b){
  const r=makeRng(W.seed+b.id),N=WW*WH,R={b,k:b.k,n:b.k==='house'?'':BUILD[b.k].n,w:11,h:8,ex:6,solid:new Uint8Array(N),tallB:new Uint8Array(N),furn:[],npcs:[],mons:[],wall:[.9,.86,.8],cell:'paper',floor:'plank',fc:WHITE,basket:[],goods:[]};
  const I=(x,y)=>y*WW+x;R.I=I;R.inb=(x,y)=>x>=1&&y>=1&&x<=R.w&&y<=R.h;
  const put=(k,x,y,w=1,h=1,o={})=>{R.furn.push({k,x,y,w,h,...o});if(FURN[k])for(let j=0;j<h;j++)for(let i=0;i<w;i++){R.solid[I(x+i,y+j)]=1;if(['rack','books','wardrobe','fridge'].includes(k))R.tallB[I(x+i,y+j)]=1}};
  const who=(x,y,n,lines,o={})=>{const p={id:b.id+'p'+R.npcs.length,x,y,dir:0,n,lines,look:r.int(0,LOOKS.length-1),hx:x,hy:y,...o};R.npcs.push(p);R.solid[I(x,y)]=1;return p};
  const pet=(c,x,y,o={})=>R.mons.push({c,x,y,fx:x,fy:y,sx:x,sy:y,t:1,w:r()*2,yaw:0,...o});
  const folk=()=>r.pick(FOLK);
  if(b.k==='house'){
    const T=THEMES[(hashStr(W.seed+b.town)+W.buildings.filter(q=>q.k==='house').indexOf(b)*3)%THEMES.length],flip=r.chance(.5);Object.assign(R,{w:11,h:7,ex:6,wall:T.wall,floor:T.floor,fc:T.fc,theme:T.n});
    const name=folk();R.n=name+'\'s house';const P=(k,x,y,w=1,h=1,o={})=>put(k,flip?R.w+2-x-w:x,y,w,h,o);
    const two=k=>['tv','cauldron','easel','bag','plant'].includes(k)?1:2;
    P('window',2,1);P('window',10,1);P('painting',7,1);P(T.a,3,1,two(T.a),1);P(T.b,5,1,two(T.b),1);P('stove',9,1);P('sink',10,1);P('fridge',11,1,1,1,{c:mixc(T.wall,WHITE,.4)});
    P('rug',3,3,3,2,{c:T.rug});P('sofa',3,5,2,1,{c:T.sofa,ry:PI});P('table',8,4,2,1);P('chair',8,5,1,1,{ry:PI});P('chair',9,3);P('bed',1,2,1,2,{c:T.bed});P('wardrobe',1,1,1,1);P(r.pick(['lamp','plant']),1,6);P(r.pick(['plant','barrel','crate']),11,7);if(r.chance(.3))P('toilet',11,5);
    const h=who(flip?R.w+1-7:7,3,name,T.lines,{wander:1,gift:1});if(T.n==='family'||r.chance(.35)){const kid=folk();who(flip?R.w+1-5:5,6,kid,[r.pick(['My pet can beat your pet. It is just tired today.','Are you going to fuse that? Can I watch?','I want a sword. Everybody says when I am older.'])],{wander:1,small:1})}
    pet(spawn(r.pick(SP.filter(s=>s.rar<2)),5,r),flip?R.w+1-5:5,3);
  }
  if(b.k==='shop'){
    Object.assign(R,{w:12,h:8,ex:6,wall:[.72,.86,.95],floor:'tile',fc:[.97,.96,.92],cell:'paper'});
    put('window',2,1);put('window',10,1);put('sign',7,1,1,1,{cell:'s_shop'});put('counter',9,4,4,1);put('register',10,4);put('crate',12,1);put('barrel',11,1);put('plant',1,8);put('plant',12,8);put('rug',5,7,3,2,{c:[.35,.55,.75]});
    const goods=['ring','ring','tonic','tonic','gring','revive','mutagen','catalyst','chip','chip'],spots=[[2,1],[4,1],[2,4],[5,4],[2,6]];let q=0;const mv=r.shuffle(BASE_MOVES.filter(m=>m.p<90));
    for(const[x,y]of spots){put('rack',x,y,2,1);for(let i=0;i<2;i++){const it=goods[q],m=it==='chip'?mv[q]:null;R.goods.push({i:q,it,x:x+i,y,p:m?(m.p>=50||m.p===0?110:60):ITEMS[it].p,mv:m&&m.n,name:m?m.n+' chip':ITEMS[it].n});q++}}
    const c=who(10,3,folk(),[''],{clerk:1,look:r.int(0,7)});R.clerk={n:c,st:'floor',t:2,sus:0,ang:0};if(r.chance(.7))who(3,3,folk(),['I come to look at the Gilded Rings. They know me.'],{wander:1});
  }
  if(b.k==='rest'){
    Object.assign(R,{w:12,h:7,ex:6,n:'Rest House',wall:[1,.84,.76],fc:[1,.92,.84]});put('window',2,1);put('window',11,1);put('sign',4,1,1,1,{cell:'s_rest'});put('fireplace',6,1,2,1);put('counter',2,3,3,1);put('books',1,1,1,1);put('rug',6,3,2,2,{c:[.9,.5,.4]});for(const x of[9,11])put('bed',x,1,1,2,{c:[.9,.5,.5]});put('bed',12,4,1,2,{c:[.5,.6,.9]});put('plant',10,1);put('table',8,6,2,1);put('chair',7,6,1,1);put('lamp',1,7);
    who(3,2,'Innkeeper',[''],{act:restHouse,look:1});who(10,5,folk(),[r.pick(['I walked from the other town. My feet have their own weather.','They say the shopkeeper reads the same magazine every day. Very absorbed in it.','I dreamed my worm won the Cup. I do not own a worm.'])],{wander:1});pet(spawn(r.pick(SP.filter(s=>s.rar<1)),4,r),6,5);
  }
  if(b.k==='ranch'){
    Object.assign(R,{w:15,h:9,ex:4,n:'Breeding Ranch',wall:[.72,.32,.26],cell:'board',floor:'hay',fc:[.95,.86,.62]});put('sign',4,1,1,1,{cell:'s_ranch'});put('counter',2,4,3,1);put('hay',1,1);put('hay',2,1);put('barrel',1,9);put('trough',9,2,2,1);put('fence',6,1,1,1);for(let y=2;y<=8;y++)put('fence',6,y,1,1,{ry:PI/2,w0:1});for(let x=7;x<=15;x++)put('fence',x,8,1,1);put('hay',14,2);put('window',12,1);put('window',8,1);
    who(3,3,'Rancher',[''],{act:()=>ranchPanel(),look:3});S.box.slice(0,9).forEach((c,i)=>pet(c,8+(i*3)%7,3+(i*2)%5,{pen:1}));
  }
  if(b.k==='fusion'){
    Object.assign(R,{w:13,h:8,ex:7,n:'Fusion Lab',wall:[.72,.68,.9],cell:'metal',floor:'metal',fc:[.8,.8,.95]});const c=r.shuffle(SP);for(let i=0;i<5;i++){put('tube',2+i*2+(i>2?1:0),2);pet(spawn(c[i],5,r),2+i*2+(i>2?1:0),2,{still:1,k:.62,lift:.3})}put('sign',7,1,1,1,{cell:'s_fusion'});put('console',6,4,3,1);put('desk',1,6,2,1);put('books',12,1,2,1);put('plant',13,8);put('crate',1,8);
    who(7,5,'Dr. Weld',[''],{act:()=>fusionPanel(),look:6,dir:0});who(3,5,folk(),['Tube three hums when it dreams.','Five donors, five parts. The machine does the rest. Mostly the machine.'],{wander:1});R.npcs[0].dir=0;
  }
  if(b.k==='factory'){
    Object.assign(R,{w:14,h:8,ex:7,n:'Move Factory',wall:[.72,.52,.4],cell:'brick',floor:'metal',fc:[.82,.76,.7]});put('press',3,1,2,2);put('belt',6,2,4,1);put('gear',11,1);put('gear',1,1);put('gear',13,1);put('sign',8,1,1,1,{cell:'s_factory'});for(const[x,y]of[[13,4],[14,4],[14,5],[1,7]])put('crate',x,y);put('barrel',13,8);put('counter',5,4,3,1);
    who(6,5,'Forewoman',[''],{act:()=>factoryPanel(),look:2});who(11,4,folk(),['Press, stamp, hiss. Press, stamp, hiss. I hear it in my sleep.','A quirk is just the press having a mood.'],{wander:1});
  }
  if(b.k==='smith'){
    Object.assign(R,{w:12,h:7,ex:6,n:'Blacksmith',wall:[.5,.46,.5],cell:'brick',floor:'pave',fc:[.68,.66,.7]});put('forge',2,1,2,1);put('anvil',4,3);put('swords',6,1,5,1);put('barrel',12,1);put('barrel',1,5);put('counter',7,4,4,1);put('crate',12,6);put('sign',5,1,1,1,{cell:'s_smith'});
    who(8,3,'Smith',[''],{act:smithTalk,look:0});R.wallSwords=[0,1,2,3,4].map(i=>[6.6+i*.95,smithStock(b)[i%smithStock(b).length]]);
  }
  if(b.k==='stadium'){
    Object.assign(R,{w:15,h:8,ex:8,n:'Stadium lobby',wall:[.86,.32,.36],cell:'paper',floor:'carpet',fc:[.62,.2,.3]});put('trophies',2,1,2,1);put('trophies',13,1,2,1);for(const x of[5,11])put('banner',x,1);put('counter',6,3,5,1);put('bench',2,5,2,1);put('bench',13,5,2,1);put('plant',1,8);put('plant',15,8);put('rug',7,4,3,5,{c:[.95,.75,.3]});
    who(8,2,'Cup Official',[''],{act:()=>stadiumPanel(),look:5});who(4,6,folk(),['I have a ticket for every round. I have had them since spring.'],{wander:1});who(12,6,folk(),['Watch the champion\'s last monster. When it glows, guard.'],{wander:1});pet(spawn(r.pick(SP),9,r),11,6);
  }
  if(b.k==='arcade'){
    Object.assign(R,{w:15,h:9,ex:8,n:'Game Corner',wall:[.36,.2,.52],cell:'paper',floor:'carpet',fc:[.42,.22,.62]});for(let i=0;i<4;i++){put('slot',2+i,1,1,1,{act:slotsPanel});if(i%2===0)put('stool',2+i,2)}put('bigscreen',9,1,5,1,{act:derbyPanel});put('counter',10,4,3,1);put('cards',4,5,2,1,{act:hiloPanel});put('counter',13,7,3,1);put('plant',1,1);put('plant',7,1);put('plant',1,9);
    who(11,3,'Bookie',[''],{act:derbyPanel,look:7});who(5,4,'Dealer',[''],{act:hiloPanel,look:4});who(14,6,'Prize desk',[''],{act:prizePanel,look:6});who(3,7,folk(),['I am one spin away. I have been one spin away since Tuesday.'],{wander:1});who(9,7,folk(),['Never bet what you need for tonics. That is my whole system.'],{wander:1});
  }
  put('mat',R.ex,R.h);return R;
}
/* ---------- scene ---------- */
function buildRoomScene(R){
  while(roomScene.children.length){const c=roomScene.children[0];roomScene.remove(c);if(c.userData.own)c.geometry.dispose()}roomScene.add(glow.mesh,emo.mesh);
  const g=new Geo();g.at(0,0,0);const w=R.w,h=R.h,H=2.35,cell=R.cell,col=R.wall;
  for(let y=1;y<=h;y++)for(let x=1;x<=w;x++)g.quad([x,0,y+1],[x+1,0,y+1],[x+1,0,y],[x,0,y],R.floor,mulc(R.fc,.94+h2(x,y,4)*.08),{n:[0,1,0]});
  for(let x=1;x<=w;x++)for(let j=0;j<2;j++)g.quad([x,j*H/2,1],[x+1,j*H/2,1],[x+1,(j+1)*H/2,1],[x,(j+1)*H/2,1],cell,j?col:mulc(col,.9),{n:[0,.35,.9]});
  for(let y=1;y<=h;y++)for(const s of[0,1]){const X=s?w+1:1,o=y===h?.42:1;for(let j=0;j<2;j++)g.quad([X,j*H/2*o,s?y:y+1],[X,j*H/2*o,s?y+1:y],[X,(j+1)*H/2*o,s?y+1:y],[X,(j+1)*H/2*o,s?y:y+1],cell,mulc(col,s?.7:.82),{n:[s?-.8:.8,.4,.3]})}
  g.box(1,0,1.0,w+1,.14,1.05,'board',DARKW);for(let x=1;x<=w;x++)if(x!==R.ex)g.box(x,0,h+1,x+1,.22,h+1.12,'board',mulc(col,.6));g.box(.88,H,.88,w+1.12,H+.12,1.02,'board',DARKW,{back:1});
  for(const f of R.furn){const cx=f.x+f.w/2,cz=f.y+f.h/2;g.at(cx,0,cz,1,f.ry||0);(FURN[f.k]||FLAT[f.k])(g,f)}g.at(0,0,0);
  const m=new THREE.Mesh(g.build(),worldMat);m.userData.own=1;roomScene.add(m);
  for(const[x,id]of R.wallSwords||[]){const s=new THREE.Mesh(swordGeo(id),plainMat);s.position.set(x,.98,1.1);s.rotation.z=.12;roomScene.add(s)}
  R.goodMesh=[];for(const q of R.goods){if(goodGone(R,q))continue;const n=[];for(const[a,b]of[[.28,.5],[.72,.5],[.5,.94]]){const s=itemMesh(q.it==='chip'?'chip':q.it);s.position.set(q.x+a,b-.02,q.y+.5);s.scale.setScalar(.62);s.rotation.y=a*2;roomScene.add(s);n.push(s)}R.goodMesh[q.i]=n}
  if(R.clerk){const p=new THREE.BufferGeometry(),N=14;p.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*9),3));for(const[k,s,v]of[['normal',3,1],['uv',2,.03],['color',3,1],['sway',1,-1]])p.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*3*s).fill(v),s));const u=fxUv('glow',.5,.5);for(let i=0;i<N*3;i++){p.attributes.uv.array[i*2]=u[0];p.attributes.uv.array[i*2+1]=u[1]}const c=new THREE.Mesh(p,glowMat);c.frustumCulled=false;c.renderOrder=2;c.userData.own=1;roomScene.add(c);R.cone=c}
}
const goodGone=(R,q)=>{const t=(S.shops[R.b.id]||{}).gone||{};return R.basket.includes(q)||t[q.i]!=null&&S.steps-t[q.i]<450};
let sneaking=false;
function enterRoom(b){
  snd('door');wipe(()=>{room=makeRoom(b);room.ox=b.dx;room.oy=b.dy+1;clearEnts();glow.list=[];emo.list=[];actScene=roomScene;buildRoomScene(room);S.x=room.ex;S.y=room.h;S.dir=3;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};sneaking=false;S.seenIn[b.id]=1;checkGoals();hud()});
}
function closeRoom(back=true){if(!room)return;const R=room;room=null;clearEnts();glow.list=[];emo.list=[];actScene=worldScene;worldScene.add(glow.mesh,emo.mesh);sneaking=sneakTog=false;if(back){S.x=R.ox;S.y=R.oy;S.dir=0;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};camY=0;setMood(W.biome(S.x,S.y));streamChunks(20)}hud()}
/* a quick pixel wipe between inside and outside */
function wipe(mid){if(isStill.matches){mid();return}mode='talk';const w=$('wipe');w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(()=>{mid();mode='world'},230)}
function tryExit(){
  const R=room;if(!R)return;if(R.k==='shop'&&R.basket.length){
    if(sneaking){if(!R.ease){R.ease=.01;toast('You ease the door open. Do not get seen.',2200)}return}
    return caught('The bell over the door rings.');
  }
  snd('door');wipe(()=>{closeRoom();save()});
}
const furnAt=(x,y)=>room&&room.furn.find(f=>FURN[f.k]&&x>=f.x&&x<f.x+f.w&&y>=f.y&&y<f.y+f.h);
async function useFurn(f,x,y){
  if(f.act)return f.act();
  if(f.k==='rack'){const q=room.goods.find(g=>g.x===x&&g.y===y);if(!q||goodGone(room,q))return say('Empty shelf',['Sold out for now. They restock while you are away.']);
    const k=await say(q.name,[(q.it==='chip'?`Teaches ${q.mv}.`:ITEMS[q.it].t)+` The tag says ${q.p} coins.`],null,['Take one','Leave it']);if(k===0){room.basket.push(q);for(const m of room.goodMesh[q.i]||[])roomScene.remove(m);snd('tap');hud();if(room.basket.length===1)toast('It is in your basket. Pay at the counter.',3600)}return}
  if(f.k==='counter'){const n=room.npcs.find(n=>(n.act||n.clerk)&&Math.abs(n.x-x)<=2&&Math.abs(n.y-y)<=1);if(n)return talkTo(n)}
  if(f.k==='swords')return room.npcs[0].act();if(f.k==='register')return talkTo(room.clerk.n);
  const l=LOOKAT[f.k];if(l)return say(f.k==='books'?'Bookshelf':f.k[0].toUpperCase()+f.k.slice(1),[l[hashStr(room.b.id+f.k)%l.length]]);
}
/* ---------- the shopkeeper ---------- */
async function clerkTalk(){
  const R=room,c=R.clerk,n=c.n,sh=S.shops[R.b.id]=S.shops[R.b.id]||{gone:{}},sum=R.basket.reduce((s,q)=>s+q.p,0);c.st='talk';c.t=2;
  if(sh.fine){const k=await say(n.n,[`You. I remember the fight. I also remember the bill: ${sh.fine} coins, then we are square.`],LOOKS[n.look],[`Pay ${sh.fine}`,'Not today']);if(k===0&&pay(sh.fine)){sh.fine=0;save();return say(n.n,['Fine. Clean slate. I am still watching the shelves.'],LOOKS[n.look])}return}
  if(R.basket.length){const k=await say(n.n,[`${R.basket.map(q=>q.name).join(', ')}. That comes to ${sum} coins.`],LOOKS[n.look],[`Pay ${sum}`,'Put it back','Keep looking']);
    if(k===0&&pay(sum)){for(const q of R.basket){pocket(q);sh.gone[q.i]=S.steps}R.basket=[];snd('up');hud();save();return say(n.n,['Pleasure. Mind the bell on your way out.'],LOOKS[n.look])}
    if(k===1){R.basket=[];buildRoomScene(R);clearEnts();hud();toast('You put everything back.')}return}
  const k=await say(n.n,[r1(['Morning. Everything on the shelves is for sale. The bell on the door is not.','Have a look around. I notice more than I seem to.','New stock came in. Same prices. Same bell.'])],LOOKS[n.look],['Order from the counter','Just looking']);if(k===0)shopPanel(R.b);
}
const r1=l=>l[Math.floor(Math.random()*l.length)];
const pocket=q=>{if(q.it==='chip')S.chips.push(chipOf(baseMove(q.mv)));else S.bag[q.it]=(S.bag[q.it]||0)+1};
const GAZE={floor:[-2.35,3],door:[-2.62,2.2],read:[null,3.2],stock:[null,3.2],talk:[null,1]};
function clear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d*4);for(let i=1;i<n;i++){const x=Math.floor(x0+(x1-x0)*i/n),y=Math.floor(y0+(y1-y0)*i/n);if(!room.inb(x,y)||room.tallB[room.I(x,y)])return i/n*d}return d}
function clerkSees(){const c=room.clerk,g=c.look;if(g==null)return false;const x=c.n.x+.5,y=c.n.y+.7,px=P.fx+.5,py=P.fy+.5,a=Math.atan2(px-x,py-y),d=Math.hypot(px-x,py-y);let q=a-g;while(q>PI)q-=2*PI;while(q<-PI)q+=2*PI;return Math.abs(q)<.56&&clear(x,y,px,py)>=d-.3}
function updateClerk(dt){
  const R=room,c=R.clerk;if(!c)return;c.t-=dt;if(c.t<=0){const o=['floor','read','door','stock','read'],i=(o.indexOf(c.st)+1+(Math.random()<.25?1:0))%o.length;c.st=c.st==='read'&&c.prev==='door'?'stock':o[i];c.prev=c.st;c.t=GAZE[c.st][1]*(.8+Math.random()*.5)}
  const base=GAZE[c.st][0],sweep=base==null?null:Math.atan2(R.ex+.5-c.n.x-.5,R.h+.5-c.n.y-.5)+(c.st==='floor'?-.55+Math.sin(performance.now()/900)*.5:Math.sin(performance.now()/700)*.14);c.look=sweep;c.n.dir=c.st==='stock'?3:0;c.yaw=c.st==='stock'?PI:sweep==null?0:sweep;
  const sees=clerkSees(),unpaid=R.basket.length>0;c.sees=sees;
  if(unpaid&&sees&&(sneaking||R.ease))c.sus+=dt*(R.ease?2.6:.75);else c.sus=Math.max(0,c.sus-dt*.22);
  if(c.sus>=1)return caught(R.ease?'"The door is not a secret passage," says a voice behind you.':'"You can stand up straight. I can see you."');
  if(R.ease){if(!sneaking||P.t<1||S.x!==R.ex||S.y!==R.h||!unpaid)R.ease=0;else{R.ease+=dt/1.7;if(R.ease>=1)slipOut()}}
}
function slipOut(){const R=room,sh=S.shops[R.b.id]=S.shops[R.b.id]||{gone:{}},names=R.basket.map(q=>q.name);R.ease=0;for(const q of R.basket){pocket(q);sh.gone[q.i]=S.steps}R.basket=[];S.made.lifted=(S.made.lifted||0)+names.length;questEvent('lift');wipe(()=>{closeRoom();save();toast(`You slip out with ${names.join(', ')}. The bell never rang.`,4600)})}
async function caught(why){
  const R=room,c=R.clerk,n=c.n,sum=R.basket.reduce((s,q)=>s+q.p,0),goods=R.basket;if(R.busted)return;R.busted=1;R.ease=0;c.sus=0;P.path=[];after=null;keys.clear();hold=null;mode='talk';snd('alert');n.alert=performance.now();n.cue=['surprise',700];talkNpc=n;P.cue=['gasp',900];await wait(650);n.cue=['stomp',1100];
  await say(n.n,[why,'That is not paid for. Nobody walks out on my stock.'],LOOKS[n.look]);
  if(!S.party.some(c=>c.hp>0)){R.basket=[];R.busted=0;mode='world';buildRoomScene(R);clearEnts();return say(n.n,['Your team can barely stand. Put it down and go.'],LOOKS[n.look])}
  const lv=Math.max(5,...S.party.map(c=>c.lv)),r=live,mk=()=>spawn(r.pick(SP.filter(s=>s.rar===1||s.rar===2)),lv,r),b=mk();b.lv=lv+1;b.w=r.pick(['gladius','khopesh','ida']);b.hp=maxHp(b);
  const res=await startBattle(S.party,[mk(),b],{trainer:1,smart:1,foeName:n.n,look:LOOKS[n.look],biome:'meadow',indoor:1});const sh=S.shops[R.b.id]=S.shops[R.b.id]||{gone:{}};
  if(res.over==='win'){mode='world';$('hud').hidden=false;for(const q of goods){pocket(q);sh.gone[q.i]=S.steps}R.basket=[];sh.fine=sum*2;S.made.lifted=(S.made.lifted||0)+goods.length;await say(n.n,[`Take it, then. But this goes on your bill: ${sum*2} coins. You will not buy so much as a crumb here until it is paid.`],LOOKS[n.look]);wipe(()=>{closeRoom();save(true)})}
  else{R.basket=[];await settle(res)}
}
/* ---------- drawing ---------- */
function drawRoom(now,dt){
  const R=room,t=now/1000,px=P.fx+.5,pz=P.fy+.6,asp=lowW/lowH,k=asp<.8?1.12:1,still=isStill.matches;U.uTime.value=t;mood.fog=[.03,.025,.07];mood.amb=[.66,.62,.7];mood.sun=[.5,.46,.38];applyMood(40,70);U.uNight.value=0;
  const hw=(R.w+2)/2,vis=Math.min(1,(asp*4.3*k)/hw),tx=(R.w+2)/2+(px-(R.w+2)/2)*(asp<.8?.86:Math.max(0,1-vis)*.9+.12),tz=(R.h+1)/2+.9+(pz-(R.h+1)/2)*.42;
  cam3.aspect=asp;cam3.fov=38;cam3.updateProjectionMatrix();const lift=asp<.8?.2:1.15;cam3.position.set(tx,8.3*k,tz-lift+7.6*k);cam3.lookAt(tx,.4,tz-lift-.7);cam3.updateMatrixWorld();actScene=roomScene;used=new Set();
  const e=ent('me',()=>personModel(HERO,5),px,pz,YAW[S.dir],t,P.t<1?1:0,{shadow:.62,person:1,actor:P});e.m.scale.set(1,sneaking?.8:1,1);const lead=S.party[0];if(lead&&P.trail){const T=P.trail;if(T.fx!==P.fx||T.fy!==P.fy)ent('lead'+lead.id+(lead.w||''),()=>monModel(lead),T.fx+.5,T.fy+.55,Math.atan2(P.fx-T.fx,P.fy-T.fy),t,P.t<1?1:0,{scale:.76,shadow:.85,actor:P.trail})}
  for(const n of R.npcs){const e=ent('n'+n.id,()=>personModel(LOOKS[n.look],hashStr(n.id)),(n.fx??n.x)+.5,(n.fy??n.y)+.6,n.clerk?R.clerk.yaw:YAW[n.dir],t,n.t<1?1:0,{shadow:.62,scale:n.small?.72:1,person:1,actor:n});if(n.clerk)e.m.userData.rig.hold=R.clerk.st==='read'?'read':R.clerk.st==='stock'?'reach':null}
  for(const[i,m]of R.mons.entries()){const o=ent('m'+i,()=>monModel(m.c),m.fx+.5,m.fy+.55,m.still?Math.sin(t*.4+i)*.6:m.yaw,t,m.t<1?1:0,{scale:m.k||.72,shadow:m.still?0:.8,actor:m});if(m.lift)o.o.position.y=m.lift+Math.sin(t*1.3+i)*.05;if(m.still&&!still&&Math.random()<dt*3)glow.add({x:m.x+.2+Math.random()*.6,y:.4,z:m.y0||m.fy+.8,vy:.7,life:1.3,size:.1,cell:'ring',col:[.4,1,.85]})}
  dropEnts();
  if(!still)for(const f of R.furn){if((f.k==='fireplace'||f.k==='forge')&&Math.random()<dt*9)glow.add({x:f.x+.6+Math.random()*.8,y:f.k==='forge'?.9:.4,z:f.y+.75,vy:.9,vx:(Math.random()-.5)*.3,life:.8,size:.1,cell:'orb',col:[1,.55,.15]});if(f.k==='cauldron'&&Math.random()<dt*5)glow.add({x:f.x+.3+Math.random()*.4,y:.7,z:f.y+.5,vy:.6,life:1,size:.18,cell:'ring',col:[.4,1,.4]})}
  if(R.cone){const c=R.clerk,p=R.cone.geometry.attributes.position.array,q=R.cone.geometry.attributes.color.array,N=14,x=c.n.x+.5,y=c.n.y+.7,on=c.look!=null&&R.basket.length>0;R.cone.visible=on;if(on){const col=c.sees?[.75,.12,.12]:[.3,.28,.08];let pr=null;for(let i=0;i<=N;i++){const a=c.look-.56+1.12*i/N;let d=9;d=clear(x,y,x+Math.sin(a)*d,y+Math.cos(a)*d);const v=[x+Math.sin(a)*d,.05,y+Math.cos(a)*d];if(pr){const o=(i-1)*9;p.set([x,.05,y,...pr,...v],o);q.set([...col,...mulc(col,.35),...mulc(col,.35)],o)}pr=v}R.cone.geometry.attributes.position.needsUpdate=R.cone.geometry.attributes.color.needsUpdate=true}}
  glow.update(dt,cam3);emo.update(dt,cam3);_v.set(px,.6,pz).applyMatrix4(cam3.matrixWorldInverse);const f=project(cam3,px,.6,pz);U.uFocus.value.set(f.x,lowH-f.y,24,-_v.z);draw(roomScene,cam3);
  X.clearRect(0,0,lowW,lowH);
  if(R.clerk){const c=R.clerk,q=project(cam3,c.n.x+.5,1.35,c.n.y+.6),al=c.n.alert&&now-c.n.alert<900;if(al)label('!',q.x,q.y-14,'#ffcf2e','#200');else if(R.basket.length&&(c.st==='read'||c.st==='stock'))label(c.st==='read'?'reading':'restocking',q.x,q.y-12,'#1c6b3a');
    if(c.sus>.02||R.ease){const u=project(cam3,px,1.45,pz),bar=(y,v,col)=>{X.fillStyle='#0b0820';X.fillRect(Math.round(u.x)-17,y,34,6);X.fillStyle=col;X.fillRect(Math.round(u.x)-16,y+1,Math.round(32*clamp01(v)),4)};if(c.sus>.02)bar(Math.round(u.y)-10,c.sus,'#ff4050');if(R.ease)bar(Math.round(u.y)-18,R.ease,'#60e080')}}
  for(const n of R.npcs){if(n.clerk||n.act){const near=Math.hypot(n.x-P.fx,n.y-P.fy)<3.4;if(near&&!(n.clerk&&R.basket.length)){const q=project(cam3,n.x+.5,1.32,n.y+.6);label(n.clerk?'Cashier':n.n,q.x,q.y-12,'#1c2f9c')}}}
  if(Math.hypot(R.ex-P.fx,R.h-P.fy)>1.2){const q=project(cam3,R.ex+.5,0,R.h+1.1);label('exit',q.x,q.y-2,'#6b1c3a')}
}
