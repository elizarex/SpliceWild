// A cosmetic tunnel between the team sheet and the arena. Never gates battle input.
function atFlyThrough(style){
  if(cbCalm()||document.hidden||document.getElementById('atFlight'))return;
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
  if(!ctx)return;
  cv.id='atFlight';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:10000;pointer-events:none';
  const w=cv.width=Math.min(1440,innerWidth),h=cv.height=Math.round(w*innerHeight/innerWidth);
  const gold=style==='strikers',color=gold?'255,175,54':'59,245,232';
  const tile=(x,y)=>{ctx.lineTo(x*w*.5,y*h*.5)};
  function paint(t){
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(w*.5,h*.5);
    const wash=ctx.createRadialGradient(0,0,0,0,0,w*.62);
    wash.addColorStop(0,'#050e26');wash.addColorStop(.6,'#062548');wash.addColorStop(1,'#07132a');
    ctx.fillStyle=wash;ctx.fillRect(-w/2,-h/2,w,h);
    const depth=Math.pow(t,1.6)*6;
    ctx.lineWidth=1.5;
    for(let n=0;n<17;n++){
      const a=Math.pow(1.34,n-15+depth%1),b=a*1.34;
      if(a>1.1)break;
      for(let j=-7;j<7;j++){
        const s=j/7,e=(j+1)/7;
        for(let k=0;k<4;k++){
          const sign=k%2?1:-1;
          const edge=(r,x)=>k<2?tile(r*sign,r*x):tile(r*x,r*sign);
          ctx.beginPath();edge(a,s);edge(a,e);edge(b,e);edge(b,s);ctx.closePath();
          const lit=(n-Math.floor(depth)+j+42)%5===0;
          ctx.fillStyle='rgba('+(k<2?color:'65,138,255')+','+Math.min(.9,a*(lit?1.8:.72))+')';
          ctx.fill();ctx.strokeStyle='#001228';ctx.stroke();
        }
      }
    }
    ctx.scale(.34+t*1.6,.34+t*1.6);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='italic 1000 '+Math.round(Math.min(h*.24,w*.14))+'px Arial';
    ctx.strokeStyle='#040e24';ctx.lineWidth=12;
    ctx.strokeText(style.toUpperCase(),0,0);
    ctx.fillStyle='rgb('+color+')';ctx.fillText(style.toUpperCase(),0,0);
    ctx.fillStyle='white';ctx.fillText(style.toUpperCase(),0,-5);
    cv.style.opacity=Math.min(1,t*10,(1-t)*3.5);
  }
  document.body.append(cv);
  const start=performance.now();
  function frame(now){
    const t=Math.max(0,(now-start)/570);
    if(t>=1||cbCalm()||document.hidden||!cv.isConnected){cv.remove();return}
    paint(t);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
document.addEventListener('click',e=>{
  const button=e.target.closest?.('dialog.tf-setup .tf-start');
  if(!button||button.disabled)return;
  const choice=button.closest('dialog').querySelector('[data-tf="style-strikers"][aria-pressed="true"]');
  atFlyThrough(choice?'strikers':'tag');
},true);
