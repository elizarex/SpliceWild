/* Finding a fighter in a video, without a server and without a trained model: stick figures, sprites, monsters, people.
   It learns the colours of the one you want, follows them through cuts and camera moves, and reads a skeleton off the outline.
   Plain arrays in and out, so tests can run it without a browser (tests/animfind.cjs). */
const axFind=(()=>{
  const bin=(d,i)=>(d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4,lum=(d,i)=>d[i]*.3+d[i+1]*.59+d[i+2]*.11,far=(d,i,r,g,b)=>Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b);
  /* black bars round the picture are not background */
  function frameOf(F,w,h){
    const dark=(x,y)=>{for(let k=0;k<F.length;k+=Math.max(1,F.length>>3)){const i=(y*w+x)*4;if(lum(F[k],i)>14)return false}return true};
    const col=x=>{let n=0;for(let y=0;y<h;y+=3)n+=dark(x,y);return n>h/3*.97},row=y=>{let n=0;for(let x=0;x<w;x+=3)n+=dark(x,y);return n>w/3*.97};
    let a=0,b=w-1,c=0,d=h-1;while(a<w*.35&&col(a))a++;while(b>w*.65&&col(b))b--;while(c<h*.35&&row(c))c++;while(d>h*.65&&row(d))d--;return a<w*.35&&c<h*.35?[a+(a?1:0),c+(c?1:0),b-(b<w-1?1:0),d-(d<h-1?1:0)]:[0,0,w-1,h-1]}
  /* how far the camera went between two frames, and how much is left over once that is taken away */
  function shift(a,b,w,h,box){
    let best=1e9,bx=0,by=0,zero=0;const[l,t,r,q]=box;
    const err=(dx,dy)=>{let e=0,n=0;for(let y=t+10;y<q-10;y+=5)for(let x=l+10;x<r-10;x+=5){const i=(y*w+x)*4,j=((y+dy)*w+x+dx)*4;e+=Math.min(40,Math.abs(a[i+1]-b[j+1]));n++}return e/Math.max(1,n)};
    zero=best=err(0,0);for(const s of[4,2,1]){const x0=bx,y0=by;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const dx=x0+x*s,dy=y0+y*s;if(Math.abs(dx)>10||Math.abs(dy)>10)continue;const e=err(dx,dy)+(dx||dy?.15:0);if(e<best){best=e;bx=dx;by=dy}}}
    return[bx,by,best,zero]}
  function blobs(m,w,h){
    const id=new Int32Array(w*h),out=[],st=[];
    for(let s=0;s<m.length;s++)if(m[s]&&!id[s]){const b={n:0,x:0,y:0,l:w,r:0,t:h,b:0,id:out.length+1};id[s]=b.id;st.push(s);
      while(st.length){const i=st.pop(),x=i%w,y=(i-x)/w;b.n++;b.x+=x;b.y+=y;if(x<b.l)b.l=x;if(x>b.r)b.r=x;if(y<b.t)b.t=y;if(y>b.b)b.b=y;
        for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(m[j]&&!id[j]){id[j]=b.id;st.push(j)}}}
      b.x/=b.n;b.y/=b.n;out.push(b)}
    return{id,list:out}}
  function grow(m,w,h,on){const o=new Uint8Array(m.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=m[i];if(on?!v:v)for(const j of[x?i-1:i,x<w-1?i+1:i,y?i-w:i,y<h-1?i+w:i])if(on?m[j]:!m[j]){v=on?1:0;break}o[i]=v}return o}
  const close=(m,w,h)=>grow(grow(m,w,h,1),w,h,0),open=(m,w,h)=>grow(grow(m,w,h,0),w,h,1);
  /* a head that was drawn apart from its body still belongs to it: lay a bridge to the nearest place */
  function join(m,w,h,far){const z=blobs(m,w,h);if(z.list.length<2)return m;z.list.sort((a,b)=>b.n-a.n);const rim=b=>{const o=[];for(let y=b.t;y<=b.b;y++)for(let x=b.l;x<=b.r;x++){const i=y*w+x;if(z.id[i]===b.id&&(!x||!y||x>=w-1||y>=h-1||!m[i-1]||!m[i+1]||!m[i-w]||!m[i+w]))o.push([x,y])}return o},A=rim(z.list[0]);
    for(const e of z.list.slice(1,7)){let bd=far*far,p=null;for(const u of rim(e))for(const v of A){const d=(u[0]-v[0])**2+(u[1]-v[1])**2;if(d<bd){bd=d;p=[u,v]}}if(!p)continue;const[u,v]=p,n=Math.max(1,Math.ceil(Math.sqrt(bd)));for(let i=0;i<=n;i++){const X=Math.round(u[0]+(v[0]-u[0])*i/n),Y=Math.round(u[1]+(v[1]-u[1])*i/n);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(X+a>=0&&Y+b>=0&&X+a<w&&Y+b<h)m[(Y+b)*w+X+a]=1}}return m}
  function learn(H,d,m,w,box,k=1,inv=false){for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++){const p=y*w+x;if(!!m[p]===!inv){const c=bin(d,p*4);H[c]+=k;if(c&15)H[c-1]+=k*.35;if((c&15)<15)H[c+1]+=k*.35;if(c>>4&15)H[c-16]+=k*.35;if((c>>4&15)<15)H[c+16]+=k*.35;if(c>>8)H[c-256]+=k*.35;if(c>>8<15)H[c+256]+=k*.35}}}
  const unit=H=>{let s=0;for(const v of H)s+=v;const o=new Float32Array(4096);if(s)for(let i=0;i<4096;i++)o[i]=H[i]/s;return o};
  /* what stands out from the background of a shot */
  function stage(F,a,b,at,w,h,box){
    const[l,t,r,q]=box,px=[];for(let k=a;k<b;k+=Math.max(1,(b-a)>>2)){for(let x=l;x<=r;x+=4)for(const y of[t+1,t+4,q-1])px.push(k,(y*w+x)*4);for(let y=t;y<=q;y+=4)for(const x of[l+1,l+4,r-1])px.push(k,(y*w+x)*4)}
    const vote=new Map();for(let i=0;i<px.length;i+=2){const c=bin(F[px[i]],px[i+1]);vote.set(c,(vote.get(c)||0)+1)}const top=[...vote].sort((x,y)=>y[1]-x[1])[0][0];
    let R=0,G=0,B=0,n=0;for(let i=0;i<px.length;i+=2){const d=F[px[i]],j=px[i+1];if(bin(d,j)===top){R+=d[j];G+=d[j+1];B+=d[j+2];n++}}R/=n;G/=n;B/=n;
    let same=0;for(let i=0;i<px.length;i+=2)if(far(F[px[i]],px[i+1],R,G,B)<48)same++;const L=R*.3+G*.59+B*.11;
    if(same/(px.length/2)>.6)return{flat:1,mask(k){const d=F[k],m=new Uint8Array(w*h);for(let y=t;y<=q;y++)for(let x=l;x<=r;x++){const p=y*w+x,i=p*4;if(far(d,i,R,G,B)<54)continue;const z=lum(d,i)/(L||1);/* a shadow is the ground, only darker */if(z>.45&&z<1&&far(d,i,R*z,G*z,B*z)<26)continue;m[p]=1}return m}};
    /* the middle value of each spot over the shot, once the camera has been taken out */
    const pick=[];for(let i=0;i<11;i++)pick.push(a+Math.floor((b-1-a)*i/10));const ks=[...new Set(pick)],bg=new Uint8Array(w*h*4),known=new Uint8Array(w*h),c=[[],[],[]],ox=at[a][0],oy=at[a][1];
    for(let y=t;y<=q;y++)for(let x=l;x<=r;x++){c[0].length=c[1].length=c[2].length=0;for(const k of ks){const X=x+at[k][0]-ox,Y=y+at[k][1]-oy;if(X<l||Y<t||X>r||Y>q)continue;const i=(Y*w+X)*4,d=F[k];c[0].push(d[i]);c[1].push(d[i+1]);c[2].push(d[i+2])}const p=y*w+x;if(c[0].length>=3){known[p]=1;for(let j=0;j<3;j++){c[j].sort((u,v)=>u-v);bg[p*4+j]=c[j][c[j].length>>1]}}}
    return{flat:0,mask(k){const d=F[k],m=new Uint8Array(w*h);for(let y=t;y<=q;y++)for(let x=l;x<=r;x++){const X=x-at[k][0]+ox,Y=y-at[k][1]+oy;if(X<l||Y<t||X>r||Y>q)continue;const j=Y*w+X;if(!known[j])continue;if(far(d,(y*w+x)*4,bg[j*4],bg[j*4+1],bg[j*4+2])>66)m[y*w+x]=1}return m}}}

  /* ---------- outline to skeleton ---------- */
  const D8=[[1,0,5],[-1,0,5],[0,1,5],[0,-1,5],[1,1,7],[1,-1,7],[-1,1,7],[-1,-1,7]];
  function flood(m,w,h,src,B){
    const dist=B.dist.fill(1e9),from=B.from.fill(-1),q=[];for(const s of src){dist[s]=0;q.push(s)}
    let lo=0;const lane=[q];for(let c=0;c<lane.length;c++){const L=lane[c];if(!L)continue;for(let z=0;z<L.length;z++){const i=L[z];if(dist[i]!==c)continue;lo=i;const x=i%w,y=(i-x)/w;for(const[u,v,k]of D8){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!m[j]||dist[j]<=c+k)continue;dist[j]=c+k;from[j]=i;(lane[c+k]??=[]).push(j)}}lane[c]=null}
    return lo}
  function bones(m,w,h,b,prev,B){
    const n=w*h,edge=B.edge.fill(1e9),q=[];for(let y=b.t;y<=b.b;y++)for(let x=b.l;x<=b.r;x++){const i=y*w+x;if(!m[i])continue;if(x<=0||y<=0||x>=w-1||y>=h-1||!m[i-1]||!m[i+1]||!m[i-w]||!m[i+w]){edge[i]=1;q.push(i)}}
    for(let z=0;z<q.length;z++){const i=q[z];for(const j of[i-1,i+1,i-w,i+w])if(j>=0&&j<n&&m[j]&&edge[j]>edge[i]+1){edge[j]=edge[i]+1;q.push(j)}}
    const hh=b.b-b.t+1,ww=b.r-b.l+1,sc=Math.max(hh,ww*.8);let root=-1,rb=1e9;for(let y=b.t;y<=b.b;y++)for(let x=b.l;x<=b.r;x++){const i=y*w+x;if(m[i]){const d=Math.hypot(x-b.x,y-b.y)-edge[i]*.8;if(d<rb){rb=d;root=i}}}
    if(root<0||hh<10)return null;
    let S=[root];flood(m,w,h,S,B);const up=B.up;up.set(B.from);const tips=[],line=i=>{const o=[];for(;i>=0;i=up[i])o.push(i);return o};
    for(let k=0;k<7;k++){const e=k?flood(m,w,h,S,B):flood(m,w,h,S,B),d=B.dist[e]/5;if(d<sc*.13||d<4)break;const br=[];for(let i=e;i>=0;i=B.from[i])br.push(i);let th=0,ti=e;for(let j=0;j<br.length*.55;j++)if(edge[br[j]]>th){th=edge[br[j]];ti=br[j]}tips.push({i:e,x:e%w,y:Math.floor(e/w),len:d,th,tx:ti%w,ty:Math.floor(ti/w)});S=S.concat(br)}
    const tm=Math.max(1,...tips.map(t=>t.th)),K=tips.length,no=[1.1,.62,.62,.75,.75],gone=(j,x,y)=>prev&&prev[j]?Math.min(.9,Math.hypot(x-prev[j][0],y-prev[j][1])/sc*1.5):.25;
    const cost=tips.map(t=>{const u=(t.y-b.t)/hh,low=1-u,side=Math.min(1,Math.abs(t.x-b.x)/(sc*.35));
      return[u*2.1-.55*t.th/tm+gone(2,t.tx,t.ty)-.2,.34+(u>.86?.55:0)+(u<.1&&t.th/tm>.8?.25:0)-.15*side+gone(4,t.x,t.y)*.8,.34+(u>.86?.55:0)+(u<.1&&t.th/tm>.8?.25:0)-.15*side+gone(6,t.x,t.y)*.8,low*2.2+gone(8,t.x,t.y)*.7-.2,low*2.2+gone(10,t.x,t.y)*.7-.2]});
    let best=1e9,pick=[-1,-1,-1,-1,-1];const cur=[-1,-1,-1,-1,-1];(function go(j,used,c){if(c>=best)return;if(j===5){best=c;pick=cur.slice();return}for(let t=0;t<K;t++)if(!(used>>t&1)){cur[j]=t;go(j+1,used|1<<t,c+cost[t][j]+.35)}cur[j]=-1;go(j+1,used,c+no[j]+.35)})(0,0,0);
    const P=Array(11).fill(null),at=i=>[i%w,Math.floor(i/w)],T=pick.map(i=>i<0?null:tips[i]),meet=(a,c)=>{const s=new Set(c);return a.find(i=>s.has(i))??root};
    let lines=T.map(t=>t&&line(t.i)),hip=root;
    if(lines[3]&&lines[4])hip=meet(lines[3],lines[4]);
    /* no higher than the middle: two feet that part at the neck are not a body */
    let H=at(hip);const head=T[0]?[T[0].tx,T[0].ty]:null,mid=b.y+(hh*.04);if(!(lines[3]&&lines[4])||head&&Math.hypot(H[0]-head[0],H[1]-head[1])<sc*.24)H=[b.x,Math.min(b.b,mid)];
    P[1]=H;P[2]=head;
    if(head){const L=lines[0];let k=0,bd=1e9;for(let z=0;z<L.length;z++){const q=at(L[z]),d=Math.hypot(q[0]-H[0],q[1]-H[1]);if(d<bd){bd=d;k=z}}const s=L.findIndex(i=>i%w===T[0].tx&&Math.floor(i/w)===T[0].ty),z=Math.round((s<0?0:s)+(k-(s<0?0:s))*.36),q=at(L[Math.max(0,Math.min(L.length-1,z))]);P[0]=[q[0]*.6+(head[0]*.62+H[0]*.38)*.4,q[1]*.6+(head[1]*.62+H[1]*.38)*.4]}
    else P[0]=[H[0],Math.max(b.t,H[1]-hh*.3)];
    P.run=[];const limb=(t,L,a,j,k)=>{if(!t)return;P[k]=[t.x,t.y];let e=0,bd=1e9;for(let z=0;z<L.length;z++){const q=at(L[z]),d=Math.hypot(q[0]-a[0],q[1]-a[1])+z*.02;if(d<bd){bd=d;e=z}}const q=at(L[Math.round(e*.5)]);P[j]=[q[0],q[1]];let run=0;for(let z=1;z<=e;z++){const u=at(L[z]),v=at(L[z-1]);run+=Math.hypot(u[0]-v[0],u[1]-v[1])}P.run[k]=run};
    limb(T[1],lines[1],P[0],3,4);limb(T[2],lines[2],P[0],5,6);limb(T[3],lines[3],P[1],7,8);limb(T[4],lines[4],P[1],9,10);
    P.sure=Math.max(0,Math.min(1,1.1-(best-1.2)/3));P.sc=sc;return P}

  /* you drew a box: what is common inside and rare outside is the fighter */
  function cutOut(d,w,h,box,B,M){
    const m=new Uint8Array(w*h),cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2,rx=Math.max(3,(B[2]-B[0])/2),ry=Math.max(3,(B[3]-B[1])/2),inb=(x,y)=>x>=B[0]&&x<=B[2]&&y>=B[1]&&y<=B[3];let best=null;
    for(let y=Math.max(0,B[1]);y<=Math.min(h-1,B[3]);y++)for(let x=Math.max(0,B[0]);x<=Math.min(w-1,B[2]);x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<.5)m[y*w+x]=1;
    for(let k=0;k<4;k++){const f=new Float32Array(4096),g=new Float32Array(4096),near=[Math.max(box[0],Math.floor(B[0]-rx*1.6)),Math.max(box[1],Math.floor(B[1]-ry*1.6)),Math.min(box[2],Math.ceil(B[2]+rx*1.6)),Math.min(box[3],Math.ceil(B[3]+ry*1.6))],out=new Uint8Array(w*h);
      for(let y=near[1];y<=near[3];y++)for(let x=near[0];x<=near[2];x++)if(!inb(x,y)||k&&!m[y*w+x])out[y*w+x]=1;learn(f,d,m,w,[Math.max(0,B[0]),Math.max(0,B[1]),Math.min(w-1,B[2]),Math.min(h-1,B[3])]);learn(g,d,out,w,near);const n=new Uint8Array(w*h);
      for(let y=Math.max(0,B[1]);y<=Math.min(h-1,B[3]);y++)for(let x=Math.max(0,B[0]);x<=Math.min(w-1,B[2]);x++){const p=y*w+x,c=bin(d,p*4);if(f[c]>g[c]*(M&&M[p]?.3:.8))n[p]=1}
      const z=blobs(open(close(n,w,h),w,h),w,h);z.list.sort((a,b)=>b.n-a.n);if(!z.list.length)break;m.fill(0);for(const e of z.list)if(e.n>z.list[0].n*.12)for(let i=0;i<m.length;i++)if(z.id[i]===e.id)m[i]=1;best=z.list[0]}
    const z=blobs(close(m,w,h),w,h);z.list.sort((a,b)=>b.n-a.n);return z.list.length?z:null}

  /* ---------- a whole take ---------- */
  function* take(F,w,h,o={}){
    const N=F.length,box=o.box||frameOf(F,w,h),[l,t,r,q]=box,at=[[0,0]],move=[0],cuts=[0],near=(a,b)=>{let s=0;const A=new Float32Array(512),C=new Float32Array(512);let n=0;for(let y=t;y<=q;y+=3)for(let x=l;x<=r;x+=3){const i=(y*w+x)*4;A[(a[i]>>5)<<6|(a[i+1]>>5)<<3|a[i+2]>>5]++;C[(b[i]>>5)<<6|(b[i+1]>>5)<<3|b[i+2]>>5]++;n++}for(let i=0;i<512;i++)s+=Math.min(A[i],C[i]);return s/n};
    let run=4;for(let k=1;k<N;k++){const[dx,dy,e,z]=shift(F[k-1],F[k],w,h,box),s=near(F[k-1],F[k]);let cut=k-cuts.at(-1)>2&&e>7&&(s<.45||e>run*3.2&&s<.72);if(cut)cuts.push(k);else run=run*.85+e*.15;at.push(cut?[0,0]:[at[k-1][0]+dx,at[k-1][1]+dy]);move.push(cut?0:e);if(k%8===0)yield k/N*.35}
    cuts.push(N);
    const all=Array(N).fill(null),B={dist:new Int32Array(w*h),from:new Int32Array(w*h),up:new Int32Array(w*h),edge:new Int32Array(w*h)};let HF=null,HO=null,other=Array(N).fill(null),done=0;const area=(r-l+1)*(q-t+1);
    const want=o.target?{k:Math.max(0,Math.min(N-1,o.target.k)),x:o.target.x*w,y:o.target.y*h,b:o.target.box&&[o.target.box[0]*w,o.target.box[1]*h,o.target.box[2]*w,o.target.box[3]*h].map(Math.round)}:null,shots=[];for(let c=0;c+1<cuts.length;c++)shots.push([cuts[c],cuts[c+1]]);
    shots.sort((a,b)=>want?(b[0]<=want.k&&want.k<b[1])-(a[0]<=want.k&&want.k<a[1]):(b[1]-b[0])-(a[1]-a[0]));
    for(const[a,b]of shots){
      const st=stage(F,a,b,at,w,h,box),mine=want&&a<=want.k&&want.k<b,tidy=m=>open(close(m,w,h),w,h),big=m=>{const z=blobs(m,w,h);z.list=z.list.filter(q=>q.n>area*.0022&&q.b-q.t>7).sort((x,y)=>y.n-x.n);return z};
      const HB=new Float32Array(4096),like=(d,b_,id)=>{let s=0,n=0;for(let y=b_.t;y<=b_.b;y+=2)for(let x=b_.l;x<=b_.r;x+=2){const p=y*w+x;if(id[p]===b_.id){const c=bin(d,p*4);s+=HF.u[c]/(HF.u[c]+HO.u[c]+HF.b[c]*.6+1e-6);n++}}return n?s/n:0};
      let k0=-1,z0=null,b0=null,bs=-1;const tryAt=mine?[want.k]:Array.from({length:Math.min(9,b-a)},(_,i)=>a+Math.floor((b-1-a)*i/Math.max(1,Math.min(8,b-a-1))));
      for(const k of tryAt){const z=mine&&want.b?cutOut(F[k],w,h,box,want.b,st.flat?st.mask(k):null):big(tidy(st.mask(k)));if(!z||!z.list.length)continue;let g=z.list[0],s;
        if(mine&&want.b){s=1}else if(mine){g=z.list.slice().sort((p,q_)=>{const D=e=>{const X=Math.max(e.l-want.x,0,want.x-e.r),Y=Math.max(e.t-want.y,0,want.y-e.b);return Math.hypot(X,Y)*3+Math.hypot(e.x-want.x,e.y-want.y)*.2};return D(p)-D(q_)})[0];s=1}
        else if(HF){let v=0;for(const e of z.list.slice(0,5)){const u=like(F[k],e,z.id);if(u>v){v=u;g=e}}s=v>.42?v:-1}
        else{const c=z.list[1];/* two apart, neither cut off by the edge */s=(c?Math.min(c.n,g.n)*2:g.n*.5)*(g.n>area*.45?.05:1)*(g.l<=l+1||g.r>=r-1||g.b>=q-1?.5:1)}
        if(s>bs){bs=s;k0=k;z0=z;b0=g}}
      if(k0<0||HF&&bs<0){done+=b-a;yield .35+.6*done/N;continue}
      const m0=new Uint8Array(w*h),mo=new Uint8Array(w*h),mb=st.mask(k0);for(let i=0;i<m0.length;i++){if(z0.id[i]===b0.id)m0[i]=1;else if(z0.list.some(e=>e.id===z0.id[i]&&e.n>b0.n*.2))mo[i]=1}
      if(!HF){HF={h:new Float32Array(4096)};HO={h:new Float32Array(4096)}}
      learn(HF.h,F[k0],m0,w,box);learn(HO.h,F[k0],mo,w,box);const ground=new Uint8Array(w*h),boxed=mine&&want.b;for(let i=0;i<mb.length;i++)ground[i]=!boxed&&mb[i]||m0[i]||mo[i]?1:0;learn(HB,F[k0],ground,w,box,1,true);
      HF.u=unit(HF.h);HO.u=unit(HO.h);HF.b=unit(HB);{let a_=0,b_=0;for(let i=0;i<4096;i++){a_+=HF.h[i];b_+=HB[i]}HF.g=st.flat?1:Math.min(12,b_/Math.max(1,a_)*.45)}
      const follow=function*(k,step){
        let p={...b0},lost=0,size=b0.n,vx=0,vy=0,last=k===k0?null:all[k0];
        for(;k>=a&&k<b;k+=step){
          const d=F[k],M=st.mask(k),m=new Uint8Array(w*h);let busy=0;for(let i=0;i<M.length;i+=3)busy+=M[i];busy=!st.flat&&busy*3>area*.3;const pad=Math.max(12,Math.max(p.r-p.l,p.b-p.t)*(.3+lost*.12)),L=Math.max(l,Math.floor(p.l+vx-pad)),R=Math.min(r,Math.ceil(p.r+vx+pad)),U=Math.max(t,Math.floor(p.t+vy-pad)),V=Math.min(q,Math.ceil(p.b+vy+pad));
          let z,g,gs,tight=1;for(let again=0;again<3;again++){m.fill(0);for(let y=U;y<=V;y++)for(let x=L;x<=R;x++){const i=y*w+x;if(!M[i]&&st.flat)continue;const c=bin(d,i*4),f=HF.u[c],g_=HO.u[c],e=HF.b[c]*(st.flat?.12:busy?HF.g:M[i]?HF.g*.3:HF.g*1.6)*tight,X=Math.max(p.l+vx-x,0,x-p.r-vx),Y=Math.max(p.t+vy-y,0,y-p.b-vy),away=1+(X+Y)/pad*(st.flat?.3:3);if(f>1e-5&&f>g_*1.15*(st.flat?1:away)&&f>e*away)m[i]=1;}
          z=big(close(open(m,w,h),w,h));g=null;gs=1e9;for(const e of z.list){const s=Math.hypot(e.x-p.x-vx,e.y-p.y-vy)/Math.max(12,p.b-p.t)+Math.abs(Math.log(e.n/size))*.35-(e.n/size)*.1;if(s<gs){gs=s;g=e}}
          /* much bigger all at once is a leak into the ground: look again, stricter */if(!g||st.flat||g.n<size*1.5||g.n<60)break;tight*=2.5}
          if(!g||g.n<size*.16||!st.flat&&g.n>Math.max(size*2,80)||g.n>size*3.5&&g.n>area*.1||gs>2.4){lost++;all[k]=null;if(lost>8)size*=.96;yield;continue}
          /* an arm of another shade is still an arm: take the pieces that lie against the body */
          const out=new Uint8Array(w*h),u={...g},reach=Math.max(5,(g.b-g.t)*.1);for(const e of z.list)if(e===g||e.n<g.n*.6&&e.l<g.r+reach&&e.r>g.l-reach&&e.t<g.b+reach&&e.b>g.t-reach){for(let y=e.t;y<=e.b;y++)for(let x=e.l;x<=e.r;x++)if(z.id[y*w+x]===e.id)out[y*w+x]=1;if(e!==g){u.l=Math.min(u.l,e.l);u.r=Math.max(u.r,e.r);u.t=Math.min(u.t,e.t);u.b=Math.max(u.b,e.b)}}
          const one=join(close(close(out,w,h),w,h),w,h,reach+3),P=bones(one,w,h,u,last,B);if(P){P.box=[u.l,u.t,u.r,u.b];P.n=g.n;P.cut=u.b>=q-1||u.t<=t+1;last=lost>6?P:P.map((c,i)=>c||last&&last[i])}all[k]=P;
          vx=lost?0:Math.max(-14,Math.min(14,(g.x-p.x)*.6));vy=lost?0:Math.max(-14,Math.min(14,(g.y-p.y)*.6));p=u;p.x=g.x;p.y=g.y;size=size*.8+g.n*.2;lost=0;
          let ox=0,on=0;for(let y=t;y<=q;y+=2)for(let x=l;x<=r;x+=2){const i=y*w+x;if(M[i]&&!one[i]){const c=bin(d,i*4);if(HO.u[c]>HF.u[c]){ox+=x;on++}}}other[k]=on>20?ox/on:null;
          done++;yield}
      };
      let c=0;for(const _ of follow(k0,1))if(++c%6===0)yield .35+.6*Math.min(1,done/N);for(const _ of follow(k0-1,-1))if(++c%6===0)yield .35+.6*Math.min(1,done/N)}
    /* ---------- in time: no jumps, short gaps filled, a light smoothing ---------- */
    const pts=all.map(P=>P&&P.slice()),shot=k=>{let i=0;while(cuts[i+1]<=k)i++;return i};
    for(let j=0;j<11;j++){for(let k=1;k<N-1;k++){const a=pts[k-1]?.[j],b=pts[k]?.[j],c=pts[k+1]?.[j];if(a&&b&&c&&shot(k-1)===shot(k+1)){const s=all[k].sc,D=(p,q_)=>Math.hypot(p[0]-q_[0],p[1]-q_[1]);if(D(a,b)>s*.28&&D(b,c)>s*.28&&D(a,c)<s*.24)pts[k][j]=null}}
      for(let k=0;k<N;k++)if(pts[k]&&!pts[k][j]){let a=k-1,b=k+1;while(a>=0&&k-a<8&&!pts[a]?.[j])a--;while(b<N&&b-k<8&&!pts[b]?.[j])b++;const A=pts[a]?.[j],C=pts[b]?.[j];if(A&&C&&b-a<9&&shot(a)===shot(b)){const u=(k-a)/(b-a);pts[k][j]=[A[0]+(C[0]-A[0])*u,A[1]+(C[1]-A[1])*u]}}}
    let turn=0;for(let k=0;k<N;k++)if(all[k]&&other[k]!=null)turn+=Math.sign(other[k]-all[k][1][0]);const front=turn<0?-1:1;
    /* elbows and knees: the way through a bent arm cuts the corner, so the bend is worked out from how long the arm is when it is straight */
    const nth=(a,q)=>a.length?a.sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]:0;for(const[S,limbs,least,bend]of[[0,[[3,4],[5,6]],.3,1],[1,[[7,8],[9,10]],.36,-1]]){const ch=[],run=[];for(let k=0;k<N;k++)if(all[k]&&pts[k]?.[S])for(const[,h_]of limbs)if(pts[k][h_]){ch.push(Math.hypot(pts[k][h_][0]-pts[k][S][0],pts[k][h_][1]-pts[k][S][1])/all[k].sc);if(all[k].run?.[h_])run.push(all[k].run[h_]/all[k].sc)}
      const long=Math.max(least,nth(ch,.93),nth(run,.75)*.94);for(const[e,h_]of limbs){const side=[];for(let k=0;k<N;k++){const P=pts[k],a=P?.[S],b=P?.[h_],m=P?.[e];if(!a||!b){side.push(0);continue}const dx=b[0]-a[0],dy=b[1]-a[1],c=Math.hypot(dx,dy)||1;side.push(m?((m[0]-a[0])*dy-(m[1]-a[1])*dx)/c/all[k].sc:0)}
        for(let k=0;k<N;k++){const P=pts[k],a=P?.[S],b=P?.[h_];if(!a||!b||!all[k])continue;let v=0;for(let d=-3;d<=3;d++)v+=(side[k+d]||0);/* forward for an elbow, back for a knee, unless the picture clearly shows the other way */const s=Math.abs(v)>.12?Math.sign(v):-front*bend,L=long*all[k].sc,dx=b[0]-a[0],dy=b[1]-a[1],c=Math.min(L*.999,Math.hypot(dx,dy)||1),r=Math.sqrt(Math.max(0,L*L-c*c))/2,q=Math.hypot(dx,dy)||1;P[e]=axBend(a,b,P[e],[(a[0]+b[0])/2+dy/q*r*s,(a[1]+b[1])/2-dx/q*r*s],L)}}}
    const soft=pts.map((P,k)=>P&&P.map((c,j)=>{if(!c)return null;/* a hand that is on its way is left alone: smoothing would shorten the blow */const a=k&&shot(k-1)===shot(k)&&pts[k-1]?.[j]||c,b=k<N-1&&shot(k+1)===shot(k)&&pts[k+1]?.[j]||c;const q=Math.max(0,Math.min(1,Math.hypot(b[0]-a[0],b[1]-a[1])/2/(all[k].sc*.09)-.35)),g=2+q*6;return[(a[0]+c[0]*g+b[0])/(g+2)/w,(a[1]+c[1]*g+b[1])/(g+2)/h]}));
    /* ---------- the blows: much movement, then all at once much less ---------- */
    const mv=move.slice().sort((a,b)=>a-b),mm=mv[N>>1]||.5,hi=mv[Math.floor(N*.9)]||1,score=move.map((e,k)=>{if(cuts.includes(k)||cuts.includes(k-1))return 0;const f=(move[k+1]??e)+(move[k+2]??e),p=Math.max(e,move[k-1]||0);return Math.max(0,p-mm)*Math.max(0,1.15-f/2/(p+.2))}),gap=o.gap||5,hits=[];
    score.map((s,k)=>[s,k]).filter(q_=>q_[0]>Math.max(.7,(hi-mm)*.4)).sort((a,b)=>b[0]-a[0]).forEach(([,k])=>{if(hits.length<24&&hits.every(x=>Math.abs(x-k)>=gap))hits.push(k)});
    const seen=all.filter(Boolean).length;
    return{points:soft,sure:all.map(P=>P?P.sure*(P.cut?.6:1):0),boxes:all.map(P=>P&&P.box),hits:hits.sort((a,b)=>a-b),cuts:cuts.slice(1,-1),seen,drift:at.reduce((s,q_,k)=>s+(k&&!cuts.includes(k)?Math.abs(q_[0]-at[k-1][0])+Math.abs(q_[1]-at[k-1][1]):0),0)/N,faces:front,box}}

  /* ---------- points on a screen to angles on a rig ----------
     Forward is towards the other one. An arm hangs from a body that leans, so the lean comes off first. */
  const lab={chest:0,hips:1,head:2};
  function angles(P,face,wide=1){
    const o={},V=(a,b)=>P[a]&&P[b]?[(P[b][0]-P[a][0])*wide*face,P[b][1]-P[a][1]]:null,up=v=>Math.atan2(v[0],-v[1]),down=v=>Math.atan2(v[0],v[1]),turn=a=>a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
    const b=V(lab.hips,lab.chest),h=V(lab.chest,lab.head),rx=b?lim(up(b),-1.5,1.5):0;if(b)o.rx=rx;if(h)o.hx=lim(turn(up(h)-rx),-.9,.9);
    for(const[s,e,j,k]of[[0,3,4,'L'],[0,5,6,'R']]){const u=V(s,e),f=V(e,j);if(!u||Math.hypot(...u)<1e-6)continue;const a=down(u);o['a'+k]=lim(turn(-a-rx),-3.1,1.6);if(f&&Math.hypot(...f)>1e-6){o['e'+k]=lim(turn(down(f)-a),-.2,2.4);o.eW=1}}
    for(const[s,e,j,k]of[[1,7,8,'B'],[1,9,10,'A']]){const u=V(s,e),f=V(e,j);if(!u||Math.hypot(...u)<1e-6)continue;const a=down(u);o['l'+k]=lim(turn(-a-rx),-1.7,1.5);if(f&&Math.hypot(...f)>1e-6){o['k'+k]=lim(turn(a-down(f)),0,2);o.kW=1}}
    return o}
  /* ---------- a row of skeletons to keys: only as many as the movement needs ---------- */
  function thin(a,tol){if(a.length<3)return a;const keep=new Uint8Array(a.length);keep[0]=keep[a.length-1]=1;const st=[[0,a.length-1]];while(st.length){const[i,j]=st.pop();let w=0,k=-1;for(let q=i+1;q<j;q++){const u=(a[q][0]-a[i][0])/(a[j][0]-a[i][0]),d=Math.abs(a[q][1]-a[i][1]-(a[j][1]-a[i][1])*u);if(d>w){w=d;k=q}}if(k>=0&&w>tol){keep[k]=1;st.push([i,k],[k,j])}}return a.filter((_,i)=>keep[i])}
  /* rows: [[time 0 to 1, points],...]; wide: width over height of the picture; travel: jumps and lunges too, when the camera stood still */
  function keys(rows,face,wide=1,travel=false,flat=true){
    const T={},put=(k,t,v)=>(T[k]??=[]).push([t,v]);let size=[],floor=-1,x0=null;for(const[,P]of rows){const f=[P[8],P[10]].filter(Boolean);if(P[2]&&P[1]&&f.length){size.push(Math.max(...f.map(q=>q[1]))-P[2][1]);floor=Math.max(floor,...f.map(q=>q[1]))}}size.sort((a,b)=>a-b);const H=size[Math.floor(size.length*.7)]||0;
    for(const[t,P]of rows){/* a person was read with depth (animbody.js) */const a=P.a||angles(P,face,wide);for(const k in a)if(k!=='eW'&&k!=='kW')put(k,t,a[k]);else if(!T[k])put(k,0,1);
      if(travel&&H>.04){const f=[P[8],P[10]].filter(Boolean);if(f.length){const y=(floor-Math.max(...f.map(q=>q[1])))/H;put('y',t,y<.1?0:Math.min(1.6,y-.05))}if(P[1]&&flat){x0??=P[1][0];put('z',t,Math.max(-1.1,Math.min(1.1,(P[1][0]-x0)*wide*face/H)))}}}
    const out=[];for(const k in T){const a=T[k];/* no half turns between two frames */for(let i=1;i<a.length;i++)if(/^[al]/.test(k)&&Math.abs(a[i][1]-a[i-1][1])>4)a[i][1]=a[i-1][1];for(const[t,v]of thin(a,/^[yz]$/.test(k)?.03:.06))out.push([t,k,Math.round(v*1e3)/1e3])}return out}
  return{take,angles,keys,thin,frameOf,shift,stage}
})();

