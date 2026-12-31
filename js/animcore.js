/* Animation exchange v1. Compile once, accumulate into the caller's pose.
   All clocks belong to the caller. No geometry, timers or sample arrays here. */
const axCore=(()=>{
  const keys=Object.keys(zeroPose()),pairs={aR:'aL',oR:'oL',lA:'lB',kA:'kB',oA:'oB',eR:'eL'};
  for(const k of Object.keys(pairs))pairs[pairs[k]]=k;
  const upper=/^(h[xyz]|a[LR]|o[LR]|e[RLW]|jaw|wing|face)$/,negative=/^(x|ry|rz|hy|hz|hip|tail)$/;
  const defaults=Object.freeze({}),library=new Map(),original=new Map(),live=new WeakMap();
  const valid=x=>Number.isFinite(x)&&Math.abs(x)<1e6;
  const check=(v,k)=>{if(!v)throw Error('Animation: invalid '+k)};
  const clamp=x=>Math.min(1,Math.max(0,x));
  function row(k,a){
    check(keys.includes(k)&&Array.isArray(a)&&a.length>0&&a.length<=30000,k);
    let last=-1;
    for(const v of a){
      check(Array.isArray(v)&&valid(v[0])&&v[0]>=0&&v[0]<=1&&v[0]>last,k+' time');
      check(k==='face'?typeof v[1]==='string':valid(v[1]),k+' value');
      check(v[2]==null||['linear','smooth','in','out','step'].includes(v[2]),k+' easing');
      last=v[0];
    }
    return {k,flip:pairs[k]||k,sign:negative.test(k)?-1:1,upper:upper.test(k),a};
  }
  function compile(j,depth=0){
    check(j&&depth<5&&j.v===1&&typeof j.name==='string'&&j.name.trim()&&j.name.length<200&&
      !['__proto__','constructor','prototype'].includes(j.name),'name or version');
    check(valid(j.len)&&j.len>0&&j.tracks&&typeof j.tracks==='object'&&!Array.isArray(j.tracks),'duration or tracks');
    const rows=Object.entries(j.tracks).map(([k,a])=>row(k,a)),cues=j.cues||[],hit=j.hit||[];
    check(Array.isArray(hit)&&hit.every(t=>valid(t)&&t>=0&&t<=1),'contact');
    check(Array.isArray(cues)&&cues.every(q=>Array.isArray(q)&&valid(q[0])&&q[0]>=0&&q[0]<=1&&
      ['snd','fx','shake','freeze','face','cam'].includes(q[1])),'cue');
    if(j.root?.length){
      check(Array.isArray(j.root)&&j.root.every(a=>Array.isArray(a)&&a.length>=5&&a.every(valid)),'root');
      ['x','y','z','ry'].forEach((k,i)=>rows.push(row(k,j.root.map(a=>[a[0],a[i+1]]))));
    }
    const variants=new Map(),roles=new Map();
    for(const [k,v] of Object.entries(j.variants||{}))variants.set(k,compile({...j,variants:null,...v},depth+1));
    for(const [k,v] of Object.entries(j.roles||{}))if(v?.v===1)roles.set(k,compile(v,depth+1));
    return {json:j,rows,cues:[...cues].sort((a,b)=>a[0]-b[0]),hit:hit[0]??.5,variants,roles};
  }
  function read(a,t){
    let l=0,h=a.length-1;
    if(t<=a[0][0])return a[0][1];
    if(t>=a[h][0])return a[h][1];
    while(l+1<h){const i=(l+h)>>1;if(a[i][0]<=t)l=i;else h=i}
    const x=a[l],y=a[h];
    if(typeof x[1]==='string'||x[2]==='step')return x[1];
    let u=(t-x[0])/(y[0]-x[0]);
    if(x[2]==='smooth')u=u*u*(3-2*u);
    if(x[2]==='in')u*=u;
    if(x[2]==='out')u*=2-u;
    return x[1]+(y[1]-x[1])*u;
  }
  function sample(c,t,o,opt=defaults){
    c=c.variants.get(opt.body)||c.variants.get('any')||c;
    const w=clamp(opt.weight??1),p=opt.contact;
    t=clamp(t);
    if(p>0&&p<1)t=t<p?t*c.hit/p:c.hit+(1-c.hit)*(t-p)/(1-p);
    for(let i=0;i<c.rows.length;i++){
      const r=c.rows[i];
      if(opt.mask==='upper'&&!r.upper||opt.mask==='lower'&&r.upper)continue;
      const k=opt.mirror?r.flip:r.k,v=read(r.a,t);
      if(k==='face'){if(w>=.5&&v)o.face=v;continue}
      const d=(opt.mirror?r.sign:1)*v;
      o[k]+=w*(opt.replace?d-o[k]:d);
    }
    return o;
  }
  function scene(list){
    const parts=list.map(x=>({...x,c:x.clip.rows?x.clip:compile(x.clip),start:x.start||0,last:-1}));
    return function(ms,poses,emit){
      for(let i=0;i<parts.length;i++){
        const a=parts[i],c=a.c,o=poses[a.role],d=a.len||c.json.len;
        let t=(ms-a.start)/d;
        if(!o||t<0){a.last=-1;continue}
        if(c.json.loop)t-=Math.floor(t);
        const last=t<a.last?-1:a.last;
        if(emit)for(let j=0;j<c.cues.length;j++){
          const q=c.cues[j];if(q[0]>last&&q[0]<=t)emit(a.role,q);
        }
        a.last=t;
        if(t>1)continue;
        a.weight=(a.gain??1)*Math.min(a.fadeIn?clamp(t*d/a.fadeIn):1,a.fadeOut?clamp((1-t)*d/a.fadeOut):1);
        sample(c,t,o,a);
      }
      return poses;
    };
  }
  function bake(name,rig,n=240){
    const f=original.get(name)||CLIPS[name];
    check(typeof f==='function','source clip');
    const tracks={},o=zeroPose();
    for(let i=0;i<=n;i++){
      const t=i/n;
      for(const k of keys)o[k]=k==='face'?'':0;
      f(t,o,rig);
      for(const k of keys){
        const a=tracks[k]??=[],v=o[k];
        if(a.length>=2&&a.at(-1)[1]===v&&a.at(-2)[1]===v)a.pop();
        a.push([t,v]);
      }
    }
    for(const k of keys)if(!tracks[k].some(v=>v[1]))delete tracks[k];
    const h=HITP[name];
    return {v:1,name,len:700,loop:false,bodies:['any'],tags:[h?'strike':'react'],hit:h?[h]:[],tracks,root:[],cues:[],roles:{}};
  }
  function install(j){
    const c=compile(j),n=j.name;
    if(!original.has(n))original.set(n,CLIPS[n]);
    library.set(n,c);
    if(j.hit?.length)HITP[n]=c.hit;
    CLIPS[n]=function(t,o,r){
      const body=r?.axBody;
      if(body&&j.bodies?.length&&!j.bodies.includes('any')&&!j.bodies.includes(body)&&original.get(n))return original.get(n)(t,o,r);
      run(c,t,o,r,r?.axOptions);
    };
    return c;
  }
  function run(c,t,o,r,opt){
    sample(c,t,o,opt);
    if(!r||!c.cues.length)return;
    let state=live.get(r);
    if(!state||state.clip!==r.clip){state={clip:r.clip,t:-1};live.set(r,state)}
    for(let i=0;i<c.cues.length;i++){
      const q=c.cues[i];if(q[0]>t)break;
      if(q[1]==='face')o.face=q[2];
      else if(q[0]>state.t&&typeof axCore.emit==='function')axCore.emit(r,q);
    }
    state.t=t;
  }
  return {keys,library,original,compile,sample,scene,bake,install,run,emit:null};
})();
const axCompile=axCore.compile,axSample=axCore.sample,axBake=axCore.bake,axScene=axCore.scene,axInstall=axCore.install;

