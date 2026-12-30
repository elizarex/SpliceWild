/* One rigidly skinned body per monster. The original hierarchy remains the
   source of the pose, including the head and wrist equipment sockets.
   Geometry is cached per phenotype. The palette belongs to the instance. */
const mmLimit=48;
function mmJoin(b,parts){
  if(b.joined)return b.joined;
  const geo=new THREE.BufferGeometry(),n=parts.reduce((sum,p)=>sum+p.attributes.position.count,0);
  for(const [name,a] of Object.entries(parts[0].attributes)){
    const data=new Float32Array(n*a.itemSize);
    let i=0;
    for(const p of parts){const v=p.attributes[name].array;data.set(v,i);i+=v.length}
    geo.setAttribute(name,new THREE.BufferAttribute(data,a.itemSize));
  }
  const slots=new Uint8Array(n);
  let start=0;
  parts.forEach((p,i)=>{const end=start+p.attributes.position.count;slots.fill(i,start,end);const own=p.userData.bone;if(own)for(let j=0;j<own.length;j++)slots[start+j]=i+own[j];start=end});
  geo.setAttribute('mmSlot',new THREE.BufferAttribute(slots,1));
  // Preserve the painted face UVs. Triangles sharing an edge keep some of
  // the old smooth normal so round cheeks don't turn into sharp ridges.
  const {position,normal}=geo.attributes;
  const a=new THREE.Vector3(),v=new THREE.Vector3(),w=new THREE.Vector3(),u=new THREE.Vector3();
  if(!b.smooth)for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(position,i);v.fromBufferAttribute(position,i+1).sub(a);
    w.fromBufferAttribute(position,i+2).sub(a);v.cross(w).normalize();
    for(let j=i;j<i+3;j++){
      u.fromBufferAttribute(normal,j);
      u.multiplyScalar(.55).addScaledVector(v,u.dot(v)<0?-.45:.45).normalize();
      normal.setXYZ(j,u.x,u.y,u.z);
    }
  }
  b.joined=geo;
  return geo;
}
function mmBind(root,b,mat,nodes){
  const geo=mmJoin(b,nodes.map(n=>n.geometry));
  const pose=new Float32Array(mmLimit*16),local=new THREE.Matrix4(),inv=new THREE.Matrix4();
  const prefix='attribute float mmSlot,soft; uniform vec3 mmJig; uniform mat4 mmPose['+mmLimit+'];\n';
  const jig=root.userData.jig={value:new THREE.Vector3()};
  function bind(material){
    material.uniforms.mmPose={value:pose};material.uniforms.mmJig=jig;
    material.vertexShader=prefix+material.vertexShader
      .replace('void main(){','void main(){mat4 joint=mmPose[int(mmSlot)];')
      .replace('modelMatrix*vec4(position,1.)','modelMatrix*joint*vec4(position+soft*mmJig,1.)')
      .replace('mat3(modelMatrix)*normal','mat3(modelMatrix)*mat3(joint)*normal')
      .replace('modelViewMatrix*vec4(cen.xyz,1.)','modelViewMatrix*joint*vec4(cen.xyz,1.)');
  }
  function update(){
    inv.copy(root.matrixWorld).invert();
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i];local.multiplyMatrices(inv,n.matrixWorld);
      for(let p=n;p!==root;p=p.parent)if(!p||!p.visible){local.makeScale(0,0,0);break}
      local.toArray(pose,16*i);
    }
  }
  bind(mat);
  const body=new THREE.Mesh(geo,mat);
  body.frustumCulled=false;body.onBeforeRender=update;root.add(body);
  const shade=new THREE.ShaderMaterial({vertexShader:castMat.vertexShader,fragmentShader:castMat.fragmentShader,
    uniforms:{...castMat.uniforms,uFlat:{value:0}},side:castMat.side,transparent:true,depthFunc:castMat.depthFunc,polygonOffset:true,
    polygonOffsetFactor:castMat.polygonOffsetFactor,polygonOffsetUnits:castMat.polygonOffsetUnits});
  bind(shade);
  const shadow=new THREE.Mesh(geo,shade);
  shadow.frustumCulled=false;shadow.userData.cast=1;shadow.renderOrder=.5;
  shadow.onBeforeRender=function(r,scene){update();castTick.call(this,r,scene)};
  root.add(shadow);
  mat.addEventListener('dispose',()=>shade.dispose());
  root.userData.body=body;
}
