/* Nothing that comes from outside is trusted: save codes, the browser's storage and the cloud copy all pass through here.
   Everything on screen is written as text, never as markup, so names cannot carry code; this file takes care of the data. */
const GD_BAD=new Set(['__proto__','constructor','prototype']),GD_MAX=4e6,gdHas=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),gdNum=(v,a,b,d=a)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d},gdInt=(v,a,b,d)=>Math.round(gdNum(v,a,b,d)),
  gdText=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').slice(0,n);
/* a plain copy: no inherited tricks, no functions, no endless nesting */
function gdCopy(v,depth=0,box={n:0}){
  if(++box.n>4e5||depth>14)throw Error('save too large');if(v===null||typeof v==='boolean')return v;if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='string'){if(v.length>1.5e6)throw Error('save too large');return v}
  if(Array.isArray(v))return v.map(q=>gdCopy(q,depth+1,box));if(typeof v==='object'){const o={};for(const k of Object.keys(v))if(!GD_BAD.has(k)&&k.length<200){const q=gdCopy(v[k],depth+1,box);if(q!==undefined)o[k]=q}return o}return undefined}
function gdMove(m){
  if(!m||typeof m!=='object'||typeof m.n!=='string'||!Array.isArray(m.t))return null;m.n=gdText(m.n,60)||'Move';m.t=m.t.filter(t=>gdHas(TYPES,t)||typeof OLD_TYPE!=='undefined'&&gdHas(OLD_TYPE,t)).slice(0,2);if(!m.t.length)return null;
  m.p=gdNum(m.p,0,400);m.c=gdInt(m.c,0,20,1);m.acc=gdNum(m.acc,1,100,100);if(m.x!==undefined)m.x=gdNum(m.x,0,1e6);if(m.tier!==undefined)m.tier=gdInt(m.tier,1,9);if(!Array.isArray(m.fx))m.fx=[];m.fx=m.fx.filter(f=>Array.isArray(f)&&typeof f[0]==='string'&&(gdHas(FX,f[0]))).slice(0,8).map(f=>[f[0],gdNum(f[1],-100,100)]);return m}
function gdMon(c){
  if(!c||typeof c!=='object'||!c.g||typeof c.g!=='object'||!Array.isArray(c.mv)||!c.b)return null;
  c.lv=gdInt(c.lv,1,60,5);c.xp=gdNum(c.xp,0,1e6);c.hp=gdNum(c.hp,0,1e5);if(c.nick!==undefined){c.nick=gdText(c.nick,40);if(!c.nick)delete c.nick}if(Array.isArray(c.nm))c.nm=c.nm.slice(0,4).map(s=>gdText(s,24));else c.nm=['Mystery','mon'];
  c.sp=gdInt(c.sp,-1,999,-1);for(const k of STATS){c.b[k]=gdNum(c.b[k],1,400,50);if(c.iv&&typeof c.iv==='object')c.iv[k]=gdNum(c.iv[k],0,60,0)}
  for(const k in PARTS)if(c.g[k]!==undefined){const g=Array.isArray(c.g[k])?c.g[k].slice(0,2):[];c.g[k]=[0,1].map(i=>PARTS[k].includes(g[i])?g[i]:PARTS[k].includes(g[1-i])?g[1-i]:PARTS[k][0])}
  if(c.fittings){
    const valid={};mfShape(valid,c.fittings);
    if(Object.keys(valid).length)c.fittings=valid;else delete c.fittings;
  }
  if(c.g.sz)c.g.sz=[0,1].map(i=>gdNum(c.g.sz[i],.4,3,1));for(const k of['hue','hue2'])if(c.g[k])c.g[k]=[0,1].map(i=>gdNum(c.g[k][i],0,360,0));for(const k of['bw','bh'])if(c.g[k])c.g[k]=[0,1].map(i=>gdNum(c.g[k][i],.4,2,1));
  if(Array.isArray(c.g.type)){const t=c.g.type.filter(q=>gdHas(TYPES,q)||typeof OLD_TYPE!=='undefined'&&gdHas(OLD_TYPE,q));c.g.type=t.length?[t[0],t[1]||t[0]]:['Normie','Normie']}
  if(Array.isArray(c.tr))c.tr=c.tr.filter(t=>gdHas(TRAITS,t)).slice(0,6);if(c.w!==undefined&&!gdHas(SWORDS,c.w))delete c.w;c.mv=c.mv.map(gdMove).filter(Boolean).slice(0,4);if(!c.mv.length)c.mv=[baseMove('Awkward Bump')];if(c.learn&&!Array.isArray(c.learn))c.learn=[];if(c.love!==undefined)c.love=gdNum(c.love,0,1e5);return c}
function cleanSave(raw){
  const d=gdCopy(raw);if(!d||typeof d!=='object'||Array.isArray(d)||!d.seed||!Array.isArray(d.party))throw Error('not a save');d.brawlSpeed=typeof d.brawlSpeed==='number'&&Number.isFinite(d.brawlSpeed)?Math.max(.5,Math.min(2,d.brawlSpeed)):1;d.seed=gdText(d.seed,60)||'demo';
  for(const k of['party','box'])d[k]=(Array.isArray(d[k])?d[k]:[]).map(gdMon).filter(Boolean);d.party=d.party.slice(0,4);d.box=d.box.slice(0,3000);if(!d.party.length&&!d.box.length&&raw.party.length)throw Error('no team');if(!d.party.length&&d.box.length)d.party.push(d.box.shift());
  d.eggs=(Array.isArray(d.eggs)?d.eggs:[]).filter(e=>e&&e.c&&gdMon(e.c)).slice(0,40);d.chips=(Array.isArray(d.chips)?d.chips:[]).map(gdMove).filter(Boolean).slice(0,3000);d.swords=(Array.isArray(d.swords)?d.swords:[]).filter(id=>gdHas(SWORDS,id)).slice(0,500);
  if(!d.bag||typeof d.bag!=='object')d.bag={};for(const k in d.bag)d.bag[k]=gdInt(d.bag[k],0,99999);d.coins=gdInt(d.coins,0,99999999);d.x=gdInt(d.x,0,1e5);d.y=gdInt(d.y,0,1e5);if(d.sg!==undefined){const g=d.sg&&typeof d.sg==='object'&&!Array.isArray(d.sg)?d.sg:{},o={};for(const k of['done','flag','rel','mk']){o[k]={};if(g[k]&&typeof g[k]==='object')for(const i of Object.keys(g[k]).slice(0,2000))o[k][i]=gdNum(g[k][i],-1e9,1e9,0)}if(g.T!==undefined)o.T=gdNum(g.T,0,1e9);d.sg=o}if(d.steps!==undefined)d.steps=gdNum(d.steps,0,1e9);if(d.bmode!==undefined&&!['classic','death','brawl'].includes(d.bmode))delete d.bmode;for(const k of['band','name'])if(d[k]!==undefined)d[k]=gdText(d[k],60);return d}
