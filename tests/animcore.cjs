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
    const out=await page.evaluate(()=>{
      const v=document.createElement('canvas'),x=v.getContext('2d');
      v.width=920;v.height=660;x.fillStyle='#101a30';x.fillRect(0,0,920,660);
      x.fillStyle='#8ef6ef';x.font='bold 20px Arial';x.fillText('CONTACT     /     Original   +   JSON     •     ten movements',24,32);
      const check=(v,label)=>{if(!v)throw Error(label)};
      let worst=0,i=0;
      for(const [n,f] of axCore.original){
        if(i>=10)break;
        for(let j=0;j<=1000;j++){
          const a=zeroPose(),b=zeroPose();f(j/1000,a);CLIPS[n](j/1000,b);
          for(const k of axCore.keys){
            if(k==='face')check(a[k]===b[k],n+' face '+j);
            else worst=Math.max(worst,Math.abs(a[k]-b[k]));
          }
        }
        const X=18+i%2*454,Y=50+Math.floor(i/2)*121;
        x.fillStyle='#1e314a';x.fillRect(X,Y,437,116);
        x.font='bold 17px Arial';x.fillStyle='#fff';x.fillText(n,X+12,Y+47);
        const t=HITP[n]||.15;
        x.fillStyle='#85dcd5';x.fillText(Math.round(t*100)+'%',X+12,Y+73);
        const c=spawn(SP[20],20,makeRng('sheet')),current=CLIPS[n];
        for(let j=0;j<2;j++){
          CLIPS[n]=j?current:f;
          const m=monModel(c),r=m.userData.rig;r.seed=0;m.rotation.y=.7;
          m.userData.tick(.4,0,true);r.play(n,700,{at:t,keep:1});m.userData.tick(.401,0,true);
          x.drawImage(snap(m,140,{y:.7,d:4.5}),X+134+j*138,Y-12);
          freeModel(m);
        }
        i++;
      }
      check(worst<.003&&i===10,'error '+worst);
      const c=axCompile({v:1,name:'unit',len:100,hit:[.4],tracks:{aR:[[0,0],[.4,2]],lA:[[0,3]]},cues:[[.4,'fx']]});
      const o=zeroPose();axSample(c,.25,o,{contact:.25,weight:.5,mask:'upper',mirror:true});
      check(o.aL===1&&!o.lA&&!o.aR,'mask/mirror/contact');
      let count=0;const play=axScene([{clip:c,start:50,role:'helper'}]);
      for(const ms of [0,51,92,92,200])play(ms,{helper:o},()=>count++);
      check(count===1,'one contact');
      return [worst,v.toDataURL().split(',')[1]];
    });
    console.log('Maximum pose difference',out[0]);assert.deepEqual(errors,[]);
    require('fs').mkdirSync('docs/proofs',{recursive:true});
    require('fs').writeFileSync('docs/proofs/engine.png',Buffer.from(out[1],'base64'));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
