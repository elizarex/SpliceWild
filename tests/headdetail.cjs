const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
  await page.route('**fonts.g*/**',r=>r.abort());
  await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
  await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
  if(!await page.evaluate(()=>typeof hdSculpt==='function'))
    await page.addScriptTag({path:path.join(__dirname,'../js/headdetail.js')});
  const result=await page.evaluate(preview=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const rng=makeRng('head-test'),list=makeSpecies('demo').map(s=>spawn(s,20,rng));
    const seen=new Set(),donors=new Map(),profiles=new Set();
    let count=0,max=0,merged=0,mount;
    const original=hdSculpt;
    hdSculpt=X=>{
      const {H,f}=X,start=H.p.length;
      mount=X;
      original(X);
      const n=(H.p.length-start)/3;
      check(n>0&&n%6===0&&n<=900,f.head+' vertex cost '+n);
      for(const a of [H.p,H.n,H.c])check(a.slice(start).every(Number.isFinite),f.head+' invalid vertex');
      check(H.u.length*3===H.p.length*2,'UV mismatch');
      if(X.mg)merged++;
      max=Math.max(max,n);
      seen.add(f.head);
      count++;
    };
    try{
      for(const c of list){
        const f=pheno(c);
        donors.set(f.head,c);
        monParts({...f,form:0});
      }
      check(count===list.length,'missing species');
      const natural=seen.size;
      const body=list.find(c=>pheno(c).torso==='quad')||list[0];
      const pick=Object.fromEntries(SLOT_KEYS.map(k=>[k,Number(k==='head')]));
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
      sheet.width=sheet.height=980;
      ctx.fillStyle='#35405a';ctx.fillRect(0,0,980,980);
      for(const [i,head] of PARTS.head.entries()){
        const donor=structuredClone(donors.get(head)||list[1]);
        donor.g.head=[head,head];
        const c=fuse([body,donor],pick,rng,0).c,f=pheno(c);
        check(f.head===head&&f.torso===pheno(body).torso,'fusion '+head);
        for(const form of [0,1,2,3]){
          const before=count;
          monParts({...f,form});
          check(count===before+1&&mount.f.head===head,'mount '+head+' form '+form);
        }
        const H=new Geo().at(0,0,0);
        H.map=skinUv;
        original({H,F:'fur',C:monColors(f),f,hx:0,hy:0,hz:0,rx:1,ry:1,rz:1});
        profiles.add(JSON.stringify(H.p));
        if(preview){
          // Frame the bind pose around the skull, independent of crest height.
          const b=monBuild(c),m=new THREE.Group(),mat=psMat(b.map,{dimK:.45,rim:1.5});
          const {hx,hy,hz,rx,ry,rz}=mount;
          for(const part of b.geo.filter(p=>['head','jaw','ears'].includes(p.k))){
            const mesh=new THREE.Mesh(part.g,mat),[x,y,z]=part.pv;
            mesh.position.set(x-hx,y-hy,z-hz);
            m.add(mesh);
          }
          m.rotation.y=.38;
          const x=i%7*140,y=Math.floor(i/7)*140;
          ctx.drawImage(snap(m,140,{y:0,d:Math.max(rx,ry,rz)*5.6,up:.06}),x,y);
          ctx.fillStyle='white';ctx.fillText(head,x+4,y+136);
          mat.dispose();
        }
      }
      check(merged&&profiles.size===PARTS.head.length&&seen.size===profiles.size,'coverage');
      return {species:list.length,natural,heads:seen.size,merged,max,preview:preview&&sheet.toDataURL()};
    }finally{hdSculpt=original}
  },!!process.argv[2]);
  if(result.preview)require('node:fs').writeFileSync(process.argv[2],Buffer.from(result.preview.split(',')[1],'base64'));
  delete result.preview;
  if(errors.length)throw Error(errors.join('\n'));
  console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
