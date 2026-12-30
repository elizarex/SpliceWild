/* From a film to a body: which moves are in it, and how a person really stands, also when the camera looks them in the face. Prefix axb.
   Plain numbers in and out, so tests/animbody.cjs runs it without a browser. */
const axBody=(()=>{
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return a.map(v=>v/l)},mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const PAIR=[[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
  /* seen on a run of numbers: still parts become quiet, quick parts keep their edge. A blow must not go soft */
  function steady(V,slow,fast){const n=V.length,o=V.slice();for(let k=0;k<n;k++){if(V[k]==null)continue;let s=0,w=0;for(let d=-2;d<=2;d++){const v=V[k+d];if(v==null)continue;const g=[1,.72,.27][Math.abs(d)];s+=v*g;w+=g}const a=V[k-1]??V[k],b=V[k+1]??V[k],sp=Math.abs(b-a)/2,q=lim((sp-slow)/(fast-slow),0,1);o[k]=s/w*(1-q)+(a+V[k]*4+b)/6*q}return o}
  /* rows of 33 places in metres, hips in the middle: x to the right of the picture, y down, z away from you. Missing rows are null */
  function clean(R){
    const n=R.length,o=R.map(p=>p&&p.map(q=>[q[0],-q[1],-q[2],q[3]??1]));let last=null,gone=9;
    for(let k=0;k<n;k++){const p=o[k];if(!p){gone++;continue}
      /* left and right change places now and then: take the reading that lies nearest to the one before */
      if(last&&gone<5){let a=0,b=0;for(const[i,j]of PAIR.slice(5)){a+=len(sub(p[i],last[i]))+len(sub(p[j],last[j]));b+=len(sub(p[j],last[i]))+len(sub(p[i],last[j]))}if(b<a*.6)for(const[i,j]of PAIR)[p[i],p[j]]=[p[j],p[i]]}
      last=p;gone=0}
    /* one frame that jumps away and back is a mistake */
    for(let k=1;k<n-1;k++)if(o[k-1]&&o[k]&&o[k+1])for(let i=11;i<33;i++){const a=o[k-1][i],b=o[k][i],c=o[k+1][i];if(len(sub(a,b))>.3&&len(sub(c,b))>.3&&len(sub(a,c))<.2)o[k][i]=mid(a,c)}
    for(let i=0;i<33;i++)for(let j=0;j<3;j++){const v=steady(o.map(p=>p?p[i][j]:null),j===2?.02:.012,j===2?.09:.06);o.forEach((p,k)=>{if(p)p[i][j]=v[k]})}
    return o}
  /* -> for every row the angles of our rig, or null. ry is counted from how they stood at the start */
  function read(R){
    const P=clean(R),up=[0,1,0],yaw=[],F=[];let was=null;
    P.forEach((p,k)=>{if(!p){yaw.push(null);F.push(null);return}
      const hip=mid(p[23],p[24]),chest=mid(p[11],p[12]),U=unit(sub(chest,hip));let S=sub(mid(unit(sub(p[11],p[12])),unit(sub(p[23],p[24]))),[0,0,0]);S=unit(sub(S,U.map(v=>v*dot(S,U))));const Fw=cross(S,U),flat=[Fw[0],0,Fw[2]];
      /* bent double, the chest points at the floor: then the hips say which way is forward */
      let h=len(flat)>.35?Math.atan2(flat[0],flat[2]):(()=>{const s=unit([S[0],0,S[2]]),f=cross(s,up);return Math.atan2(f[0],f[2])})();if(was!=null)h=was+turn(h-was);was=h;yaw.push(h);F.push({U,S,Fw,p})});
    const Y=steady(yaw,.05,.3),first=Y.filter(v=>v!=null).slice(0,Math.max(3,Math.round(Y.length*.12))).sort((a,b)=>a-b),y0=first[first.length>>1]??0;
    const out=F.map((q,k)=>{if(!q)return null;const{U,S,Fw,p}=q,o={},h=Y[k],f=[Math.sin(h),0,Math.cos(h)],l=cross(up,f),put=(n,v)=>{o[n]=v},vis=(...a)=>a.every(i=>p[i][3]>.35);
      put('ry',lim(h-y0,-6.4,6.4));put('rx',lim(Math.atan2(dot(U,f),U[1]),-1.5,1.6));put('rz',lim(-Math.asin(lim(dot(U,l),-1,1)),-.9,.9));
      {const d=unit(sub(p[0],mid(p[7],p[8])));put('hy',lim(Math.atan2(dot(d,S),Math.max(.05,dot(d,Fw))),-1,1));put('hx',lim(-Math.asin(lim(dot(d,U),-1,1))-.12,-.8,.8))}
      const limb=(a,b,c,A,O,B,s,lo,hi,mo)=>{if(!vis(a,b))return;const u=unit(sub(p[b],p[a])),fd=dot(u,Fw),dn=-dot(u,U),sd=dot(u,S)*s;/* held straight out to the side, front and back mean nothing: then the swing fades away */const w=Math.min(1,Math.hypot(fd,dn)/.35);let an=-Math.atan2(fd,dn);if(an>hi+.6)an-=2*Math.PI;put(A,lim(an*w,lo,hi));put(O,lim(Math.asin(lim(sd,-1,1)),-.5,mo));if(vis(c)){const v=unit(sub(p[c],p[b]));put(B,lim(Math.acos(lim(dot(u,v),-1,1)),0,B[0]==='k'?2.2:2.5))}};
      limb(11,13,15,'aL','oL','eL',1,-3.1,1.6,1.5);limb(12,14,16,'aR','oR','eR',-1,-3.1,1.6,1.5);limb(23,25,27,'lB','oB','kB',1,-2.1,1.5,1.2);limb(24,26,28,'lA','oA','kA',-1,-2.1,1.5,1.2);if(o.eL!=null||o.eR!=null)o.eW=1;if(o.kA!=null||o.kB!=null)o.kW=1;return o});
    /* side on, or face to face? */out.side=Math.sin(y0);return out}

  /* ---------- which moves are in a long clip? ----------  E: how much changes from one frame to the next, C: frames where the shot changes */
  function split(E,C,fps){
    const n=E.length,cuts=[0,...C.filter(c=>c>0&&c<n),n],out=[];const all=E.slice().sort((a,b)=>a-b),hi=all[Math.floor(n*.95)]||0;
    for(let s=0;s+1<cuts.length;s++){const a=cuts[s],b=cuts[s+1];if((b-a)/fps<.25)continue;const e=E.slice(a,b);e[0]=e[1]??0;const r=e.map((_,i)=>{let v=0,w=0;for(let d=-1;d<=1;d++)if(e[i+d]!=null){v+=e[i+d];w++}return v/w}),q=r.slice().sort((x,y)=>x-y),lo=q[Math.floor(q.length*.2)]||0,top=q[Math.floor(q.length*.97)]||0;
      if(top<hi*.12)continue;/* everything moves all the time: the whole shot is one take */const on=lo+(top-lo)*.3,off=lo+(top-lo)*.14,L=[];let st=-1,quiet=0;
      for(let i=0;i<r.length;i++){if(st<0){if(r[i]>=on){st=i;while(st>0&&r[st-1]>off&&i-st<fps*.5)st--;quiet=0}}else if(r[i]<off){if(++quiet>Math.max(2,fps*.3)){L.push([st,i-quiet+1]);st=-1}}else quiet=0}if(st>=0)L.push([st,r.length-1]);
      if(top<lo*1.8&&lo>hi*.15){L.length=0;L.push([0,r.length-1])}
      for(const[x,y]of L){let p=x;for(let i=x;i<=y;i++)if(r[i]>r[p])p=i;/* the first pictures of a film settle: that is not a move */if(r[p]<hi*.25||!x&&L.length>1&&r[p]<hi*.6)continue;const A=Math.max(0,x-Math.round(fps*.1)),B=Math.min(b-a-1,y+Math.round(fps*.14));if((B-A)/fps<.22)continue;/* a flurry longer than six seconds is cut where it is calmest */let from=A;while((B-from)/fps>6){let c=from+Math.round(fps*2),m=1e9;for(let i=c;i<Math.min(B-fps,from+fps*6);i++)if(r[i]<m){m=r[i];c=i}out.push({a:(a+from)/fps,b:(a+c)/fps,peak:top});from=c}out.push({a:(a+from)/fps,b:(a+B+1)/fps,peak:r[p]})}}
    return out}
  return{read,clean,steady,split}
})();
if(typeof module!=='undefined')module.exports=axBody;
