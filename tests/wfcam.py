"""The arena camera: plays many films and a few fights without drawing and measures what the eye can see. python3 tests/wfcam.py [off]"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from film import *
RUN="""async off=>{window.WF_OFF=off;const wait=f=>new Promise(r=>{const t=setInterval(()=>{if(f()){clearInterval(t);r()}},30)});
 const real=draw,tot={},bad={};draw=()=>{};let now=0;const v=new THREE.Vector3(),C=stage.cam;
 const see=(s)=>{const f=BW.f[s],p=v.set(f.x,f.y+topOf(s)*.5,f.z).project(C);return p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};
 const look=(k)=>{const q=tot[k]=tot[k]||{n:0,both:0,one:0,low:0,run:0,worst:0};q.n++;const vis=s=>!arena.pose[s].sv,a=see(0),b=see(1);if(a&&b)q.both++;const ok=a&&vis(0)||b&&vis(1)||!vis(0)&&!vis(1);if(ok){q.one++;q.run=0}else q.worst=Math.max(q.worst,++q.run);if(C.position.y<cdtFloor(C.position.x,C.position.z)+.1||!cdtRoom(C.position.x,C.position.z))q.low++};
 const pump=(sec,key)=>{for(let i=0;i<sec*60&&BW;i++){now+=1000/60;try{drawBrawl(now,1/60)}catch(e){bad[(e.stack||String(e)).slice(0,260)]=1;break}if(BW)look(key())}};
 const n0=performance.now;let base=n0.call(performance);now=base;performance.now=()=>now;
 const out={};
 for(const[a,e]of[[20,41],[60,12],[33,90]].slice(0,2)){STEP=0;FT('brawl',a,e);await new Promise(r=>setTimeout(r,60));for(let i=0;i<400&&!BW;i++){now+=50;await new Promise(r=>setTimeout(r,20))}if(!BW){bad['no fight '+a]=1;continue}
  BW.wait=0;const th=bwThink;B.b.a(0).c.hp=maxHp(B.b.a(0).c);
  pump(14,()=>'fight/'+cam.k);
  let idn=0;for(const id in STUNTS){if(!BW)break;const D=STUNTS[id];if((D.tag||[]).includes('clash')||D.d>9||++idn%3)continue;const c0=B.b.a(0).c,c1=B.b.a(1).c;c0.hp=maxHp(c0);c1.hp=maxHp(c1);if(BW.ko)pump(2,()=>'ko');if(!BW)break;BW.cine=null;if(ST.on)stStop0();if(!BW)break;BW.cine=null;for(const s of[0,1])Object.assign(BW.f[s],{x:s?6.4:5.2,z:s?5.4:4.4,y:0,st:'idle'});const m=c0.mv.find(q=>q.p)||c0.mv[0];try{bwFilm(id,0,{m})}catch(e){continue}pump(D.d+.3,()=>'film '+id)}
  bwThink=th;if(BW)bwEnd('run');mode='world';B=null;arena.on=false;await new Promise(r=>setTimeout(r,60))}
 performance.now=n0;draw=real;return{tot,bad}}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,bad=boot(p);r=pg.evaluate(RUN,len(sys.argv)>1);T=r['tot'];g={'fight':{},'film':{}}
    for k,q in T.items():
        z=g['film' if k.startswith('film') else 'fight']
        for x in ('n','both','one','low'):z[x]=z.get(x,0)+q[x]
        z['worst']=max(z.get('worst',0),q['worst'])
    for k,z in g.items():
        n=max(1,z.get('n',0));print(k,n,'frames; both %.1f%%, somebody %.1f%%, under ground or behind scenery %.1f%%, longest with nobody %.2fs'%(100*z.get('both',0)/n,100*z.get('one',0)/n,100*z.get('low',0)/n,z.get('worst',0)/60))
    for k,q in sorted(T.items(),key=lambda t:-(t[1]['worst']+t[1]['low']))[:14]:print('  ',k,q)
    print('errors',r['bad'],bad[:3]);b.close()
