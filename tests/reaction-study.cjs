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
    const fs=require('fs');
    await page.addScriptTag({path:path.join(__dirname,'reaction-pose.js')});
    await page.evaluate(()=>{
      const cast=[20,7].map(i=>monModel(spawn(SP[i],20,makeRng('preview'))));
      cast.push(personModel(HERO,1));
      const v=document.createElement('canvas'),x=v.getContext('2d');
      v.width=720;v.height=316;
      let time=0,zone,weight;
      CLIPS.rsStudy=(p,o,r)=>rsPose(time,zone,weight,o,r);
      cast.forEach(m=>{m.rotation.y=.79;if(m.userData.rig.person)m.userData.rig.head.scale.setScalar(.88);m.userData.rig.play('rsStudy',60000,{keep:1})});
      window.renderStudy=(j,k)=>{
        zone=['High','Middle','Low','Air','Wall','Floor'][j];weight=[0,1,2,2,2,2][j];time=(k-12)/48;
        x.fillStyle='#101826';x.fillRect(0,0,720,316);
        x.fillStyle='#75efcd';x.font='bold 16px Arial';x.fillText('SPLICEWILD    /    REACTION STUDY',18,27);
        x.fillStyle='#fff';x.fillText(zone+'   ·   '+['Light','Medium','Heavy'][weight],515,27);
        x.fillStyle='#263955';x.fillRect(0,239,720,1);
        cast.forEach((m,i)=>{
          const r=m.userData.rig;
          m.userData.tick(1+(j*72+k)/48,0,true);
          if(m.userData.aura)m.userData.aura.visible=false;
          m.position.y=0;m.updateMatrixWorld(true);
          const h=new THREE.Box3(),pt=new THREE.Vector3();
          m.traverseVisible(obj=>{const pos=obj.geometry?.attributes.position;if(pos)for(let n=0;n<pos.count;n++)h.expandByPoint(pt.fromBufferAttribute(pos,n).applyMatrix4(obj.matrixWorld))});
          m.position.y=-h.min.y+(zone==='Air'?.36*Math.max(0,1-((time-.45)/.26)**2):0);
          if(!k)m.userData.dist=Math.max(1.15,h.max.y-h.min.y,h.max.x-h.min.x)*4.35;
          const d=m.userData.dist;
          x.fillStyle='#080f1b';x.beginPath();x.ellipse(120+i*240,236,54,8,0,0,7);x.fill();
          x.drawImage(snap(m,240,{y:d*.134,d,up:.12}),i*240,43);
          x.fillStyle='#e6edff';x.textAlign='center';x.fillText(i===2?'Trainer':['01   /   Biped','02   /   Quadruped'][i],120+i*240,290);x.textAlign='left';
        });
        x.fillStyle='#ffd478';x.fillRect(0,311,(k+1)*10,5);
        return v.toDataURL('image/png').split(',')[1]
      }
    });
    for(let i=0;i<432;i++){
      const data=await page.evaluate(i=>renderStudy(Math.floor(i/72),i%72),i);
      fs.writeFileSync(path.join(process.argv[2],i+'.png'),Buffer.from(data,'base64'));
    }
    console.log(errors);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
