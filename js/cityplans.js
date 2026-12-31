/* One plan for each giant city. A city without a plan uses the general one, so they can be done one at a time.
   river(gy): where its middle is, across. half: half its width. z: the shape of the ground. kind: which district goes where, and the names people know. */
const CT_PLAN={
  /* the mill town: a river runs the whole length of it, and the town climbs both banks */
  b:{
    /* buildings that always stand in the same place. L: the middle of the river on each row of that block */
    fixed:{'71,70':L=>[['av_mill',Math.floor(Math.min(...L.slice(38,52))-5.2-1.4)-9,42]],'71,71':L=>[['wh_shop',14,13]]},
    marks:{mill:[71,70,71,53,'Old Thunder Mill'],motors:[71,71,20,21,'Sodd\'s Law Motors']},
    great:70*CSB+47,
    half:5.2,river:gy=>CTG+148+470*Math.sin((gy-CTG)/1450)+190*Math.sin((gy-CTG)/540),
    z(gx,gy,d,k,s){return CTH+k*(30*smooth(9,330,d)*(gx<this.river(gy)?1:.7)+smooth(12,150,d)*(ctVN(gx/150,gy/150,s+3)*15+ctVN(gx/70,gy/70,s+7)*7)+smooth(200,1800,d)*ctVN(gx/430,gy/430,s)*30)},
    names:{'7,7':['oldtown','Millrace Rows'],'6,7':['estate','The Lofts'],'8,7':['neon','Flour Street'],'7,6':['works','Wheelworks'],'7,8':['parkland','Willow Bank'],'6,6':['terrace','Clogger\'s Hill'],'8,6':['downtown','Corn Exchange'],'6,8':['oldtown','Tanner Steps'],'8,8':['terrace','Bobbin Rise'],'7,5':['works','Hammer Reach'],'7,9':['oldtown','Bargemen\'s Row'],'7,4':['works','Sluice End'],'7,10':['suburb','Lower Willows']},
    kind(dx,dy,t){const e=(dx+.5)*960-this.river((dy+.5)*960),a=Math.abs(e)/960;return a<.55?['works','oldtown','works','docks','oldtown','parkland'][(dx*7+dy*5)%6]:a<1.4&&t==='docks'?'terrace':a>2.2&&t==='docks'?'suburb':t}}
};
{const o=ctAnchors;ctAnchors=c=>{const A=o(c),p=CT_PLAN[c];if(p&&p.marks&&!A.pm){A.pm=1;for(const k in p.marks){const[sx,sy,x,y,n]=p.marks[k];A.o[k]={x:sx*CSB+x,y:sy*CSB+y,n,k,sx,sy,known:1,open:1}}}return A}}
// The block just east of the Old Gate is odd parity. It is never drawn
// in the landmark lottery. Keep the existing mill and original dealer in b.
const ctDealer=c=>c!=='b'&&isCity(c);
const ctFixed=(c,sx,sy)=>{
  const p=CT_PLAN[c],fixed=p?.fixed?.[sx+','+sy];
  if(fixed)return fixed;
  return ctDealer(c)&&sx===71&&sy===70?()=>[['wh_shop',14,13]]:null;
};
{
  const anchors=ctAnchors;
  ctAnchors=c=>{
    const A=anchors(c);
    if(ctDealer(c)&&!A.o.motors)A.o.motors={x:71*CSB+19,y:70*CSB+20,
      n:"Sodd's Law Imports",k:'motors',sx:71,sy:70,known:1,open:1};
    return A;
  };
}
const ctPlan=c=>CT_PLAN[c]||null,ctRivD=(c,gx,gy)=>{const p=ctPlan(c);return p&&p.river?Math.abs(gx-p.river(gy)):1e9};
{const o=ctZ;ctZ=(c,gx,gy)=>{const p=ctPlan(c);if(!p||!p.z)return o(c,gx,gy);const e=Math.min(gx,gy,CTN-gx,CTN-gy);return p.z(gx,gy,ctRivD(c,gx,gy),clamp((e-200)/420,0,1),ctS_(c))}}
{const o=ctSky;ctSky=(c,ix,iy)=>ctRivD(c,ix*CSB+4,iy*CSB)<34?0:o(c,ix,iy)}
/* the river as it passes through one superblock: its middle on every row, or nothing */
function ctRiver(c,sx,sy){const p=ctPlan(c);if(!p||!p.river)return null;const L=new Float32Array(CSB+2);let near=0;for(let y=0;y<CSB+2;y++){L[y]=p.river(sy*CSB+y+.5)-sx*CSB;if(L[y]>-10&&L[y]<CSB+10)near=1}return near?{L,h:p.half}:null}

