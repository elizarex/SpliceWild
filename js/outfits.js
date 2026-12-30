/* What the trainer wears and looks like. Prefix of. The pieces come from Blender (js/outfitmesh.js, tools/blender/outfits.py),
   the list with names and prices from tools/blender/outfits.json.
   On the hero:  fit  'id:way:hat'   way 0-3 is the colours, hat 1 with its own headgear, 0 with your own hat or hair
                 base 'build:extra,extra'
   Owned clothes: S.of = {own:{id:1}}. Everything goes through hlLook, so shops, creator, films and portraits all agree. */
const OF_BY=Object.fromEntries(OF_LIST.map(o=>[o.id,o])),
  OF_CATS=[['road','On the road'],['street','Street'],['sport','Sport'],['swim','Swim'],['work','Uniforms'],['fancy','Dressed up']],
  OF_BUILDS=[['slim','Slim'],['lean','Lean'],['broad','Broad'],['round','Round']],
  OF_EXTRAS=[['glasses','Glasses'],['shades','Shades'],['patch','Eyepatch'],['freckles','Freckles'],['plaster','Plaster'],['scar','Scar'],['paint','Face paint'],['tash','Moustache'],['goatee','Goatee'],['hoops','Hoops']],
  OF_FREE=['','ringfarer','hoodie','stripes','ringtee','sundress','track'],
  /* what each cut is made of: over a bare skull cap; those that stand up make room for a hat */
  OF_CUT={messy:['crop','tuft'],short:['crop'],crop:[],slick:['c_slick',1],bob:['c_bob'],tied:['c_pony'],long:['fringe'],twin:['c_twin'],mohawk:['c_mohawk',1],curls:['c_curls',1],spikes:['c_spikes',1],braid:['c_braid'],undercut:['c_undercut'],buns:['c_buns',1],waves:['c_waves'],fluff:['c_fluff',1]};
HL_HAIRS.push(['twin','Twin tails'],['mohawk','Mohawk. Really.'],['curls','Curls'],['spikes','Static'],['braid','One braid'],['undercut','Half finished'],['buns','Two buns'],['waves','Waves'],['fluff','Recently washed']);
const ofFitOf=v=>{const m=/^([a-z0-9]{0,16}):([0-3]):([01])$/.exec(v||'');return m&&(m[1]===''||OF_BY[m[1]])?{o:OF_BY[m[1]]||null,way:+m[2],hat:+m[3]}:null},
  ofBaseOf=v=>{const[b='',x='']=String(v||'').split(':');return{build:OF_BUILDS.some(q=>q[0]===b)?b:'',extra:x.split(',').filter((q,i,a)=>OF_EXTRAS.some(e=>e[0]===q)&&a.indexOf(q)===i)}},
  ofOwn=()=>(S.of=S.of||{own:{}}).own;
/* the look that everybody draws gets a fitting on top */
{const o=hlLook;hlLook=function(h){
  const l=o(h),f=ofFitOf(h.fit),b=ofBaseOf(h.base),w=f&&f.o;if(!w&&!b.build&&!b.extra.length&&!h.style)return l;
  const soft=h.soft!==undefined?!!h.soft:!!l.long,build=b.build||(soft?'slim':'lean'),q=l.fit={fem:build==='slim'?1:0,soft:soft?1:0,big:build==='broad'||build==='round'?1:0,build,cut:h.style||'messy'};
  if(b.extra.length)q.x=b.extra;
  if(w){q.o=w.id;q.w=f.way;if(!w.pack)l.nobag=1;const c=w.ways[f.way];l.shirt=c[0];l.pants=c[1];if(f.hat&&w.k){q.k=w.k;l.hat=null}}
  return l}}