// Learn the selected torso's colour distribution from this clip only.
// Keep a fixed seed so an overlap cannot teach the tracker a second costume.
function axAnchor(F,w,h,target,cuts){
  const [l,t,r,b]=target.box,H=Math.max(8,(b-t)*h),W=Math.max(6,(r-l)*w);
  const key=(d,i)=>(d[i]>>5)*64+(d[i+1]>>5)*8+(d[i+2]>>5);
  const seed=F[target.k],fg=new Float32Array(512),bg=new Float32Array(512);
  const X=(l+r)*w/2,Y=t*h+H*.38,rx=Math.max(2,Math.round(W*.22)),ry=Math.max(2,Math.round(H*.16));
  for(let y=Math.max(0,Math.floor(Y-H*.55));y<Math.min(h,Y+H*.72);y++)
    for(let x=Math.max(0,Math.floor(X-W));x<Math.min(w,X+W);x++){
      const bin=key(seed,(y*w+x)*4);
      if(Math.abs(x-X)<=rx&&Math.abs(y-Y)<=ry)fg[bin]++;
      else if(x<l*w||x>r*w||y<t*h||y>b*h)bg[bin]++;
    }
  const total=h=>h.reduce((a,b)=>a+b,0)||1;
  const nf=total(fg),nb=total(bg);
  const overlap=fg.reduce((v,n,i)=>v+Math.min(n/nf,bg[i]/nb),0);
  if(overlap>.91)return Array(F.length).fill(null);
  const weights=fg.map((n,i)=>n/(n+.32*bg[i]+1));
  const out=Array(F.length).fill(null);
  for(const dir of [1,-1]){
    let x=X,y=Y,vx=0,vy=0,base=0,lost=0;
    for(let k=target.k;k>=0&&k<F.length;k+=dir){
      if(k!==target.k&&cuts.includes(dir>0?k:k+1))break;
      const d=F[k],radius=k===target.k?0:Math.ceil(H*(.28+.09*lost)),step=Math.max(1,Math.floor(H/24));
      let best=-Infinity,bx=x,by=y,raw=0;
      for(let j=-radius;j<=radius;j+=step)for(let i=-radius;i<=radius;i+=step){
        const u=Math.round(x+vx+i),v=Math.round(y+vy+j);
        if(u<rx||v<ry||u+rx>=w||v+ry>=h)continue;
        let score=0,n=0;
        for(let a=v-ry;a<=v+ry;a+=step)for(let c=u-rx;c<=u+rx;c+=step){score+=weights[key(d,(a*w+c)*4)];n++}
        const value=score/n-.55*Math.hypot(i,j)/H;
        if(value>best){best=value;bx=u;by=v;raw=score/n}
      }
      if(k===target.k)base=raw;
      if(base<.095)break;
      if(raw<base*.38){if(++lost>4)break;vx*=.6;vy*=.6;continue}
      lost=0;vx=.5*(bx-x)+.35*vx;vy=.5*(by-y)+.35*vy;x=bx;y=by;
      out[k]={x,y,H,W,score:Math.min(1,raw/base),box:[Math.max(0,x-W*.6),Math.max(0,y-H*.41),Math.min(w-1,x+W*.6),Math.min(h-1,y+H*.67)]};
    }
  }
  return out;
}
function axInside(P,A,w,h){
  if(!A||!P?.[0]||!P[1])return false;
  const dx=P[0][0]*w-A.x,dy=P[0][1]*h-A.y;
  return Math.hypot(dx,dy)<A.H*.34&&Math.abs(P[1][0]*w-A.x)<A.H*.49;
}
// Blend an observed bend with the length solution. Never force a foreshortened
// limb to reach its maximum length in the image plane.
function axBend(a,b,m,fit,L){
  if(!m||Math.hypot(m[0]-a[0],m[1]-a[1])>L*.79||Math.hypot(m[0]-b[0],m[1]-b[1])>L*.79)return fit;
  const mix=Math.min(.82,Math.max(.25,Math.hypot(fit[0]-m[0],fit[1]-m[1])/L*2));
  return fit.map((x,i)=>x+(m[i]-x)*mix);
}