/* what stands in and over the water: wheels that turn, and rails along the bridges */
const ctWh={pool:[],fr:null,wh:null};
const ctWheelAt=(c,n)=>{const p=ctPlan(c),gy=n*24+15,u=((gy%CSB)+CSB)%CSB;if(!p||!p.river||u<12||u>90)return null;if(p.great&&Math.abs(gy-p.great)<16)return null;const t=ctKindAt(c,Math.floor(p.river(gy)/CSB),Math.floor(gy/CSB),ctDistrict(c,Math.floor(p.river(gy)/CSB/CTD),Math.floor(gy/CSB/CTD))).type;if(!['works','oldtown','docks'].includes(t)||ctH(c,'wheel',n)>.62)return null;const side=ctH(c,'wside',n)<.5?-1:1;return{gx:p.river(gy)+side*(p.half-1.3),gy,side}};
function ctWheels(dt){
  const c=CT.c,p=ctPlan(c);let k=0;if(p&&p.river){const gy=P.fy+CT.oy,n0=Math.round((gy-15)/24);for(let n=n0-3;n<=n0+3;n++){const q=ctWheelAt(c,n);if(!q||Math.abs(q.gx-P.fx-CT.ox)>75)continue;let m=ctWh.pool[k];if(!m){if(!ctWh.wh){const g=new Geo(),W_=[.5,.36,.26],R=2.7;g.at(0,0,0);for(const x of[-.5,.5]){for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283;g.limb([x,Math.cos(a)*R,Math.sin(a)*R],[x,Math.cos(b)*R,Math.sin(b)*R],.12,.12,'board',W_,{n:4});if(i%2===0)g.limb([x,0,0],[x,Math.cos(a)*R,Math.sin(a)*R],.08,.07,'board',mulc(W_,1.15),{n:4})}}for(let i=0;i<14;i++){const a=i/14*6.283,q=[Math.cos(a),Math.sin(a)];g.quad([-.55,q[0]*(R-.45),q[1]*(R-.45)],[.55,q[0]*(R-.45),q[1]*(R-.45)],[.55,q[0]*(R+.28),q[1]*(R+.28)],[-.55,q[0]*(R+.28),q[1]*(R+.28)],'board',[.62,.46,.32],{n:[0,.4,.8]});g.quad([.55,q[0]*(R-.45),q[1]*(R-.45)],[-.55,q[0]*(R-.45),q[1]*(R-.45)],[-.55,q[0]*(R+.28),q[1]*(R+.28)],[.55,q[0]*(R+.28),q[1]*(R+.28)],'board',[.56,.4,.28],{n:[0,.4,-.8]})}g.limb([-1,0,0],[1,0,0],.2,.2,'metal',[.44,.42,.46],{n:8});ctWh.wh=g.build();
        const f=new Geo();f.at(0,0,0);for(const x of[-.95,.95]){for(const z of[-1,1])f.limb([x,-4,z*1.5],[x,.3,0],.16,.13,'board',[.44,.32,.24],{n:5});f.box(x-.2,-4,-1.8,x+.2,-1.9,1.8,'rock',[.62,.58,.6],{back:1})}ctWh.fr=f.build()}
        m=new THREE.Group();const a=new THREE.Mesh(ctWh.wh,worldMat),b=new THREE.Mesh(ctWh.fr,worldMat);m.add(a,b);ctWh.pool[k]=m}
      if(!m.parent)worldScene.add(m);m.visible=true;m.position.set(q.gx-CT.ox,CTH+1.9,q.gy-CT.oy);m.children[0].rotation.x+=dt*.75;k++;if(Math.random()<dt*5&&Math.abs(q.gx-P.fx-CT.ox)<30)glow.add({x:q.gx-CT.ox+(Math.random()-.5),y:CTH-.3,z:q.gy-CT.oy+(Math.random()-.5)*2,vy:.9,life:.7,size:.3,grow:.5,cell:'puff',col:[.3,.36,.4]})}}
  for(;k<ctWh.pool.length;k++)ctWh.pool[k].visible=false;
  /* Old Thunder: the great wheel on the side of the mill. It turns the wrong way until somebody goes down and asks why */
  const G_=p&&p.great,ax=G_?p.river(G_)-p.half+.3:0,show=G_&&ctWh.wh&&Math.hypot(ax-P.fx-CT.ox,G_-P.fy-CT.oy)<150;if(show&&!ctWh.big){ctWh.big=new THREE.Group();const a=new THREE.Mesh(ctWh.wh,worldMat);a.scale.set(1.9,2.35,2.35);ctWh.big.add(a)}
  if(ctWh.big){ctWh.big.visible=!!show;if(show){if(!ctWh.big.parent)worldScene.add(ctWh.big);ctWh.big.position.set(ax-CT.ox,CTH+4.5,G_-CT.oy);const w=sgS().done['c40.pit']?1:-1;ctWh.big.children[0].rotation.x+=dt*.42*w;if(Math.random()<dt*16)glow.add({x:ax-CT.ox+(Math.random()-.5)*2,y:CTH-.2,z:G_-CT.oy+(Math.random()-.5)*5,vy:1.6,vz:w*1.2,life:1,size:.5,grow:.8,cell:'puff',col:[.34,.4,.44]})}}
}
{const o=ctHighLife;ctHighLife=(dt,k)=>{ctWheels(dt);return o(dt,k)}}
{const o=ctSkyDraw;ctSkyDraw=(p,cx,cy)=>{o(p,cx,cy);if(!ctPlan(CT.c))return;p.at(0,0,0);for(let y=cy*CS;y<Math.min(WH,(cy+1)*CS);y++)for(let x=cx*CS;x<Math.min(WW,(cx+1)*CS);x++){const i=y*WW+x;if(CTB.g[i]!==G.PATH&&CTB.g[i]!==G.PAVE||ctRivD(CT.c,x+CT.ox+.5,y+CT.oy+.5)>12)continue;
  for(const[a,b,A,B]of[[0,1,[x,y+1],[x+1,y+1]],[0,-1,[x+1,y],[x,y]],[1,0,[x+1,y+1],[x+1,y]],[-1,0,[x,y],[x,y+1]]]){if(!W.inb(x+a,y+b)||CTB.g[(y+b)*WW+x+a])continue;const h=CTH,br=b&&CTB.g[i]===G.PATH;p.limb([A[0],h+(br?.62:.5),A[1]],[B[0],h+(br?.62:.5),B[1]],.05,.05,'metal',br?[.62,.3,.24]:[.3,.32,.38],{n:4});if((x+y)%2===0)p.limb([A[0],h-.2,A[1]],[A[0],h+(br?.72:.55),A[1]],br?.09:.045,br?.07:.04,'metal',br?[.62,.3,.24]:[.3,.32,.38],{n:5});
    if(br&&x%4===1)for(let k=0;k<4;k++){const X=x+k*.5-.5,H=[.1,.34,.34,.1][k],z=b>0?y+1.012:y-.012;p.quad(b>0?[X,h-1.5,z]:[X+.5,h-1.5,z],b>0?[X+.5,h-1.5,z]:[X,h-1.5,z],b>0?[X+.5,h-.5+H*.6,z]:[X,h-.5+H*.6,z],b>0?[X,h-.5+H*.6,z]:[X+.5,h-.5+H*.6,z],'white',[.07,.08,.14],{n:[0,.2,b]})}}}}}
{const o=ctSkyFar;ctSkyFar=G2=>{o(G2);const p=ctPlan(CT.c);if(!p||!p.river)return;G2.at(0,0,0);for(let y=0;y<WH;y+=16){const a=p.river(y+CT.oy)-CT.ox,b=p.river(y+16+CT.oy)-CT.ox;if(Math.max(a,b)<0||Math.min(a,b)>WW)continue;G2.quad([b-p.half,CTH-.62,y+16],[b+p.half,CTH-.62,y+16],[a+p.half,CTH-.62,y],[a-p.half,CTH-.62,y],'white',[.3,.5,.66],{n:[0,1,0]})}}}
