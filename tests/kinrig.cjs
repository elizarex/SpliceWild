// NODE_PATH may point to a shared installation of three and playwright-core.
const {chromium}=require('playwright-core'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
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
      const make=(arms='claws',legs='paws',extra={})=>monModel({...c,...pheno(c),g:null,types:c.g.type,
        ph:{...pheno(c),torso:'anthro',arms,legs},...extra});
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
      for(const name of ['spine','shoulderR','fingerR0','fingerR1','fingerR2','fingerR3','toeA']){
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
      return {slots:slots.size,vertices:geo.attributes.position.count};
    }));
    if(errors.length)throw Error(errors.join(', '));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