// Only bridge brief losses bracketed by two readings from the same shot.
// Interpolate relative to the moving torso, never across a change of fighter.
function axBridge(rows,anchors,times,cuts,w,h){
  const estimated=new Map();
  for(let j=3;j<=10;j++){
    let left=-1;
    for(let k=0;k<rows.length;k++){
      if(cuts.includes(k)||!anchors[k])left=-1;
      const P=rows[k];
      if(!P?.[j]||!anchors[k])continue;
      if(left>=0&&k-left>1&&times[k]-times[left]<=.16){
        const a=rows[left],root=j<7?0:1;
        const start=a[j].map((v,i)=>v-a[root][i]),end=P[j].map((v,i)=>v-P[root][i]);
        if(Math.hypot((start[0]-end[0])*w,(start[1]-end[1])*h)<anchors[k].H*.32){
          for(let n=left+1;n<k;n++){
            if(!rows[n]?.[root])continue;
            const t=(times[n]-times[left])/(times[k]-times[left]);
            rows[n][j]=start.map((v,i)=>rows[n][root][i]+v*(1-t)+end[i]*t);
            delete rows[n].a;
            if(!estimated.has(n))estimated.set(n,[]);
            estimated.get(n).push(j);
          }
        }
      }
      left=k;
    }
  }
  return estimated;
}

