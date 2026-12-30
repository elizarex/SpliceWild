/* Studio owns this scene. No battle, world camera or animation clock is borrowed. */
function axView(host,onKey){
  const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,90);
  const renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement;
  const panel=document.createElement('div'),overlay=document.createElement('canvas'),ink=overlay.getContext('2d');
  panel.style.cssText='position:relative;width:100%;height:100%;overflow:hidden';
  canvas.style.cssText=overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  panel.append(canvas,overlay);
  host.append(panel);
  const field=fieldOf('meadow',true,null);
  scene.add(field);
  scene.background=new T.Color(0x191531);
  const layout={attacker:[-1.45,0,1.08,'#58edff'],target:[1.45,0,-1.08,'#ff8599'],helper:[0,-1.65,-.64,'#ffd36b']};
  const slots=new Map(),still={W:0,ear:0,tl:0,tu:0,hd:0},neutral=zeroPose();
  const point=new T.Vector3();
  let width=1,height=1,drag=null,dead=false,turn=0,tilt=.23,near=1,look=null,eye=null;

  function model(c,role,ghost){
    const m=monModel(c),u=m.userData,[x,z,yaw]=layout[role];
    m.position.set(x,0,z);
    m.rotation.y=yaw;
    if(u.aura)u.aura.visible=false;
    if(ghost){
      // Keep the game's joint shader, including merged meshes.
      u.mat.transparent=true;
      u.mat.depthWrite=false;
      u.mat.uniforms.uFade.value=.73;
      u.mat.uniforms.uFlash.value=.42;
      m.traverse(n=>{if(n.isMesh&&n.material!==u.mat)n.visible=false});
    }
    scene.add(m);
    return m;
  }

  function handles(slot){
    const rig=slot.m.userData.rig,parts=monBuild(slot.c).geo;
    function add(node,name,keys,x,y,z){
      if(!node)return;
      const offset=new T.Vector3(x,y,z),joints=node.userData.j||[];
      const part=parts.find(q=>q.k===name||q.anim===name);
      if(part?.tip)offset.fromArray(part.tip);
      if(part?.tip||(!x&&!z&&y<0)){
        for(const joint of joints){
          if(part?.tip)offset.sub(joint.position);
          else offset.set(0,-.045,.025);
          node=joint;
        }
      }
      slot.handles.push({slot,node,offset,keys,name,x:0,y:0});
    }
    add(rig.inner,'body',['x','y'],0,rig.mid,0);
    add(rig.head,'head',['hx','hy'],0,.07,.21);
    for(const side of ['R','L']){
      add(rig['arm'+side],'arm'+side,['a'+side,'o'+side],0,-.37,0);
    }
    for(const side of ['A','B']){
      add(rig['leg'+side][0],'leg'+side,['l'+side],0,-.42,0);
    }
    add(rig.tails[0],'tail',['tail'],0,0,-.38);
    add(rig.wingL,'wing',['wing'],.4,0,0);
  }

  function pose(m,p){
    const r=m.userData.rig;
    // Scrubbing has no previous frame. Settle bends without spring velocity.
    r.bdt=0;
    if(r.armR)r.armR.userData.e=null;
    if(r.armL)r.armL.userData.e=null;
    r.apply(p,0,still);
    m.updateMatrixWorld(true);
  }
  function project(h){
    point.copy(h.offset).applyMatrix4(h.node.matrixWorld).project(camera);
    h.x=(1+point.x)*width*.5;
    h.y=(1-point.y)*height*.5;
  }
  function paint(){
    if(dead)return;
    renderer.render(scene,camera);
    ink.clearRect(0,0,width,height);
    for(const slot of slots.values()){
      for(const h of slot.handles){
        project(h);
        if(point.z>1||point.z< -1)continue;
        ink.beginPath();
        ink.arc(h.x,h.y,drag?.h===h?8:5,0,Math.PI*2);
        ink.fillStyle=drag?.h===h?'white':'rgba(12,12,36,.65)';
        ink.fill();
        ink.lineWidth=2;
        ink.strokeStyle=layout[slot.role][3];
        ink.stroke();
      }
    }
  }
  function resize(){
    if(dead)return;
    width=panel.clientWidth||1;
    height=panel.clientHeight||1;
    const scale=Math.min(window.devicePixelRatio||1,2);
    renderer.setPixelRatio(scale);
    renderer.setSize(width,height,false);
    overlay.width=Math.round(width*scale);
    overlay.height=Math.round(height*scale);
    ink.setTransform(scale,0,0,scale,0,0);
    camera.aspect=width/height;
    const at=eye&&layout[eye],cx=at?at[0]*.92:0,cz=at?at[1]:0,dist=(at?Math.max(3.5,3.3/camera.aspect):Math.max(5,9.8/camera.aspect))*near,flat=dist*Math.cos(Math.atan(tilt));
    camera.position.set(cx+Math.sin(turn)*flat*1.026,Math.max(.12,1+dist*tilt),cz+Math.cos(turn)*flat*1.026);
    camera.lookAt(cx,at?.78:.93,cz);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    paint();
  }
  function remove(slot){
    if(drag?.h.slot===slot)end();
    for(const m of [slot.m,slot.ghost])if(m){
      scene.remove(m);
      freeModel(m);
    }
    slots.delete(slot.role);
  }
  function set(role,index){
    if(dead||!Object.hasOwn(layout,role))return;
    const old=slots.get(role);
    if(old?.index===index)return;
    if(old)remove(old);
    if(index!==-1&&SP[index]){
      const c=spawn(SP[index],20,makeRng('studio:'+index));
      const slot={role,index,c,m:model(c,role,false),p:zeroPose(),handles:[]};
      slots.set(role,slot);
      handles(slot);
      pose(slot.m,slot.p);
    }
    paint();
  }
  function draw(poses,ghosts){
    if(dead)return;
    for(const [role,s] of slots){
      Object.assign(s.p,neutral,poses?.[role]);
      pose(s.m,s.p);
      const g=ghosts?.[role];
      if(g&&!s.ghost)s.ghost=model(s.c,role,true);
      if(s.ghost){
        s.ghost.visible=!!g;
        if(g)pose(s.ghost,g);
      }
    }
    paint();
  }

  // Damped least squares in screen space. Sample the actual joint chain so
  // rotated bodies, short limbs and planted feet all use the same solver.
  function solve(h,x,y){
    const {slot,keys}=h,{p,m}=slot,step=.012;
    const sample=()=>{pose(m,p);project(h)};
    for(let i=0;i<6;i++){
      const u=h.x,v=h.y,dx=x-u,dy=y-v;
      if(dx*dx+dy*dy<.25)break;
      let a=25,b=0,d=25;
      const columns=keys.map(k=>{
        const prev=p[k];
        p[k]=prev+step;
        sample();
        p[k]=prev;
        const j=(h.x-u)/step,l=(h.y-v)/step;
        a+=j*j;b+=j*l;d+=l*l;
        return [j,l];
      });
      const det=a*d-b*b,tx=(d*dx-b*dy)/det,ty=(a*dy-b*dx)/det;
      keys.forEach((k,n)=>{
        const [j,l]=columns[n];
        p[k]=clamp(p[k]+clamp(j*tx+l*ty,-.32,.32),k==='y'?-.05:-3.14,3.14);
      });
      sample();
    }
  }
  function nearest(e){
    let best=14,hit=null;
    for(const s of slots.values())for(const h of s.handles){
      const d=Math.hypot(e.offsetX-h.x,e.offsetY-h.y);
      if(d<best){best=d;hit=h}
    }
    return hit;
  }
  overlay.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    const h=nearest(e);
    /* nobody there: turn the camera instead */
    if(!h){e.preventDefault();overlay.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY,turn,tilt};overlay.style.cursor='move';return}
    e.preventDefault();
    overlay.setPointerCapture(e.pointerId);
    drag={h,id:e.pointerId,x:h.x-e.offsetX,y:h.y-e.offsetY};
    overlay.style.cursor='grabbing';
    paint();
  };
  overlay.onwheel=e=>{e.preventDefault();near=clamp(near*Math.exp(e.deltaY*.0011),.35,1.6);resize()};
  overlay.onpointermove=e=>{
    if(look){if(e.pointerId!==look.id)return;turn=look.turn-(e.clientX-look.x)*.008;tilt=clamp(look.tilt+(e.clientY-look.y)*.004,-.12,1.4);resize();return}
    if(!drag){
      const h=nearest(e);
      overlay.style.cursor=h?'grab':'default';
      overlay.title=h?h.slot.role+' / '+h.name:'';
      return;
    }
    if(e.pointerId!==drag.id)return;
    const {h,x,y}=drag,{slot,keys}=h;
    const before=keys.map(k=>slot.p[k]);
    solve(h,e.offsetX+x,e.offsetY+y);
    const after=keys.map(k=>slot.p[k]);
    paint();
    // A callback may redraw synchronously, so retain both solved values.
    keys.forEach((k,i)=>{if(after[i]!==before[i])onKey(slot.role,k,after[i])});
  };
  function end(e){
    if(look&&(!e||e.pointerId===look.id)){const id=look.id;look=null;if(overlay.hasPointerCapture(id))overlay.releasePointerCapture(id);overlay.style.cursor='default'}
    if(!drag||(e&&drag.id!==e.pointerId))return;
    const id=drag.id;
    drag=null;
    if(overlay.hasPointerCapture(id))overlay.releasePointerCapture(id);
    overlay.style.cursor='default';
    paint();
  }
  overlay.onpointerup=overlay.onpointercancel=overlay.onlostpointercapture=end;
  const observer=new ResizeObserver(resize);
  observer.observe(panel);
  resize();
  function dispose(){
    if(dead)return;
    dead=true;
    observer.disconnect();
    for(const slot of slots.values())remove(slot);
    field.traverse(n=>{
      if(n.isMesh){n.geometry.dispose();n.material.dispose()}
    });
    renderer.dispose();
    renderer.forceContextLoss();
    panel.remove();
  }
  /* one of them, close by, or the whole ring */
  return {set,draw,dispose,focus(role){if(eye!==role){eye=role;turn=0;near=1;resize()}}};
}
