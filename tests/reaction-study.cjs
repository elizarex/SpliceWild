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
      const v=document.createElement('canvas'),x=v.getContext('2d');
      v.width=800;v.height=440;
      let time,zone,weight;
      CLIPS.rsStudy=(p,o,r)=>rsPose(time,zone,weight,o,r);
      cast.forEach((m,i)=>{
        const r=m.userData.rig;
        m.rotation.y=i?-1.24:1.24;r.rsFour=!!i;
        if(m.userData.aura)m.userData.aura.visible=false;
        r.play('rsStudy',60000,{keep:1});
      });
      const bg=x.createLinearGradient(0,0,0,440);
      bg.addColorStop(0,'#10182b');bg.addColorStop(.68,'#324766');bg.addColorStop(.681,'#223249');bg.addColorStop(1,'#0e1625');
      window.renderStudy=(j,k)=>{
        zone=['High','Middle','Low','Air','Wall','Floor'][j];weight=[0,1,2,2,2,2][j];time=(k-16)/48;
        const side=j%2,hold=[4,7,11][weight]/60,u=Math.max(0,time-hold);
        const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
        const attack=ease((time+.19)/.19)*(1-ease(u/.42));
        const kick=ease((time-.044)/.102)*(1-ease((u-.2)/.61));
        x.fillStyle=bg;x.fillRect(0,0,800,440);
        x.strokeStyle='#45566d';x.beginPath();
        for(let i=-5;i<=5;i++){x.moveTo(400+i*110,300);x.lineTo(400+i*213,440)}
        for(const y of [300,325,370]){x.moveTo(0,y);x.lineTo(800,y)}
        x.stroke();
        if(zone==='Wall'){
          x.fillStyle='#41536b';x.fillRect(735,48,86,308);
          x.fillStyle='#647995';x.fillRect(735,48,4,308);
          x.fillStyle='#263649';for(let y=70;y<350;y+=44)x.fillRect(739,y,82,3);
        }
        x.fillStyle='#82e6d5';x.font='bold 15px Arial';x.fillText('BRAWL    /    MOTION TEST     0'+(j+1),24,33);
        x.fillStyle='#fff';x.textAlign='right';x.fillText(zone.toUpperCase()+'    /    '+['LIGHT','MEDIUM','HEAVY'][weight],776,33);x.textAlign='left';
        for(const i of [side,1-side]){
          const m=cast[i],r=m.userData.rig;
          r.rsAttack=i===side;r.rsEar=0;
          m.userData.tick(1+(j*72+k)/48,0,true);
          if(r.ears)r.ears.rotation.x+=r.rsEar;
          m.position.y=0;m.updateMatrixWorld(true);
          const h=new THREE.Box3(),pt=new THREE.Vector3();
          m.traverseVisible(obj=>{const pos=obj.geometry?.attributes.position;if(pos&&!obj.userData.aura)for(let n=0;n<pos.count;n++)h.expandByPoint(pt.fromBufferAttribute(pos,n).applyMatrix4(obj.matrixWorld))});
          m.position.y=-h.min.y;
          if(!j&&!k)m.userData.dist=Math.max(h.max.y-h.min.y,h.max.x-h.min.x)*3.92;
          const d=m.userData.dist;
          const lift=r.rsAttack?(i?(zone==="Air"?28:5):0)*attack:zone==='Air'?111*Math.max(0,1-((u-.21)/.21)**2):0;
          const cx=400+(i?1:-1)*(174-(r.rsAttack?attack*([209,222,216,259,226,269][j]):-kick*(zone==="Wall"?36:48)));
          x.fillStyle='#0a122197';x.beginPath();x.ellipse(cx,353,79-lift*.24,11,0,0,7);x.fill();
          const frame=snap(m,380,{y:d*.125,d,up:.1});
          const pixels=frame.getContext('2d').getImageData(0,0,380,380).data;
          let bottom=379;
          outer:for(;bottom>0;bottom--)for(let col=0;col<380;col++){
            if(pixels[4*(bottom*380+col)+3]>160)break outer;
          }
          x.drawImage(frame,cx-190,353-bottom-lift);
        }
        if(time>=0&&time<.09){
          const cx=side?276:504,cy=[227,252,280,252,243,255][j];
          x.save();x.translate(cx,cy);x.globalAlpha=1-time/.09;
          for(let q=0;q<9;q++){
            x.rotate(2.79);x.fillStyle=q%2?'#fffbd4':'#ffc163';
            x.beginPath();x.moveTo(3,-4);x.lineTo(18+q*3+time*220,0);x.lineTo(3,4);x.fill();
          }x.restore();
        }
        x.fillStyle='#ffd478';x.fillRect(0,436,(k+1)*800/72,4);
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
