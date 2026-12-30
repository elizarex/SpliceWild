/* A self-contained encounter. The journey owns mode, music and rewards. */
async function exFPS(leader){
  const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.035,90);
  const root=document.createElement('div'),hud=document.createElement('canvas'),ctx=hud.getContext('2d');
  root.style.cssText='position:fixed;inset:0;z-index:2147483646;touch-action:none;user-select:none;cursor:none;overflow:hidden';
  hud.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  root.append(hud);
  const events=new AbortController(),listen=(o,k,f)=>o.addEventListener(k,f,{signal:events.signal,passive:false,capture:true});
  const owned=new Set(),own=o=>{owned.add(o);return o},held=new Set(),fingers=new Map();
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),V=T.Vector3,pi=Math.PI;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const mate=typeof leader==='string'?leader:leader?.sp!=null?nameOf(leader):leader?.n||leader?.name||'Partner';
  const savedWorld=drawWorld,savedRoom=drawRoom,quiet=()=>{};
  let frame,settle,ended=false;
  try{
    const cube=own(new T.BoxGeometry(1,1,1)),palette=new Map();
    function material(col){
      if(!palette.has(col))palette.set(col,own(new T.MeshLambertMaterial({color:col})));
      return palette.get(col);
    }
    function group(parent,x=0,y=0,z=0){
      const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
    }
    function box(g,x,y,z,w,h,d,c){
      const m=new T.Mesh(cube,typeof c==='number'?material(c):c);
      m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
    }
    // Normalise the shared gun's length without altering its authored pivot or materials.
    function weapon(host,id,length){
      const m=exGun(id),bounds=new T.Box3().setFromObject(m),size=bounds.getSize(new V());
      const mount=group(host),k=length/Math.max(.01,size.z);
      mount.scale.setScalar(k);
      m.position.x-=(bounds.min.x+bounds.max.x)/2;
      m.position.y-=bounds.max.y-size.y*.24;m.position.z-=bounds.max.z;
      mount.add(m);
      return mount;
    }
    const glow=colour=>own(new T.MeshBasicMaterial({color:colour,fog:false}));
    const gold=glow(0xffd880),ice=glow(0x78fff0),hot=glow(0xff663d);
    scene.background=new T.Color(0x203656);scene.fog=new T.Fog(0x273858,13,39);
    scene.add(cam,new T.HemisphereLight(0xffefd5,0x8a93c4,1.02));
    const sun=new T.DirectionalLight(0xffd29c,.74);sun.position.set(4,7,4);scene.add(sun);
    const fill=new T.DirectionalLight(0x90dfff,.55);fill.position.set(-5,2,-6);scene.add(fill);
    const brass=0xd6a255,oak=0x633534,trim=0x291e32,teal=0x136462;
    const parts=[],covers=[],matrix=new T.Matrix4(),paint=new T.Color();
    const part=(...p)=>parts.push(p);
    function batch(rows,parent){
      const mesh=own(new T.InstancedMesh(cube,material(0xffffff),rows.length));
      rows.forEach(([x,y,z,w,h,d,c],i)=>{
        matrix.makeScale(w,h,d);matrix.setPosition(x,y,z);
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,paint.setHex(c));
      });
      mesh.frustumCulled=false;parent.add(mesh);return mesh;
    }
    // Walnut panelling, brass rails, an inset runner and open windows above the seats.
    part(0,-.09,-8,5.8,.18,28,oak);part(0,3.32,-8,5.8,.16,28,0xe4c995);
    part(0,.005,-8,2.16,.01,28,0x822c43);
    for(const s of [-1,1]){
      part(s*.97,.016,-8,.04,.01,28,brass);
      part(s*2.83,.53,-8,.15,1.06,28,oak);part(s*2.83,2.91,-8,.15,.77,28,oak);
      for(const h of [1.04,2.51,3.14])part(s*2.74,h,-8,.14,.07,28,brass);
      part(s*2.44,2.55,-8,.62,.09,28,trim);part(s*2.14,2.69,-8,.045,.046,28,brass);
      for(let i=0;i<11;i++){
        const z=4.6-2.55*i;
        part(s*2.81,1.78,z,.24,1.55,.29,trim);part(s*2.69,1.78,z,.05,1.55,.06,brass);
        part(s*2.38,2.74,z-.51,.43,.31,.86,[0x924334,0x315957,0x553442][i%3]);
        part(s*2.38,2.75,z-.4,.45,.33,.075,brass);
        part(s*2.49,2.62,z,.7,.14,.1,oak);
      }
    }
    for(let i=0;i<9;i++){
      const z=4-3*i;
      part(0,3.14,z,5.64,.23,.16,oak);
      part(0,3.01,z,1.35,.11,.52,brass);
      box(scene,0,2.94,z,1.18,.065,.42,gold);
      for(const s of [-1,1])part(s*.84,.02,z,.15,.012,.15,brass);
    }
    part(0,1.64,-21,5.8,3.4,.26,oak);
    part(0,1.21,-20.82,1.55,2.44,.18,trim);
    part(0,1.2,-20.69,1.34,2.36,.1,teal);
    part(0,1.66,-20.61,.92,.91,.1,0x16293e);
    for(const x of [-.72,.72])part(x,1.23,-20.58,.05,2.45,.07,brass);
    box(scene,0,2.7,-20.78,.72,.11,.12,ice);
    const scenery=[];
    for(const s of [-1,1])for(let i=0;i<16;i++){
      const z=6-i*3.25,h=2.3+(i*7%5)*.49;
      scenery.push([s*8,h/2-1,z,3,h,3.1,0x192740],[s*6.4,h-1.5,z,.05,.14,1.35,0xffc668],
        [s*4,1.8,z,.17,5,.17,0x0e1a2a],[s*4,2.05,z,.21,.24,.21,0xa7eded]);
    }
    const outside=batch(scenery,scene);
    function bench(x,z,w,tall=false){
      const h=tall?1.39:1.18;
      covers.push(new T.Box3(new V(x-w/2,0,z-.39),new V(x+w/2,h,z+.12)));
      part(x,.25,z-.13,w-.08,.5,.47,trim);part(x,.53,z-.14,w,.19,.53,teal);
      part(x,h/2,z,w,h,.22,oak);part(x,h*.57,z+.116,w-.14,h*.68,.025,teal);
      part(x,h-.04,z,w+.03,.1,.25,brass);
      for(const s of [-1,1])part(x+s*(w/2-.085),h/2,z+.12,.045,h,.04,brass);
    }
    for(let i=0;i<7;i++)for(const s of [-1,1])bench(s*1.94,1-3*i,1.61,i%3===1);
    bench(0,1.65,1.36);bench(-.36,-7.48,1.28);
    batch(parts,scene);
    const player={x:0,z:3.35,eye:1.65,hp:100,ammo:7,reload:0,cool:0,charge:0};
    const hand=group(cam),pistol=group(hand);weapon(pistol,0,.36);
    box(hand,.012,-.125,.07,.095,.115,.23,0x263347);
    box(hand,0,-.092,.008,.108,.103,.105,0x583a31);
    box(hand,.012,-.117,.069,.1,.112,.035,brass);
    const flare=box(pistol,0,0,-.385,.045,.055,.12,gold);flare.visible=false;
    const foes=[];
    for(let i=0;i<5;i++){
      const s=i%2?1:-1,z=-2.82-3*i,g=group(scene,s*1.78,0,z);
      const body=group(g),coat=[0x344644,0x414454,0x514533,0x303640,0x3a4033][i];
      const shapes=[];
      for(const j of [-1,1]){
        shapes.push([j*.14,.43,0,.23,.82,.26,trim],[j*.15,.108,.067,.26,.21,.4,0x151522],
          [j*.29,1.31,.07,.15,.23,.32,coat],[j*.235,1.29,.28,.17,.16,.35,0x322434]);
      }
      shapes.push([0,1.05,0,.54,.69,.36,coat],[0,.81,.02,.56,.13,.38,trim],
        [0,.82,.222,.15,.11,.04,brass],[0,1.33,.21,.45,.17,.11,0xce4138],
        [0,1.58,0,.409,.42,.4,0x10151d],[0,1.5,.12,.43,.2,.23,0x221d31],
        [0,1.75,.01,.5,.075,.49,coat],[0,1.86,0,.46,.22,.42,trim],
        [0,1.8,0,.48,.056,.44,0x454b51],[0,1.64,.19,.42,.1,.05,0x201a28]);
      shapes.push([0,1.15,.196,.5,.36,.09,0x1c232c],[0,1.49,.244,.15,.1,.058,0x10151d]);
      for(const j of [-1,0,1])shapes.push([j*.155,1,.24,.137,.16,.089,coat],[0,1.49+j*.024,.275,.115,.01,.01,0x454b51]);
      for(const j of [-1,1])shapes.push([j*.226,1.61,0,.07,.18,.13,0x454b51],[j*.17,1.31,.244,.066,.22,.05,trim]);
      if(i===1||i===4)shapes.push([.21,1.83,0,.02,.36,.02,trim]);
      batch(shapes,body);
      for(const j of [-1,1])box(body,j*.1,1.64,.222,.069,.036,.02,gold);
      const arm=group(body,.105,1.36,.37);arm.rotation.y=pi;weapon(arm,2,.47);
      const flash=box(arm,0,0,-.5,.09,.09,.22,gold);flash.visible=false;
      const line=box(scene,0,0,0,.013,.013,1,hot);line.visible=false;
      foes.push({i,g,body,arm,flash,line,z,s,hp:2,state:'hide',time:1.4+i*1.08,turn:0,
        flinch:0,fire:0,aim:new V(),muzzle:new V(),mark:new V(),target:new T.Box3()});
    }

    const ray=new T.Ray(),point=new V(),direction=new V(),screen=new V(),forward=new V(0,0,-1);
    const cursor={x:0,y:0},stick={x:0,y:0};
    let width,height,scale,clock=0,phase='ready',shoot=false,duck=false,hit=0,damage=0,stun=0;
    let kick=0,walk=0,resultTime=0,notice='',noticeTime=0,trigger=0,track=0;
    let touch=matchMedia('(pointer:coarse)').matches;
    function resize(){
      width=innerWidth;height=innerHeight;
      const d=Math.min(1.5,devicePixelRatio||1);
      hud.width=Math.round(width*d);hud.height=Math.round(height*d);
      ctx.setTransform(d,0,0,d,0,0);
      scale=Math.max(.63,Math.min(1.24,width/890,height/560));
      cam.aspect=width/height;
      cam.fov=Math.max(60,Math.min(96,2*Math.atan(.85/cam.aspect)*180/pi));
      cam.updateProjectionMatrix();
      cursor.x=width/2;cursor.y=height/2;
    }
    function say(text,d=1.1){notice=text;noticeTime=d}
    function reload(){
      if(player.reload||player.ammo===7)return;
      player.reload=1.28;snd('pump');shoot=false;
    }
    function call(){
      if(player.charge>0)return;
      player.charge=12;stun=3.25;
      for(const f of foes)if(f.hp){f.state='stunned';f.time=stun;f.line.visible=false}
      snd('power');say(mate+' breaks their aim!',1.6);
    }
    function obstacle(){
      let distance=Infinity;
      for(const c of covers)if(ray.intersectBox(c,point))distance=Math.min(distance,point.distanceTo(ray.origin));
      return distance;
    }
    function covered(f){
      ray.origin.copy(f.muzzle);ray.direction.subVectors(cam.position,f.muzzle).normalize();
      return obstacle()<f.muzzle.distanceTo(cam.position);
    }
    function disarm(f){
      f.state='out';f.time=.52;f.line.visible=false;f.flash.visible=false;
      snd('clang');say('Disarmed',.75);
      if(foes.every(a=>!a.hp))finish(true);
    }
    function fire(){
      if(player.reload||player.cool>0)return;
      if(!player.ammo)return reload();
      player.ammo--;player.cool=.27;kick=.15;snd('blast');
      ray.origin.copy(cam.position);
      ray.direction.copy(direction).applyQuaternion(cam.quaternion);
      let nearest=obstacle(),target=null;
      for(const f of foes){
        if(!f.hp||!ray.intersectBox(f.target,point))continue;
        const d=point.distanceTo(ray.origin);
        if(d<nearest){nearest=d;target=f}
      }
      if(target){
        hit=.21;target.flinch=.23;target.hp--;
        if(!target.hp)disarm(target);
        else{
          target.time=stun||.66;target.state=stun?'stunned':'recover';
          target.line.visible=false;snd('hit2');
        }
      }else if(nearest<Infinity)say('Seat back. Stand or move round it.',.8);
      if(!player.ammo)say('Reload',1.1);
    }
    function move(dt){
      const p=player;
      const axis=(plus,minus)=>Number(held.has(plus))-Number(held.has(minus));
      const x=axis('KeyD','KeyA')+stick.x,z=axis('KeyS','KeyW')+stick.y;
      cursor.x=clamp(cursor.x+axis('ArrowRight','ArrowLeft')*dt*height*.56,0,width);
      cursor.y=clamp(cursor.y+axis('ArrowDown','ArrowUp')*dt*height*.56,0,height);
      const low=duck||held.has('ShiftLeft')||held.has('ShiftRight')||held.has('KeyC');
      const speed=dt*(low?2.2:3.9)/Math.max(1,Math.hypot(x,z));
      let limit=-17.7;
      for(const f of foes)if(f.hp)limit=Math.max(limit,f.z+2.85);
      const clear=(a,b)=>!covers.some(q=>a>q.min.x-.19&&a<q.max.x+.19&&b>q.min.z-.2&&b<q.max.z+.2);
      const nx=clamp(p.x+x*speed,-2.48,2.48),nz=clamp(p.z+z*speed,limit,4.4);
      if(clear(nx,p.z))p.x=nx;if(clear(p.x,nz))p.z=nz;
      if(x||z)walk+=dt*10;
      p.eye+=((low?.83:1.68)-p.eye)*Math.min(1,dt*14);
      const sway=still.matches?0:Math.sin(clock*2.8);
      cam.position.set(p.x,p.eye+(still.matches?0:.018*Math.sin(walk)),p.z);
      cam.rotation.z=sway*.006;
      cam.updateMatrixWorld();
      direction.set(2*cursor.x/width-1,1-2*cursor.y/height,.5).applyMatrix4(cam.projectionMatrixInverse).normalize();
      const r=still.matches?0:Math.sin(pi*p.reload/1.28);
      hand.position.set(.145+Math.min(0,cam.aspect-1)*.13+.004*sway,-.134-.085*r,-.28+(still.matches?0:kick*.38));
      hand.quaternion.setFromUnitVectors(forward,direction);
      hand.rotateZ(-r*.94);hand.rotateX(r*.72+(still.matches?0:kick*1.15));
      flare.visible=kick>.092&&!still.matches;
    }
    function enemy(f,dt){
      const g=f.g,p=player;
      f.time-=dt;f.fire=Math.max(0,f.fire-dt);f.flinch=Math.max(0,f.flinch-dt);
      f.flash.visible=f.fire>0&&!still.matches;
      if(!f.hp){
        if(f.time<=0){g.visible=false;return}
        const drop=1-f.time/.52;
        g.position.y=-drop*.76;f.body.rotation.x=drop*.56;
        f.arm.position.y=1.36-drop;f.arm.rotation.x=drop*1.4;
        return;
      }
      if(f.time<=0){
        switch(f.state){
          case 'hide':case 'stunned':
            if(foes.filter(a=>a.state==='aim'||a.state==='peek').length>=2){f.time=.36;break}
            f.state='peek';f.time=.44;f.turn++;break;
          case 'peek':
            f.state='aim';f.time=1.18-.045*f.i;f.aim.copy(cam.position);break;
          case 'aim':{
            f.state='recover';f.time=.56;f.fire=.11;
            const blocked=covered(f),dodged=Math.abs(f.aim.x-p.x)>.48||Math.abs(f.aim.y-p.eye)>.48;
            snd('gunlite');
            if(!blocked&&!dodged){
              p.hp=Math.max(0,p.hp-14);damage=.44;snd('thump');
              if(!p.hp)finish(false);
            }else if(blocked)say('Cover held',.48);
            break;
          }
          case 'recover':f.state='hide';f.time=1.45+(f.i%3)*.33;break;
        }
      }
      const hiding=f.state==='hide',aiming=f.state==='aim';
      const lane=hiding?1.78:f.turn%2?.74:1.39;
      const a=Math.min(1,dt*9);
      g.position.x+=(lane*f.s-g.position.x)*a;
      g.position.y+=((hiding?-.99:0)-g.position.y)*a;
      g.rotation.y=Math.atan2(p.x-g.position.x,p.z-f.z);
      f.body.rotation.x=still.matches?0:-.14*Math.sin(f.flinch*pi/.23);
      f.arm.rotation.x=f.state==='stunned'?-.92:0;
      f.arm.getWorldPosition(f.muzzle);
      f.mark.set(g.position.x,g.position.y+2.1,f.z);
      f.target.min.set(g.position.x-.39,g.position.y+.14,f.z-.25);
      f.target.max.set(g.position.x+.39,g.position.y+1.94,f.z+.25);
      f.line.visible=aiming;
      if(aiming){
        if(f.time>.46)f.aim.copy(cam.position);
        // Stop the sight beam short of the camera's near plane.
        const distance=f.muzzle.distanceTo(f.aim);
        f.line.position.lerpVectors(f.muzzle,f.aim,.5-.6/distance);
        f.line.scale.z=distance-1.2;
        f.line.lookAt(f.aim);
        f.line.visible=!covered(f)&&f.time<.46;
      }
    }
    function update(dt){
      if(phase==='over'){
        for(const f of foes)if(!f.hp&&f.g.visible)enemy(f,dt);
        resultTime-=dt;
        if(resultTime<=0){ended=true;settle(player.hp>0)}
        return;
      }
      if(phase!=='play')return;
      clock+=dt;track=(track+dt*12)%5.2;outside.position.z=still.matches?0:track;
      for(const key of ['charge','cool'])player[key]=Math.max(0,player[key]-dt);
      if(player.reload){
        player.reload=Math.max(0,player.reload-dt);
        if(!player.reload){player.ammo=7;snd('snap')}
      }
      damage=Math.max(0,damage-dt);hit=Math.max(0,hit-dt);kick=Math.max(0,kick-dt);
      stun=Math.max(0,stun-dt);noticeTime-=dt;
      move(dt);
      if(shoot||held.has('Space')||trigger>0){fire();trigger=0}
      for(const f of foes){if(phase!=='play')break;enemy(f,dt)}
    }

    const cream='#fff2d9',amber='#ffcb73',mint='#79f5d5',red='#ff8069',ink='#101a29';
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function text(str,x,y,size,c=cream,align='left'){
      ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';
      ctx.font='bold '+size+'px "Trebuchet MS",sans-serif';ctx.fillText(str,x,y);
    }
    function circle(x,y,r,c,amount=1,weight=2){
      ctx.beginPath();ctx.arc(x,y,r,-pi/2,-pi/2+2*pi*amount);
      ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.stroke();
    }
    function button(id,x,y,w,h,title,active=false){
      controls[id]=[x,y,w,h];
      rect(x,y,w,h,active?amber:'#122232ee');rect(x,y+h-3,w,3,active?'#cf8543':mint);
      text(title,x+w/2,y+h/2,15,active?ink:cream,'center');
    }
    const controls={};
    function panel(w,h){
      rect(0,0,w,h,'#070d1aae');
      const x=w/2,y=h/2,ready=phase==='ready',over=phase==='over';
      const wide=Math.min(w-28,548),tall=over?144:ready?308:212;
      rect(x-wide/2,y-tall/2,wide,tall,'#111d2ef7');
      rect(x-wide/2,y-tall/2,wide,4,amber);
      text('N I G H T   E X P R E S S',x,y-tall/2+31,13,amber,'center');
      const title=over?(player.hp?'Carriage secured':'Forced back'):ready?'Clear the carriage':'Paused';
      text(title,x,y-tall/2+69,29,cream,'center');
      if(over){
        text(player.hp?'Five weapons down. All clear.':'The passengers are getting out.',x,y+41,16,mint,'center');
        return;
      }
      if(ready){
        const lines=touch?['Move on the left. Tap a bandit to fire.','Duck behind a seat when the sight turns red.',
          'Reload after seven shots. Two hits disarm.','Call your partner to interrupt their aim.']:
          ['WASD to move. Aim and fire with the mouse.','Hold Shift behind a seat to duck. R reloads.',
           'Two hits disarm. Move when the sight turns red.','E calls your partner to interrupt their aim.'];
        lines.forEach((l,i)=>text(l,x,y-39+29*i,Math.min(16,(wide-24)/25),i===3?mint:cream,'center'));
      }else text('Your place is held.',x,y+4,16,mint,'center');
      const bw=(wide-58)/2;
      button('start',x-bw-6,y+tall/2-69,bw,46,ready?'Start':'Resume',true);
      button('quit',x+6,y+tall/2-69,bw,46,'Leave');
    }
    function paintHUD(){
      const w=width/scale,h=height/scale,x=cursor.x/scale,y=cursor.y/scale,p=player;
      ctx.clearRect(0,0,width,height);ctx.save();ctx.scale(scale,scale);
      for(const k in controls)delete controls[k];
      if(phase!=='play'){panel(w,h);ctx.restore();return}
      if(stun>0){
        rect(0,0,w*stun/3.25,5,mint);
        if(stun>2.65&&!still.matches){
          ctx.globalAlpha=(stun-2.65)/.6;
          circle(w/2,h/2,Math.hypot(w,h)*(3.25-stun),mint,1,5);
          ctx.globalAlpha=1;
        }
      }
      if(damage>0){
        ctx.globalAlpha=damage*1.7;
        for(const j of [0,w-9])rect(j,0,9,h,red);
        rect(0,0,w,6,red);ctx.globalAlpha=1;
      }
      let danger=false,safe=true,visible=0;
      for(const f of foes){
        if(!f.hp||f.state==='hide')continue;
        const blocked=covered(f),aiming=f.state==='aim';
        if(!blocked)safe=false;
        visible++;
        if(aiming&&!blocked&&f.time<.46)danger=true;
        screen.copy(f.mark).project(cam);
        const a=(screen.x+1)*w/2,b=clamp((1-screen.y)*h/2,68,h-95);
        const colour=aiming&&!blocked?(f.time<.46?red:amber):f.state==='stunned'?mint:cream;
        rect(a-17,b-8,34,16,'#101a29e8');
        for(let i=0;i<2;i++)rect(a-13+i*14,b-3,12,6,f.hp>i?colour:'#544657');
        if(aiming&&!blocked){
          circle(a,b,21,'#141628',1,5);circle(a,b,21,colour,1-f.time/1.18,4);
        }
        if(f.state==='stunned')text('II',a,b-17,14,mint,'center');
      }
      rect(16,15,209,42,'#0d1b2bea');rect(16,15,4,42,amber);
      text('CARRIAGE',32,36,13,amber);
      for(let i=0;i<5;i++)rect(120+i*18,29,13,14,foes[i].hp?cream:'#315e5e');
      button('pause',w-68,15,52,42,'II');
      const flash=hit>0?amber:cream;
      circle(x,y,10+kick*34,ink,1,4);circle(x,y,10+kick*34,flash);
      rect(x-1.6,y-1.6,3.2,3.2,flash);
      if(hit>0)for(const j of [-1,1])for(const k of [-1,1])rect(x+j*14-2,y+k*14-2,5,5,amber);
      const status=danger?'MOVE OR DUCK':p.eye<1.1&&safe&&visible?'IN COVER':noticeTime>0?notice:'';
      if(status){
        const sw=Math.min(w-20,Math.max(158,status.length*8.5+28));
        rect((w-sw)/2,67,sw,30,ink);text(status,w/2,82,14,danger?red:mint,'center');
      }
      const base=h-74;
      rect(15,base,178,59,'#111e30f0');
      text('HEALTH',27,base+18,12,cream);text(String(p.hp),179,base+18,19,cream,'right');
      rect(27,base+36,151,9,'#523946');rect(27,base+36,151*p.hp/100,9,p.hp>30?mint:red);
      rect(w-191,base,176,59,'#111e30f0');
      text(p.reload?'RELOADING':'DEAGLE',w-178,base+18,13,amber);
      text(p.ammo+' / 7',w-27,base+18,18,cream,'right');
      if(p.reload)rect(w-178,base+36,148*(1-p.reload/1.28),9,amber);
      else for(let i=0;i<7;i++)rect(w-178+i*22,base+35,16,11,i<p.ammo?amber:'#435163');
      const callText=p.charge>0?'Ready in '+Math.ceil(p.charge)+'s':'Call '+mate.slice(0,15);
      if(touch){
        button('call',w-163,base-122,148,42,callText,!p.charge);
        button('reload',w-102,base-70,87,51,'Reload');
        button('duck',w-199,base-70,90,51,'Duck',duck);
        circle(88,h-162,58,'#ffffff80',1,3);circle(88+stick.x*39,h-162+stick.y*39,20,cream,1,5);
      }else{
        button('call',w/2-100,base+2,200,34,'E   '+callText,!p.charge);
        text('WASD   Move     Shift   Duck     R   Reload',w/2,h-25,13,cream,'center');
      }
      ctx.restore();
    }
    function clear(){
      held.clear();fingers.clear();shoot=false;trigger=0;stick.x=stick.y=0;
    }
    function finish(won){
      if(phase==='over')return;
      clear();phase='over';resultTime=1.5;snd(won?'win':'lose');
    }
    function pause(){
      if(phase==='play'){clear();phase='pause';root.style.cursor='default';paintHUD()}
    }
    function command(cmd){
      if(cmd==='quit'){ended=true;settle(false);return}
      if(cmd==='start'){phase='play';root.style.cursor='none';clear();paintHUD();return}
      if(cmd==='pause')pause();
      if(cmd==='duck')duck=!duck;
      if(cmd==='reload')reload();
      if(cmd==='call')call();
    }
    function key(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      e.stopImmediatePropagation();e.preventDefault();
      const k=e.code;
      if(e.type==='keyup'){held.delete(k);return}
      if(e.repeat||phase==='over')return;
      if(k==='Escape'||k==='KeyP'){
        if(phase==='play')pause();else command(phase==='ready'?'quit':'start');
        return;
      }
      if(phase!=='play'){
        if(k==='Enter'||k==='Space')command('start');
        if(k==='KeyQ')command('quit');
        return;
      }
      held.add(k);
      if(k==='KeyR')reload();
      if(k==='KeyE')call();
      if(k==='Space')trigger=1;
    }
    function pointAt(e){
      cursor.x=clamp(e.clientX,0,width);cursor.y=clamp(e.clientY,0,height);
    }
    function pointer(e){
      e.preventDefault();e.stopPropagation();
      const id=e.pointerId,kind=fingers.get(id),x=e.clientX/scale,y=e.clientY/scale;
      if(e.type==='pointerup'||e.type==='pointercancel'||e.type==='lostpointercapture'){
        fingers.delete(id);
        if(kind==='stick')stick.x=stick.y=0;
        if(kind==='aim')shoot=false;
        return;
      }
      if(e.type==='pointerdown'){
        hud.setPointerCapture(id);
        if(e.pointerType==='touch')touch=true;
        for(const [k,[a,b,w,h]] of Object.entries(controls))if(x>=a&&x<=a+w&&y>=b&&y<=b+h){
          command(k);return;
        }
        if(phase!=='play')return;
        if(touch&&Math.hypot(x-88,y-height/scale+162)<84)fingers.set(id,'stick');
        else if(e.button===2){duck=!duck;return}
        else{fingers.set(id,'aim');shoot=true;trigger=1}
      }
      if(fingers.get(id)==='stick'){
        stick.x=clamp((x-88)/45,-1,1);stick.y=clamp((y-height/scale+162)/45,-1,1);
      }else if(fingers.get(id)==='aim'||e.pointerType==='mouse')pointAt(e);
    }

    resize();
    document.body.append(root);
    // For a controller: the right stick moves the sight, the trigger fires.
    window.gpGun=(dx,dy)=>{cursor.x=clamp(cursor.x+dx,0,width);cursor.y=clamp(cursor.y+dy,0,height)};
    window.gpGun.fire=on=>{if(phase!=='play'){if(on)command('start');return}shoot=on;if(on)trigger=1};
    const view=document.getElementById('view');
    ctx.imageSmoothingEnabled=true;
    if(view)view.getContext('2d').clearRect(0,0,view.width,view.height);
    // Borrow the game's WebGL canvas. Leave the main frame clock and music alive.
    drawWorld=drawRoom=quiet;
    listen(window,'resize',resize);listen(window,'keydown',key);listen(window,'keyup',key);
    listen(window,'blur',pause);
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
    listen(root,'contextmenu',e=>e.preventDefault());
    for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])listen(hud,type,pointer);
    root.style.cursor='default';
    move(0);
    for(const f of foes){f.g.position.y=-.99;enemy(f,0)}
    let last=performance.now();
    const done=new Promise(resolve=>{settle=resolve});
    function loop(now){
      if(ended)return;
      try{
        const dt=clamp((now-last)/1000,0,.06);last=now;
        update(dt);
        R3.info.reset();R3.setRenderTarget(null);R3.setViewport(0,0,glW,glH);
        R3.setScissorTest(false);R3.clear();R3.render(scene,cam);
        paintHUD();
        if(!ended)frame=requestAnimationFrame(loop);
      }catch(error){console.error('Night Express',error);settle(false)}
    }
    loop(last);
    return await done;
  }finally{
    ended=true;window.gpGun=null;cancelAnimationFrame(frame);events.abort();root.remove();
    if(drawWorld===quiet)drawWorld=savedWorld;
    if(drawRoom===quiet)drawRoom=savedRoom;
    // Gun clones use the shared expressarms cache.
    scene.clear();
    for(const resource of owned)resource.dispose();
  }
}