// Track a hand-corrected landmark in both time directions. Compare against
// the fixed seed as well as the last frame to limit drift onto an opponent.
function axPatch(seed,prev,next,w,h,start,p){
  const xy=P=>P.map((v,i)=>Math.round(v*(i?h:w)));
  const [sx,sy]=xy(start),[x,y]=xy(p),inside=(u,v)=>u>=5&&v>=5&&u<w-5&&v<h-5;
  if(!inside(x,y)||!inside(sx,sy))return null;
  const offset=(u,v)=>4*(v*w+u);
  const diff=(a,i,b,j)=>Math.abs(a[i]-b[j])+Math.abs(a[i+1]-b[j+1])+Math.abs(a[i+2]-b[j+2]);
  let texture=0;
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const q=offset(x+i,y+j);
    texture+=diff(prev,q,prev,q+4)+diff(prev,q,prev,q+w*4);
  }
  if(texture<810)return null;
  function search(a,b,u,v,back){
    let best=Infinity,point;
    for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){
      if(!inside(u+i,v+j))continue;
      let cost=(i*i+j*j)*.9;
      for(let r=-4;r<=4&&cost<best;r+=2)for(let c=-4;c<=4;c+=2){
        const q=offset(u+i+c,v+j+r);
        cost+=diff(a,offset(u+c,v+r),b,q);
        if(!back)cost+=.28*diff(seed,offset(sx+c,sy+r),b,q);
      }
      if(cost<best){best=cost;point=[u+i,v+j]}
    }
    return best<3500?point:null;
  }
  const q=search(prev,next,x,y,false);
  if(!q)return null;
  const check=search(next,prev,q[0],q[1],true);
  if(!check||Math.hypot(check[0]-x,check[1]-y)>2.5)return null;
  return [q[0]/w,q[1]/h];
}

