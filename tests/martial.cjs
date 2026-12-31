// Reproducible render comparison in an isolated browser.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'no-preference'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    const wait=fn=>page.waitForFunction(fn,null,{timeout:150000});
    await wait(()=>!!S&&mode==='talk');await page.evaluate(()=>{S.text='instant'});
    await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
    page.on('pageerror',e=>console.log(e.message));
    await page.setViewportSize({width:864,height:486});
    await page.evaluate(()=>{
      S.party=[spawn(SP[5],30,makeRng('select5'))];S.bmode='brawl';S.mute=true;
      startBattle(S.party,[spawn(SP[15],30,makeRng('select15'))],{trainer:1,foeName:'Sparring',biome:'meadow'});
    });
    await wait(()=>BW&&BW.wait<=0);
    console.log(await page.evaluate(()=>{
      const seen=new Set(),poses=new Set(),f=BW.f[0],o=BW.f[1],r=rigOf(0);
      const scene=stage.scene;
      for(const cup of [true,false]){
        const court=new THREE.Scene();
        court.userData.scenery=new THREE.Group();
        bwCourt(court,'meadow',cup);
        const q={x:30,z:40};bwWall(q);
        if(Math.abs(Math.hypot(q.x,q.z)-(cup?11:9.6))>1e-5)throw Error('wall');
        for(const asp of [1,4/3,16/9]){
          if(bwDistance(BWR*2,asp,0,1)*asp*Math.tan(21*Math.PI/180)<BWR+1)throw Error('camera');
        }
      }
      bwCourt(scene,arena.biome,arena.stadium);
      if(BWR!==9.6||Math.abs(scene.userData.scenery.scale.x-1.5)>1e-6)throw Error('meadow scale');
      const d=bwFace(f,o);
      for(const [n,lines] of Object.entries(mtLines))for(const [j,line] of lines.entries()){
        const dir=[0,-1,1][j];
        f.in.mx=dir*Math.cos(d);f.in.mz=-dir*Math.sin(d);
        const id=bwStyle(0,n);
        if(id!=='mt'+line[0].replaceAll(' ',''))throw Error('routing '+id+' '+n);
        seen.add(id);
        if(line[0]==='Side thrust'||line[0]==='Needle jab'){
          const a=zeroPose(),b=zeroPose(),hit=HITP[id];
          CLIPS[id](hit,a,r);CLIPS[id](hit+(1-hit)*.32,b,r);
          if(line[0]==='Side thrust'&&(a.kA<.5||a.footA>-.18||a.s>-.07))throw Error('support leg');
          if(line[0]==='Side thrust'&&b.kB-a.kB<.4)throw Error('kick failed to fold');
          if(line[0]==='Needle jab'&&b.aR-a.aR<.25)throw Error('jab failed to retract');
        }
        for(const t of [0,HITP[id]*.4,HITP[id],.65,1]){
          const pose=zeroPose();CLIPS[id](t,pose,r);
          if(Object.values(pose).some(x=>typeof x==='number'&&!Number.isFinite(x)))throw Error('bad pose '+id);
          if(t===HITP[id])poses.add(JSON.stringify(pose));
        }
      }
      if(seen.size!==30||poses.size!==30)throw Error('missing movement');
      Object.assign(f.in,{mx:0,mz:0});
      return [seen.size,poses.size,mode,r.gait,rigOf(1).gait];
    }));
    if(!process.argv[2]){
      await page.evaluate(()=>{
        const f=BW.f[0],r=rigOf(0);
        for(const n of ['l1','rush','h']){
          bwAttack(f,n,true);
          const c=r.clip,a=f.atk;
          f.t=a.contact=a.u+.012;f.hit=1;
          bwPose(0,r);
          if(Math.abs((arena.clock-c.s)/c.d-HITP[c.n])>1e-6||HITP[c.n]<1/7)throw Error('contact '+n);
          f.t=(a.contact+a.u+a.a+a.r)/2;bwPose(0,r);
          if(Math.abs((arena.clock-c.s)/c.d-(1+HITP[c.n])/2)>1e-6)throw Error('recovery '+n);
        }
        f.atk=null;f.st='idle';f.t=f.vx=f.vz=f.hit=0;r.stop();
        bwThink=()=>{};
        const [a,b]=BW.f;
        Object.assign(a,{x:-BWR,z:0,st:'idle',dcd:0,face:PI/2});
        Object.assign(b,{x:BWR,z:0,st:'idle'});
        BW.ca=BW.cx=BW.cz=0;BW.cd=bwDistance(2*BWR,lowW/lowH,0,1);
        BW.props.forEach(p=>p.dead=1);
        bwPress(a,'dash');
        for(let i=0;i<12;i++)bwTick(1/60);
        if(a.x<=-BWR+1||a.x>0)throw Error('dash '+a.x);
        console.log(a.x);
        a.x=-BWR;b.x=BWR;
        a.vx=a.vz=b.vx=b.vz=0;
        BW.pause=true;
      });
      await page.waitForTimeout(800);
      if(process.env.COURT_FILE)await page.screenshot({path:process.env.COURT_FILE});
    }
    if(process.argv[2]){
      // Script fighter inputs for a repeatable capture. Use the game's actual tick, renderer and damage.
      await page.evaluate(()=>{
        const drawFrame=drawBrawl;drawBrawl=()=>{};
        bwThink=()=>{};
        const [p,q]=BW.f;
        p.x=-.93;q.x=.93;BW.ca=0;BW.cx=0;BW.cz=0;
        B.b.a(0).sp=40;p.z=q.z=0;
        p.face=bwFace(p,q);q.face=bwFace(q,p);
        const start=performance.now();
        const actions={14:[0,'l1'],30:[0,'l2'],49:[0,'l3'],89:[1,'h'],145:[1,'l1'],161:[1,'l2'],179:[1,'l3'],210:[0,'h']};
        const log=[];
        window.runExchange=k=>{
          if(!BW)return null;
          if(k===92)log.push(['duck',Fightcraft.press(p,'duck')]);
          if(k===181)log.push(['counter',Fightcraft.press(p,'counter')]);
          if(actions[k]){
            const [s,n]=actions[k],f=BW.f[s];
            if(!s)bwPress(f,n==='h'?'x':'z');
            else if(bwCan(f)||f.st==='atk')bwAttack(f,n,true);
            log.push([k,f.st,rigOf(s).clip?.n,p.st,q.st]);
          }
          drawFrame(start+k*1000/60,1/60);
          return k===239?[log,B.b.a(0).c.hp,B.b.a(1).c.hp]:true;
        };
      });
      for(let i=0;i<80;i++){
        const r=await page.evaluate(i=>{runExchange(i*3);runExchange(i*3+1);return runExchange(i*3+2)},i);
        if(!r)break;
        if(i===79)console.log(JSON.stringify(r));
        await page.screenshot({path:path.join(process.argv[2],'match'+i+'.jpg'),timeout:60000,quality:90,type:'jpeg'});
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
