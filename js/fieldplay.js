/* Short action interludes. Rules share a fixed playfield, controls and a single animation loop.
   Nothing uses the world's random streams. Esc always returns the challenge unfinished. */
const ixGames=[
 ['Lantern Run','Jump the broken boards. Space to jump.','run',6],
 ['Low Water','Jump logs. Hold Down to duck the high ropes.','run',7],
 ['Gull Patrol','Move left and right. Catch the falling parcels.','catch',7],
 ['Hot Coals','Catch gold and avoid hot coals.','catch',6],
 ['Breakwater','Keep the pearl up with your paddle.','paddle',6],
 ['Glass Ceiling','Break the gold panes with the bouncing ball.','paddle',4],
 ['Night Watch','Move and fire upwards with Space.','shoot',7],
 ['Spore Storm','Shoot the drifting spores. Dodge the red rain.','shoot',6],
 ['Spare Bell','Tap Space when a bell reaches the line.','beat',6],
 ['Two Hands','Hit the line with Left for blue or Right for gold.','beat',7],
 ['Slipstream','Steer through the moving gates.','race',6],
 ['Ice Cart','Steer on ice. Stop inside each gold circle.','race',6],
 ['Signal Box','Click the lit relay before it goes dark.','aim',8],
 ['False Stars','Click gold signals. Red decoys cost a point.','aim',8],
 ['Keep Away','Move freely. Collect lights and avoid the sentry.','chase',6],
 ['Crossfire','Grab the gold. Carry it back to the blue base.','chase',6],
 ['Tide Lift','Tap Space to stay up. Fly between rocks.','fly',5],
 ['Gust Front','Hold Space for thrust. Land slowly on gold pads.','fly',5],
 ['Last Wicket','Swing with Space as the ball crosses the circle.','bat',5],
 ['Spin Bowler','Move up and down to block the bouncing ball.','bat',6]
];
function ixArcade(id){
  const [title,hint,game,goal]=ixGames[id],hard=id%2,r=makeRng('field-game'+id);
  const cv=el('canvas',{width:760,height:400}),g=cv.getContext('2d'),count=el('b');
  const root=el('dialog.ix-arcade',el('header',el('strong',title),count),cv,el('p',hint),
    el('button',{onclick:()=>end(false)},'Leave challenge'));
  const prior=mode;mode='talk';
  const held=new Set(),tap=new Set(),gold='#ffda57',red='#ff5964',cyan='#5ce9df',white='#fff5d2';
  const random=(a,b)=>a+r()*(b-a);
  const disk=(x,y,d,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,d,0,PI*2);g.fill()};
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const ring=(x,y,d,col)=>{g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.arc(x,y,d,0,PI*2);g.stroke()};
  let score=0,t=0,at=0,tick=0,last=0,frame=0,ready=false,ended=false,resolve;
  let x=370,y=220,vy=0,vx=0,bx=410,by=100,dx=195,dy=238,grace=0,shot=0;
  const pool=[],blocks=Array.from({length:9},(_,i)=>({x:16+82*i,y:30,hp:true}));
  const target=()=>({x:random(64,695),y:random(58,337)});
  let lamp=target(),decoy=target();
  const earn=(n=1)=>{score=Math.max(0,score+n);snd(n>0?'chime':'miss')};
  const end=won=>{
    if(ended)return;ended=true;cancelAnimationFrame(frame);
    removeEventListener('keydown',key,true);removeEventListener('keyup',key,true);removeEventListener('blur',blur);
    root.close();root.remove();keys.clear();mode=prior;resolve(won);
  };
  const blur=()=>{held.clear();tap.clear();ready=false;last=0};
  const key=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end(false);return}
    if(e.key==='Tab'||e.key==='Enter'&&document.activeElement===root.querySelector('button'))return;
    e.stopImmediatePropagation();e.preventDefault();
    const k=e.key.toLowerCase();
    if(e.type==='keyup')held.delete(k);
    else if(!e.repeat){if(ready)tap.add(k);ready=true;held.add(k)}
  };
  cv.onpointerdown=e=>{
    ready=true;tap.add(' ');
    if(game!=='aim')return;
    const p=cv.getBoundingClientRect(),px=(e.clientX-p.left)*760/p.width,py=(e.clientY-p.top)*400/p.height;
    if(Math.hypot(px-lamp.x,py-lamp.y)<36){earn();lamp=target();at=t+1.35}
    else if(hard&&Math.hypot(px-decoy.x,py-decoy.y)<36)earn(-1);
  };
  const run=now=>{
    if(ended)return;
    const dt=ready&&last?Math.min(.055,(now-last)/1000):0;last=now;t+=dt;grace-=dt;
    const down=(k,l)=>Number(held.has(k)||held.has(l)),axis=down('d','arrowright')-down('a','arrowleft'),vertical=down('s','arrowdown')-down('w','arrowup');
    const fire=tap.has(' '),pulse=t>=at;
    rect(0,0,760,400,'#101e39');
    for(let i=0;i<30;i++)disk((i*131+760-t*15%760)%760,22+i*79%360,2,'#28456a');
    if(['shoot','paddle','catch','chase'].includes(game))x=clamp(x+axis*dt*425,23,737);
    if(id===11){
      vx=(vx+axis*dt*840)*Math.exp(-dt*2.1);vy=(vy+vertical*dt*840)*Math.exp(-dt*2.1);
      x=clamp(x+vx*dt,14,746);y=clamp(y+vy*dt,14,386);
      ring(lamp.x,lamp.y,54,gold);disk(x,y,14,cyan);
      if(Math.hypot(x-lamp.x,y-lamp.y)<49&&Math.hypot(vx,vy)<84){earn();lamp=target()}
    }else if(id===15){
      y=clamp(y+vertical*dt*365,18,382);
      rect(0,145,76,110,cyan);if(!tick)disk(lamp.x,lamp.y,16,gold);
      if(!tick&&Math.hypot(x-lamp.x,y-lamp.y)<35)tick=1;
      disk(x,y,18,tick?gold:white);
      for(let i=0;i<2;i++){
        const u=195+i*270,v=200+162*Math.sin(3*t+i);
        disk(u,v,21,red);
        if(tick&&Math.hypot(u-x,v-y)<39){tick=0;snd('miss')}
      }
      if(tick&&x<76&&Math.abs(y-200)<55){earn();tick=0;lamp={x:random(520,700),y:random(45,355)}}
    }else if(id===17){
      x=clamp(x+axis*270*dt,14,746);vy=clamp(vy+dt*(held.has(' ')?-345:210),-240,325);
      y=Math.max(18,y+vy*dt);if(y===18)vy=0;
      rect(lamp.x-68,350,136,12,gold);disk(x,y,14,vy>136?red:cyan);
      if(held.has(' '))disk(x,y+20,7,gold);
      if(y>=336){
        if(Math.abs(x-lamp.x)<=68&&vy<=136){earn();lamp=target()}else snd('miss');
        vy=0;y=55;
      }
    }else if(id===19){
      y=clamp(y+vertical*dt*400,60,340);rect(30,y-60,16,120,cyan);
      bx+=dx*dt;by+=dy*dt;
      if(by<14||by>386){dy*=-1;by=clamp(by,14,386)}
      if(bx>=744)dx=-410;
      if(bx<=58&&dx<0){
        if(Math.abs(by-y)<70){earn();dy=clamp((by-y)*6,-340,340)}else snd('miss');
        dx=410;
      }
      disk(bx,by,14,gold);
    }else if(game==='run'){
      if(fire&&y>=319)vy=-575;
      vy+=1350*dt;y=Math.min(320,y+vy*dt);if(y===320)vy=0;
      if(pulse){pool.push({x:790,y:hard&&tick++%2?265:309});at=t+1.42}
      rect(0,340,760,6,cyan);const crouch=vertical>0&&y===320;
      rect(98,y-(crouch?4:45),32,crouch?22:64,gold);
      for(const p of pool){p.x-=dt*320;rect(p.x,p.y,42,30,red);
        if(!p.out&&p.x<128&&p.x>58&&y+18>p.y&&y-(crouch?4:45)<p.y+30){p.out=true;snd('miss')}
        if(!p.out&&p.x<=58){earn();p.out=true}}
    }else if(game==='catch'||game==='shoot'){
      const gun=game==='shoot';
      if(pulse){pool.push({x:random(65,695),y:-15,hot:hard&&tick++%4===2,v:random(105,170)});at=t+(gun?.62:.84)}
      if(gun&&held.has(' ')&&t>shot){pool.push({x,y:341,v:-550,bullet:true});shot=t+.16}
      rect(x-36,345,72,16,cyan);if(gun)rect(x-6,327,12,24,cyan);
      for(const p of pool){if(p.out)continue;p.y+=p.v*dt;
        if(p.bullet){disk(p.x,p.y,5,white);if(p.y<0)p.out=true;continue}
        if(gun&&hard)p.x+=Math.sin(p.y*.03)*80*dt;
        disk(p.x,p.y,17,p.hot?red:gold);
        if(gun&&!p.hot){const hit=pool.find(z=>z.bullet&&!z.out&&Math.hypot(z.x-p.x,z.y-p.y)<25);
          if(hit){hit.out=p.out=true;earn()}}
        if(!p.out&&p.y>331&&p.y<364&&Math.abs(p.x-x)<51){if(p.hot)earn(-1);else if(!gun)earn();p.out=true}
        if(p.y>420)p.out=true;
      }
    }else if(game==='paddle'){
      bx+=dx*dt;by+=dy*dt;if(bx<12||bx>748){dx*=-1;bx=clamp(bx,12,748)}
      if(by<12)dy=Math.abs(dy);
      if(hard)for(const b of blocks)if(b.hp){rect(b.x,b.y,70,28,gold);
        if(by<70&&by>20&&bx>b.x-6&&bx<b.x+76){b.hp=false;dy=Math.abs(dy);earn()}}
      if(dy>0&&by>=335&&by<356&&Math.abs(bx-x)<79){dy=-310;dx=clamp((bx-x)*5,-310,310);if(!hard)earn()}
      if(by>414){bx=380;by=136;dy=265;dx=random(-210,210);snd('miss')}
      rect(x-72,350,144,14,cyan);disk(bx,by,12,white);
    }else if(game==='beat'||game==='bat'){
      const bat=game==='bat',line=bat?150:185;
      if(pulse){pool.push({x:785,y:bat?255:185,left:r()<.5,v:bat&&hard?random(290,560):335});at=t+(bat?2.15:.94)}
      if(bat){ring(150,255,62,cyan);rect(81,270,fire?115:20,fire?13:62,gold)}
      else rect(line-3,55,6,285,white);
      for(const p of pool){if(p.out)continue;p.x-=p.v*dt;
        disk(p.x,p.y,22,bat?white:hard&&p.left?cyan:gold);
        if(!bat&&hard){g.fillStyle='#14243a';g.fillText(p.left?'L':'R',p.x-8,p.y+8)}
        if(Math.abs(p.x-line)<62&&(bat||!hard?fire:tap.has(p.left?'arrowleft':'arrowright'))){earn();p.out=true}
        if(p.x<line-65)p.out=true;
      }
    }else if(game==='race'||game==='fly'){
      const fly=game==='fly';
      if(fly){if(fire)vy=-225;vy+=550*dt;y=clamp(y+vy*dt,16,384);if(y===384||y===16)vy=0;disk(145,y,16,cyan)}
      else{vx+=(axis*440-vx)*Math.min(1,dt*(hard?4:20));x=clamp(x+vx*dt,16,744);rect(x-17,306,34,49,cyan)}
      if(pulse){pool.push({x:random(fly?110:150,fly?290:610),y:fly?780:-20});at=t+(fly?1.65:1.36)}
      for(const p of pool){p.y+=dt*(fly?-265:200);
        const centre=p.x+(fly&&hard?Math.sin(t*3)*38:0),gap=fly?100:122;
        if(fly){rect(p.y,0,22,centre-gap,red);rect(p.y,centre+gap,22,410,red)}
        else{rect(0,p.y,centre-gap,18,red);rect(centre+gap,p.y,760,18,red)}
        if(!p.out&&(fly?p.y<=145:p.y>=330)){p.out=true;if(Math.abs(centre-(fly?y:x))<gap-13)earn();else snd('miss')}
      }
    }else if(game==='aim'){
      if(pulse){lamp=target();decoy=target();at=t+1.25}
      if(hard)disk(decoy.x,decoy.y,31,red);disk(lamp.x,lamp.y,31,gold);ring(lamp.x,lamp.y,36+14*(at-t),white);
    }else{
      y=clamp(y+vertical*dt*380,20,380);
      if(grace<=0||Math.floor(t*10)%2)disk(x,y,18,cyan);
      disk(lamp.x,lamp.y,19,gold);
      if(Math.hypot(x-lamp.x,y-lamp.y)<38){earn();lamp=target()}
      for(let j=0;j<=hard;j++){
        const u=380+Math.sin(t*2+j*4)*300,v=200+Math.cos(t*3+j)*150;
        disk(u,v,22,red);if(grace<=0&&Math.hypot(x-u,y-v)<40){earn(-1);grace=1.15}
      }
    }
    tap.clear();count.textContent=score+' / '+goal+'   •   '+Math.ceil(40-t)+'s';
    if(!ready){rect(0,145,760,100,'#0a1429ed');g.fillStyle=white;g.fillText('Space or click to begin   /   Arrows or WASD',130,205)}
    if(score>=goal||t>=40)return end(score>=goal);
    frame=requestAnimationFrame(run);
  };
  return new Promise(r=>{
    resolve=r;document.body.append(root);root.showModal();cv.tabIndex=0;cv.focus();g.font='bold 22px Arial';
    addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('blur',blur);run(performance.now());
  });
}
