// Two matched inserts. The hole missing from the first ticket is punched
// on the second. No clock runs behind a hidden tab.
async function exTicket(leader,home){
  const v=document.createElement('canvas'),g=v.getContext('2d'),still=isStill.matches;
  const face=pic(leader,300),name=nameOf(leader);
  v.width=1280;v.height=720;
  v.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:black;z-index:99999;cursor:pointer';
  v.setAttribute('aria-label',home?'A window ticket for '+name:'Six one-way tickets. The punch falls silent.');
  document.body.append(v);
  try{
    await new Promise((resolve,reject)=>{
      let elapsed=0,last=performance.now(),id,beat=0;
      const end=err=>{cancelAnimationFrame(id);window.removeEventListener('keydown',key,true);err?reject(err):resolve()};
      function key(e){if(e.key==='Escape'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)end()}}
      window.addEventListener('keydown',key,true);v.onclick=()=>end();
      const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
      const label=(s,x,y,size,c)=>{g.font='900 '+size+'px Arial';g.fillStyle=c;g.fillText(s,x,y,610)};
      function frame(now){
        try{
          if(!document.hidden)elapsed+=Math.min(80,now-last);
          last=now;
          const t=elapsed/1000,u=still?0:t;
          if(t>(home?4.4:3.7))return end();
          const sky=g.createLinearGradient(0,0,0,500);
          sky.addColorStop(0,home?'#499bcc':'#1e464c');sky.addColorStop(1,home?'#ffdf86':'#a6a563');
          block(0,0,1280,720,sky);
          for(let i=0;i<24;i++){
            const x=(i*103+u*176)%1600-180,h=60+(i*83)%158;
            block(x,415-h,102,h,home?'#56777c':'#22393a');
            for(let j=0;j<4;j++)block(x+j*22,438-h,10,12,'#ffda7e');
          }
          block(0,405,1280,320,'#342027');block(0,406,1280,21,'#bc8864');
          block(1050,0,55,420,'#231f2b');
          const bar=still?900:((u*1220+470)%1800)-300;
          block(bar,0,86,406,'#10151b');
          g.save();
          const wide=home&&t>=1.48;
          if(wide){
            block(770,365,435,330,'#712d30');block(778,375,417,14,'#d89552');
            g.drawImage(face,733,112+Math.sin(u*4)*4,500,500);
          }
          g.translate(wide?406:610,wide?417:353);
          const z=wide?.75:1.28+u*.025;
          g.scale(z,z);g.rotate(wide?-.1:.085);
          for(let i=home?0:5;i>=0;i--){
            block(-315+i*16,-140-i*11,626,279,'#231b1b');
            block(-313+i*16,-138-i*11,622,274,i?'#ceb477':'#ffe9ad');
          }
          block(-313,-138,622,54,'#a53a28');
          label('ISLAND RAILWAY',-285,-96,34,'#fff1be');
          label(home?name:'SIX ADULTS',-280,-12,54,'#271f29');
          label(home?'WINDOW   /   01':'ONE WAY   /   NO RETURN',-278,49,29,'#7c3020');
          for(let i=0;i<44;i++)block(-277+i*8,73,i%3+2,36,'#492c27');
          const marks=home?1:Math.min(2,Math.floor(t/.56));
          if(marks>beat){snd('lock');beat=marks}
          for(let j=0;j<marks;j++){
            g.beginPath();g.arc(254,83-j*56,17,0,2*Math.PI);g.fillStyle='#291922';g.fill();
          }
          if(!home){
            const y=still?12:t<1.4?75*Math.abs(Math.sin(t*Math.PI/.56))-90+56*Math.max(0,t/.56-1):12;
            block(216,-225-y,85,220,'#232531');block(230,-225-y,12,206,'#879596');
            if(t>1.46)block(-317,-140,630,280,'#10212c72');
          }
          g.restore();
          block(0,0,1280,67,'black');block(0,622,1280,98,'black');
          if(t>1.48){
            const line=home?'“Take mine. Best view on the train.”':'“Loam? You missed one.”';
            label(line,70,680,32,'#fff6de');
          }
          label('ESC   SKIP',1120,680,18,'#afbbc9');
          id=requestAnimationFrame(frame);
        }catch(err){end(err)}
      }
      id=requestAnimationFrame(frame);
    });
  }finally{v.remove()}
}