// A one-frame left/right inversion is common when the wrists or knees cross.
// Require agreement from both neighbours, and never smooth a sustained turn.
function axUncross(rows,anchors,times,cuts,w,h){
  const fixed=new Map(),D=(p,q)=>Math.hypot((p[0]-q[0])*w,(p[1]-q[1])*h);
  for(let i=1;i<rows.length-1;i++){
    const a=rows[i-1],p=rows[i],b=rows[i+1],z=anchors[i];
    if(!a||!b||!p||!z||!anchors[i-1]||!anchors[i+1]||times[i+1]-times[i-1]>.13||cuts.includes(i)||cuts.includes(i+1))continue;
    for(const [l,r] of [[3,5],[4,6],[7,9],[8,10]]){
      if(![a,p,b].every(q=>q[l]&&q[r]))continue;
      if(D(a[l],b[l])+D(a[r],b[r])>z.H*.31)continue;
      const wrong=q=>D(p[l],q[l])+D(p[r],q[r])-D(p[l],q[r])-D(p[r],q[l]);
      if(Math.min(wrong(a),wrong(b))<z.H*.35)continue;
      [p[l],p[r]]=[p[r],p[l]];
      delete p.a;
      if(!fixed.has(i))fixed.set(i,[]);
      fixed.get(i).push(l,r);
    }
  }
  return fixed;
}

// Re-open a collapsed elbow/knee after moving the wrist/ankle.
// Solve in video pixels so a wide frame does not skew the bend.
function axHinge(P,end,w,h){
  if(![4,6,8,10].includes(end))return null;
  const a=P[end<7?0:1],b=P[end],m=P[end-1];
  if(!a||!b||!P[0]||!P[1])return null;
  const dx=(b[0]-a[0])*w,dy=(b[1]-a[1])*h,L=Math.hypot(dx,dy);
  const trunk=Math.hypot((P[0][0]-P[1][0])*w,(P[0][1]-P[1][1])*h);
  if(trunk<4||L<trunk*1.18||L>trunk*3.2)return null;
  const x=m?(m[0]-a[0])*w:0,y=m?(m[1]-a[1])*h:0;
  const along=(x*dx+y*dy)/(L*L),bend=(dx*y-dy*x)/(L*L);
  if(m&&along>.39&&along<.61&&Math.abs(bend)<.23)return null;
  const t=end<7?.5:.51,offset=Math.max(-.09,Math.min(.09,bend));
  return [a[0]+(t*dx-offset*dy)/w,a[1]+(t*dy+offset*dx)/h];
}
