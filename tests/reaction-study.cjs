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
      const cast=[5,15].map(i=>monModel(spawn(SP[i],20,makeRng('preview'))));
      const scene=new THREE.Group();scene.add(...cast);
      const actors=cast.map(rsActor);
      const v=document.createElement('canvas'),x=v.getContext('2d');
      v.width=800;v.height=440;
      const bg=x.createLinearGradient(0,0,0,440);
      bg.addColorStop(0,'#101826');bg.addColorStop(.68,'#324766');bg.addColorStop(.681,'#223249');bg.addColorStop(1,'#0e1625');
      window.renderStudy=f=>{
        actors.forEach(play=>play(f));
        x.fillStyle=bg;x.fillRect(0,0,800,440);
        x.strokeStyle='#45566d';x.beginPath();
        for(let i=-5;i<=5;i++){x.moveTo(400+i*110,300);x.lineTo(400+i*213,440)}
        for(const y of [300,325,370]){x.moveTo(0,y);x.lineTo(800,y)}x.stroke();
        x.fillStyle='#82e6d5';x.font='bold 15px Arial';x.fillText('BRAWL    /    SPARRING',24,33);
        x.fillStyle='#fff';x.textAlign='right';x.fillText('60 FPS     /     '+String(f).padStart(3,'0'),776,33);x.textAlign='left';
        for(const m of cast){
          x.fillStyle='#060c1780';x.beginPath();x.ellipse(400+m.position.x*181,354,73,12,0,0,7);x.fill();
        }
        const power=Math.max(...[74,165,258].map(t=>f>=t?Math.max(0,1-(f-t)/15):0));
        const z=1+.038*power;
        x.drawImage(snap(scene,800,{y:.735,d:10.4,up:.47}),400-400*z,220-400*z,800*z,800*z);
        for(const [t,,,kind,def] of rsBeats){
          if(f<t||f>=t+15)continue;
          x.fillStyle=def==='block'?'#87ebff':'#ffe29b';x.textAlign='center';x.fillText(def.toUpperCase(),400,403);x.textAlign='left';
        }
        for(const [beat,who,hand,kind,def] of rsBeats){
          if(def==='duck'||def==='weave')continue;
          const tick=f-beat;if(tick<0||tick>4)continue;
          x.save();x.translate(who?351:446,[191,205,247,189][kind]);x.globalAlpha=.9-tick*.2;
          for(let ray=0;ray<8;ray++){
            x.rotate(2.46);x.fillStyle=def==='block'?'#74e8ff':ray%2?'#fffcd7':'#ffbd60';
            x.beginPath();x.moveTo(4+tick*4,2);x.lineTo(16+tick*5+ray,0);x.lineTo(4+tick*4,-2);x.fill();
          }
          x.restore();
        }
        x.fillStyle='#ffd478';x.fillRect(0,436,(f+1)*800/312,4);
        return v.toDataURL('image/png').split(',')[1];
      };
    });
    for(const i of (process.argv[3]?process.argv[3].split(',').map(Number):Array.from({length:312},(_,i)=>i))){
      const data=await page.evaluate(i=>renderStudy(i),i);
      fs.writeFileSync(path.join(process.argv[2],'spar'+i+'.png'),Buffer.from(data,'base64'));
    }
    console.log(errors,await page.evaluate(()=>[window.rsError,window.rsWorst,window.rsGround]));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
