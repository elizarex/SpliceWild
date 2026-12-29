// Fire and forget during the reply. The envelope owns no input or game clock.
function pmPlay(id,k){
  if(pmPlay.stop)pmPlay.stop();
  if(typeof document==='undefined'||typeof mode==='undefined')return;
  const active=()=>!document.hidden&&(mode==='talk'||mode==='world')&&!isStill.matches;
  if(!active())return;
  const art={
    painter:['#db4769','M-5 4L2 -4L5 -1L-3 5Z M2 -4L4 -6L6 -4L5 -1'],
    court:['#db8652','M0 -6Q10 5 0 6Q-10 5 0 -6Z M-4 0L-1 2L1 -1L4 0'],
    brew:['#339087','M-6 0H6Q0 11 -6 0Z M-2 -2Q-4 -4 -2 -6 M2 -2Q0 -4 2 -6'],
    knight:['#6573c6','M-5 -5H5V0L0 6L-5 0Z M-3 -2H3 M0 -2V3'],
    fuse:['#ad5fbc','M0 0C-8 -11 -8 11 0 0C8 -11 8 11 0 0Z'],
    shop:['#b4733c','M-5 -5H5V5H-5Z M-5 -2H5 M0 -5V5']
  }[id];
  if(!art)return;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  if(!g)return;
  const emblem=new Path2D(art[1]),dir=k===1?-1:1;
  c.width=420;c.height=156;
  c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;top:11vh;left:50%;transform:translateX(-50%);width:min(580px,86vw,58vh);height:auto;pointer-events:none;z-index:12;image-rendering:pixelated';
  document.body.appendChild(c);
  let frame;
  const stop=()=>{
    cancelAnimationFrame(frame);c.remove();
    document.removeEventListener('visibilitychange',stop);
    if(pmPlay.stop===stop)pmPlay.stop=null;
  };
  pmPlay.stop=stop;
  document.addEventListener('visibilitychange',stop);
  const start=performance.now();
  function draw(now){
    const t=Math.max(0,(now-start)/1550);
    if(t>=1||!active())return stop();
    const a=Math.max(0,1-t/.38),b=Math.max(0,(t-.72)/.28);
    const x=dir*250*(b*b-a*a),y=35*Math.sin(a*5)-65*b*b;
    const hit=Math.max(0,t-.49),bounce=Math.sin(hit*52)*Math.exp(-hit*23);
    g.clearRect(0,0,420,156);
    g.save();
    g.translate(210+x,86+y+7*bounce);
    g.rotate(dir*(a*.65-b*.8+Math.sin(t*11)*.055));
    g.scale(1+.14*bounce,1-.19*bounce);
    g.fillStyle='#37283c';g.fillRect(-43,-25,86,54);
    g.fillStyle='#ffedbb';g.fillRect(-41,-23,82,48);
    g.fillStyle='#efba76';
    g.beginPath();g.moveTo(-41,-23);g.lineTo(0,7);g.lineTo(41,-23);g.fill();
    g.strokeStyle='#a0604a';g.lineWidth=1.5;g.stroke();
    g.fillStyle='#37283c';g.fillRect(-19,-5,4,hit&&hit<.08?2:7);g.fillRect(15,-5,4,hit&&hit<.08?2:7);
    g.fillStyle=art[0];g.fillRect(-5,6,10,5);
    // The stamp drops, squashes the paper and leaves a spray of perforations.
    const fall=Math.max(0,Math.min(1,(.49-t)/.17));
    g.save();g.translate(28,-11-94*fall*fall);g.rotate(dir*(.12+fall));
    g.fillStyle='#fff9e4';g.fillRect(-10,-10,20,20);
    g.fillStyle=art[0];g.fillRect(-8,-8,16,16);
    g.strokeStyle='#fff9e4';g.stroke(emblem);g.restore();
    if(hit>0&&hit<.25)for(let i=0;i<9;i++){
      const r=i*2.4,d=12+hit*144,s=4-hit*16;
      g.fillStyle=i%2?art[0]:'#ffe597';
      g.fillRect(28+Math.cos(r)*d,-11+Math.sin(r)*d+hit*hit*230,s,s);
    }
    g.restore();
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
}
