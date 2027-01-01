// NODE_PATH may point to a shared installation of three and playwright-core.
const {chromium}=require('playwright-core'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('console',m=>{if(m.type()==='error'&&/shader|webgl/i.test(m.text()))errors.push(m.text())});
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
    if(!await page.locator('script[src$="kinrig.js"]').count())
      await page.addScriptTag({path:path.join(__dirname,'../js/kinrig.js')});


    console.log(await page.evaluate(()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      const c=spawn(makeSpecies("demo")[5],20,makeRng('kinrig'));
      const make=(arms='claws',legs='paws',extra={},torso='anthro')=>monModel({...c,...pheno(c),g:null,types:c.g.type,
        ph:{...pheno(c),torso,arms,legs},...extra});
      const a=make(),b=make(),u=a.userData,r=u.rig;
      check(u.body&&u.body.geometry===b.userData.body?.geometry,'shared body');
      const geo=u.body.geometry,slots=new Set(geo.attributes.mmSlot.array);
      check(Math.max(...slots)<mmLimit,'palette overflow');
      const L={W:0,hd:0,ear:0,tu:0,tl:0};
      function draw(m,p){
        m.userData.rig.apply({...zeroPose(),...p},1,L);
        m.updateMatrixWorld(true);
        m.userData.body.onBeforeRender();
        const data=m.userData.mat.uniforms.mmPose.value;
        check(data.every(Number.isFinite),'invalid palette');
        return data.slice();
      }
      const neutral=draw(b,{}),base=draw(a,{});
      r.bdt=0;r.ikW=0;const pose={spineY:.4,shoulderR:.45,eR:1.2,eW:1,kW:1,kA:.7,y:.5,
        wristR:.45,gripR:1,footA:.4,toeA:.5};
      const posed=draw(a,pose),again=draw(a,pose);
      check(again.every((v,i)=>Math.abs(v-posed[i])<1e-5),'pose drift '+again.findIndex((v,i)=>Math.abs(v-posed[i])>1e-5));
      check(neutral.every((v,i)=>v===b.userData.mat.uniforms.mmPose.value[i]),'instance leak');
      check(Math.abs(r.armR.userData.j[0].rotation.x+1.2)<1e-5,'elbow');
      check(Math.abs(r.legA[0].userData.j[0].rotation.x-.7)<1e-5,'knee');
      for(const name of ['spine','ribs','chest','shoulderR','wristR','fingerR0','fingerR1','fingerR2','fingerR3','toeA']){
        const n=a.getObjectByName(name);
        check(n&&n.quaternion.w!==1,'inactive '+name);
      }
      for(const k of ['gripR','toeA','footA','wristR','shoulderR','spineY']){
        const test=draw(a,{[k]:.7});
        check(test.some((v,i)=>Math.abs(v-base[i])>.02),'no palette change '+k);
      }
      const short=make('fists','stumps');
      check(short.userData.rig.legA[0].userData.j.length===2,'short leg ankle');
      check(short.getObjectByName('toeA'),'short leg toe pivot');
      const shortBase=draw(short,{});
      check(draw(short,{footA:.32,toeA:.22}).some((v,i)=>Math.abs(v-shortBase[i])>.02),'short leg pose');
      check(!make('wings','hooves').getObjectByName('fingerR0'),'wing fingers');
      check(!make('mitts','hooves').getObjectByName('toeA'),'hoof toes');
      function weights(m){
        const {mmSlot:S,mmBlend:B}=m.userData.body.geometry.attributes;
        const pairs=new Set();
        for(let i=0;i<B.count;i++){
          check(B.getX(i)<mmLimit,'secondary slot overflow');
          if(B.getY(i)>0&&B.getY(i)<255)pairs.add(S.getX(i)+'/'+B.getX(i));
        }
        const first=monBuild({ ...c,...pheno(c),g:null,types:c.g.type,ph:m.userData.f });
        const base=first.geo.reduce((n,q)=>n+1+q.kids.length,0);
        check(pairs.has(base+'/'+(base+1))&&pairs.has((base+1)+'/'+(base+2)),
          'missing spine blends '+m.userData.f.torso);
        if(m.userData.ink)check(m.userData.ink.geometry.attributes.mmBlend===B,'outline weights');
        return pairs.size;
      }
      const leg=r.legA[0],toe=a.getObjectByName('toeA');
      leg.userData.w=.8;L.W=1;
      draw(a,{lA:.45,lB:-.45,spreadR:.35});
      check(toe.rotation.x<0&&a.getObjectByName('fingerR0').rotation.z!==0,'stride and splay');
      draw(a,{kW:1});
      check(toe.rotation.x===0,'authored knee overrides stride');
      L.W=0;leg.userData.w=0;
      const quad=make('none','paws',{},'quad'),brute=make('fists','hooves',{},'brute');
      check(quad.userData.rig.legA.length===2,'diagonal legs');
      for(const m of [a,quad,brute]){
        const chest=m.getObjectByName('chest');
        check(chest&&m.userData.rig.head.parent===chest,'head socket');
        draw(m,{spineY:.45,spineX:.19,shoulderR:.38,wristR:.32,gripR:.85,toeA:.28});
        check(chest.rotation.y>0,'inactive chest');
        weights(m);
      }
      const sword=make('claws','paws',{w:'gladius'}),hand=sword.userData.rig.armR.userData.j.at(-1);
      check(sword.userData.blade?.parent===hand,'weapon socket');
      draw(sword,{});
      const blade=sword.userData.blade,rest=blade.matrixWorld.clone();
      draw(sword,{twistR:.5,deviationR:.2});
      check(!blade.matrixWorld.equals(rest)&&blade.parent===hand,'weapon did not follow wrist');
      const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-3.8,3.8,2.95,-1.325,.01,30);
      cam.position.set(0,1.8,6);cam.lookAt(0,0,0);
      scene.background=new THREE.Color(0x8795a1);
      [a,quad,brute,sword].forEach((m,i)=>{
        m.position.x=[-2.95,-1.32,1.02,2.95][i];m.position.y=-m.userData.inner.position.y;m.rotation.y=i===1?1.1:-.45;scene.add(m);
      });
      R3.setSize(960,540);R3.render(scene,cam);
      window.kinPreview=R3.domElement.toDataURL();
      return {pairs:weights(a),slots:slots.size,vertices:geo.attributes.position.count};
    }));
    if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],Buffer.from(
      await page.evaluate(()=>kinPreview.split(',')[1]),'base64'));
    if(errors.length)throw Error(errors.join(', '));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