/* half of the pieces only need a smaller or wider waist: x and z of the body by height, against the slim one it was cut on */
const OF_SHAPE={lean:[[.5,1.03,1],[.61,1.05,1],[.69,1.06,1],[.82,1.09,1.01],[.89,1.08,1.02],[.93,1.1,1.02],[.96,1,1]],broad:[[.5,1.16,1.08],[.61,1.26,1.12],[.69,1.33,1.15],[.82,1.27,1.13],[.89,1.22,1.12],[.93,1.24,1.1],[.96,1.04,1.02]],round:[[.5,1.24,1.26],[.58,1.42,1.5],[.67,1.52,1.62],[.76,1.42,1.42],[.84,1.24,1.18],[.89,1.18,1.1],[.93,1.2,1.08],[.96,1.04,1.02]]};
function ofShape(b,y){const T=OF_SHAPE[b];if(!T)return[1,1];if(y<=T[0][0])return[T[0][1],T[0][2]];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const a=T[i-1],c=T[i],u=(y-a[0])/(c[0]-a[0]);return[a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u]}return[1,1]}
/* called by pmOutfit (models.js) */
function ofFit(l,a){
  const q=l.fit,o=OF_BY[q.o],c=o?o.ways[q.w]:[l.shirt,l.bag||'#1f9a90','#ffcb47'],K=a.colors,A=hex(c[0]),B=hex(c[1]);
  Object.assign(K,{a:A,b:B,c:hex(c[2]),da:mulc(A,.72),la:mixc(A,WHITE,.26),db:mulc(B,.7),steel:hex('#c4ccd8'),glass:hex('#6fd0e6')});if(o)K.ink=hex('#1b1724');
  const cut=OF_CUT[q.cut]||OF_CUT.messy,hat=q.k?q.k!=='none':l.hat,H=[q.soft?'soft':'jaw'];
  if(q.k!=='swimcap'&&q.k!=='hood'&&q.k!=='helm')H.push(...cut.filter(n=>n!==1&&!(hat&&(cut[1]===1||n==='tuft'))));
  if(q.k==='none');else if(q.k)H.push('k_'+q.k);else if(l.hat)H.push(l.p&&l.p.hat==='beanie'?'knit':'cap');
  if(l.beard)H.push('beard');for(const x of q.x||[])H.push('x_'+x);
  a.fit=q;a.o=o;a.bag=!l.nobag;a.head=H;return a;
}
function ofPart(G,a,k,s,dx){
  const o=a.o,q=a.fit;let L;
  if(k==='head')L=a.head;else if(k==='hair')return q.cut!=='long';
  else if(!o){if(k!=='body'||q.build==='slim'||q.build==='lean')return false;L=['woman',...a.bag?['straps']:[]];}
  else L=k==='body'?['t_'+o.t,...o.pack?['straps']:[]]:k==='arm'?['a_'+o.a]:k==='hand'?['f_'+o.f]:k==='thigh'?['h_'+o.h]:k==='shin'?['s_'+o.s]:k==='foot'?['b_'+o.b]:null;
  if(!L)return false;const body=k==='body';
  for(const n of L){const own=OUTFIT_MESH[n],M=own||PEOPLE_MESH[n];if(!M)continue;const U=own?5000:10000,m=own&&s<0?-1:1;G.style('fur',{});const uv=G.map('fur',.5,.5);
    /* the bodies of people.js are cut in their own size, only ours are stretched; the straps and the plain jacket follow a little */
    const fit=body&&(own||n==='straps'||!o);
    for(const[slot,p,nn,ix]of M){const col=a.colors[slot]||WHITE;for(let t=0;t<ix.length;t+=3)for(const e of m<0?[0,2,1]:[0,1,2]){const j=ix[t+e]*3,y=p[j+1]/U,w=fit?ofShape(q.build,y):[1,1];
      G.v([p[j]/U*w[0]*m+dx,y,p[j+2]/U*w[1]],[nn[j]/127*m,nn[j+1]/127,nn[j+2]/127],uv,col)}}}
  return true;
}
/* ---------- saves ---------- */
{const o=cleanSave;cleanSave=function(raw){const d=o(raw),v=raw&&raw.of&&raw.of.own,own={};if(v&&typeof v==='object')for(const k of Object.keys(v).slice(0,200))if(gdHas(OF_BY,k)&&v[k])own[k]=1;d.of={own};return d}}
