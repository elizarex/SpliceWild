/* What the detector sees in a clip: a sheet with the skeletons drawn on it, and the numbers.
   node tests/animfind.cjs clip.mp4 out.ppm [from] [seconds] [fps] [box: at x0 y0 x1 y1, at = second in the clip]   needs ffmpeg */
const fs=require('fs'),vm=require('vm'),cp=require('child_process'),path=require('path');
const [,,file,out,from='0',secs='4',fps='15',bt,...bx]=process.argv,ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/animfind.js'),'utf8')+';this.f=axFind',ctx);
const info=cp.spawnSync('ffmpeg',['-hide_banner','-i',file]).stderr.toString(),[,W,H]=/Video:.*? (\d{3,5})x(\d{3,5})/.exec(info),w=256,h=Math.round(256*H/W);
const raw=cp.execFileSync('ffmpeg',['-loglevel','error','-ss',from,'-t',secs,'-i',file,'-vf',`fps=${fps},scale=${w}:${h}`,'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:2e9}),n=raw.length/(w*h*4),F=[];
for(let i=0;i<n;i++)F.push(new Uint8Array(raw.buffer,raw.byteOffset+i*w*h*4,w*h*4));
const t0=Date.now(),g=ctx.f.take(F,w,h,{target:bx.length===4?{k:Math.round(bt*fps),x:(+bx[0]+ +bx[2])/2,y:(+bx[1]+ +bx[3])/2,box:bx.map(Number)}:null});let r;while(!(r=g.next()).done);r=r.value;
console.log(path.basename(file),n+' frames','seen '+r.seen,'faces '+r.faces,'cuts '+r.cuts,'hits '+r.hits,'sure '+(r.sure.reduce((a,b)=>a+b,0)/Math.max(1,r.seen)).toFixed(2),(Date.now()-t0)+' ms');
const cols=6,rows=5,z=1,o=Buffer.alloc(cols*w*rows*h*3),pairs=[[1,0],[0,2],[0,3],[3,4],[0,5],[5,6],[1,7],[7,8],[1,9],[9,10]],C=['255,255,255','255,255,0','0,255,255','0,255,255','255,0,255','255,0,255','0,255,0','0,255,0','255,120,0','255,120,0'].map(s=>s.split(',').map(Number));
for(let c=0;c<cols*rows;c++){const k=Math.floor((n-1)*c/(cols*rows-1)),X=c%cols*w,Y=Math.floor(c/cols)*h,put=(x,y,q)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return;const i=((Y+y)*cols*w+X+x)*3;o[i]=q[0];o[i+1]=q[1];o[i+2]=q[2]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;put(x,y,[F[k][i]*.6,F[k][i+1]*.6,F[k][i+2]*.6])}
  if(r.hits.includes(k))for(let x=0;x<w;x++)for(let y=0;y<5;y++)put(x,y,[255,40,40]);const P=r.points[k];if(P)pairs.forEach(([a,b],j)=>{if(P[a]&&P[b])for(let u=0;u<=1;u+=.01)for(const e of[0,1])put((P[a][0]+(P[b][0]-P[a][0])*u)*w+e,(P[a][1]+(P[b][1]-P[a][1])*u)*h,C[j])})}
fs.writeFileSync(out,`P6 ${cols*w} ${rows*h} 255\n`);fs.appendFileSync(out,o);
