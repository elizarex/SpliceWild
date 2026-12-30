/* Painted faces for the dialogue box. One lamp from the left, everything else left in the dark.
   personSnap keeps its name and gives back a 192 pixel canvas; a look can carry p:{} to pin down age, build and damage. */
const FACE_N=192,portraits=new Map();
const rgba=(c,a=1)=>`rgba(${c.map(v=>Math.round(clamp01(v)*255)).join()},${a})`;
// Draw from the same packed Blender triangles as the live rig. A small depth
// buffer keeps hats, hair and collars in front of the features they cover.
const ptCast={tansy:'TANSY',ash:'ash',vane:'vane',jett:'jett',pellow:'sg_pellow',bridget:'sg_stile',
  dorcas:'sg_penny',otto:'rv_otto',doris:'hp_cage',linus:2,beryl:3,perpetua:1,barnaby:5,weld:6,mull:0,
  pim:'rv_pim',nell:'sg_nell',wick:'st_kid'};
const ptLook=id=>id==='tansy'?TANSY:LOOKS[ptCast[id]];
const ptStates=['calm','talk','happy','upset'];
function ptRender(l,state='calm'){
  const a=pmOutfit(l);
  if(!a||!PEOPLE_MESH.jaw)return null;
  const c=document.createElement('canvas'),N=c.width=c.height=384,x=c.getContext('2d');
  const im=x.createImageData(N,N),pixels=im.data,z=new Float32Array(N*N).fill(-1);
  const bg=mixc(hex(l.shirt),[.86,.94,1],.69);
  const pieces=[...a.body,a.base+'Larm',a.base+'Rarm',...a.head];
  if(l.long)pieces.push(a.back);
  if(l.rock)pieces.push('tuft');
  const turn=.18,scale=l.rock||a.kid?605:661;
  for(const piece of pieces){
    if(!PEOPLE_MESH[piece])return null;
    for(const [slot,p,n,ids] of PEOPLE_MESH[piece]){
      const col=a.colors[slot];if(!col||pmTrim(a,piece,slot))continue;
      const pos=[];
      for(let j=0;j<p.length;j+=3){
        const X=p[j]/10000*(a.kid&&!a.head.includes(piece)&&piece!==a.back ? .72 : 1),Z=p[j+2]/10000;
        pos.push([192+scale*(X*.984-turn*Z),194-scale*(p[j+1]/10000-1.1),Z*.984+turn*X,
          (-.51*n[j]+.62*n[j+1]+.59*n[j+2])/127]);
      }
      for(let j=0;j<ids.length;j+=3){
        const [u,v,d,h]=pos[ids[j]],[b,e,f,g]=pos[ids[j+1]],[r,s,t,w]=pos[ids[j+2]];
        const area=(b-u)*(s-v)-(e-v)*(r-u);if(Math.abs(area)<.001)continue;
        const right=Math.min(383,Math.max(u,b,r)),bottom=Math.min(383,Math.max(v,e,s));
        const left=Math.max(0,Math.ceil(Math.min(u,b,r)));
        for(let Y=Math.max(0,Math.ceil(Math.min(v,e,s)));Y<=bottom;Y++){
          for(let X=left;X<=right;X++){
            const B=((X-u)*(s-v)-(Y-v)*(r-u))/area,C=((b-u)*(Y-v)-(e-v)*(X-u))/area,A=1-B-C;
            if(A<0||B<0||C<0)continue;
            const i=Y*N+X,D=A*d+B*f+C*t;
            if(z[i]>D)continue;z[i]=D;
            const L=A*h+B*g+C*w,k=L<.12?.73:L<.78?1:1.14;
            for(let ch=0;ch<3;ch++)pixels[i*4+ch]=255*col[ch]*k+(ch===2&&L<.12?14:0);
          }
        }
      }
    }
  }
  for(let i=0;i<z.length;i++){
    const q=i*4;pixels[q+3]=255;
    if(z[i]===-1){for(let j=0;j<3;j++)pixels[q+j]=bg[j]*255}
    else if(z[i]-Math.min(z[i-2],z[i+2],z[i-768],z[i+768])>.055){
      pixels[q]=37;pixels[q+1]=26;pixels[q+2]=42;
    }
  }
  x.putImageData(im,0,0);
  x.translate(192-scale*.025,a.kid?192:194-scale*.02);x.scale(scale/661,scale/661);
  const ink='#23182c',joy=state==='happy',sad=state==='upset',talk=state==='talk';
  const oval=(u,v,w,h,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(u,v,w,h,0,0,7);x.fill()};
  const line=(path,col=ink,size=3)=>{x.strokeStyle=col;x.lineWidth=size;x.lineCap='round';x.stroke(new Path2D(path))};
  const iris=l.p?.iris|| (a.id==='pellow'?'#28b8df':l.shirt);
  for(const side of [-1,1]){
    x.save();x.translate(side*37,0);x.scale(side*(side<0?.91:1),a.kid?1.14:a.crown?.69:a.old?.8:1);
    if(joy)line('M-21 3 Q0 -23 22 2',ink,6);
    else{
      oval(0,0,22,16,'#fffdf7');oval(0,0,14,17,ink);oval(0,2,11,13,iris);
      oval(0,-3,7,11,ink);oval(-side*6,-7,4.5,5,'white');oval(side*6,8,2,2,'white');
      line('M-22 -2 Q-6 -27 23 -11 L26 -12',ink,5);
      if(a.fem)line('M17 -13 L26 -19');
    }
    if(a.crown&&!sad&&!joy&&side>0)x.translate(0,-9);
    line(sad?'M-20 -31 L17 -20':joy||a.kid?'M-18 -22 Q0 -35 19 -23':'M-21 -22 L7 -30 L19 -28',a.prof?'#877690':a.id==='pellow'?l.hair:ink,a.kid?3:a.crown?9:5);
    if(a.prof){
      line('M-26 4 Q-24 47 5 36 Q28 32 27 4 Z M27 4 L49 -6 M23 12 l13 6 M22 18 l10 9',ink,2.6);
      line('M-13 27 Q0 36 14 26 M-21 34 Q-13 43 -14 58','#8b5145',2);
    }
    if(a.old)line('M-9 20 Q10 25 22 16','#965949',2);
    else for(let i=1;i<=3;i++)line('M'+(i*5)+' 22l-3 4','#cc785f',1.5);
    x.restore();
  }
  if(l.p?.scar)line('M54 10 l-9 24','#a54e48',3);
  if(a.prof)line('M-14 5 Q0 -1 14 5');
  line(a.kid?'M-2 19 l4 1':'M-2 14 l-4 11 6 2','#915141',2);
  x.translate(0,a.kid?34:l.beard?52:49);
  if(a.kid)x.scale(.78,.78);
  if(talk||joy){
    oval(0,1,joy?21:12,l.beard?6:11,ink);oval(0,l.beard?3:6,joy?13:8,l.beard?2:4,'#ff8494');
    if(joy)line('M-14 -3 Q0 -1 14 -3','white',4);
  }else line(sad?'M-13 5 Q1 -6 14 5':a.crown?'M-20 1 Q5 6 24 -7 l3 4':'M-16 0 Q0 7 17 -2');
  return c;
}
const ptSheets=new Map();
function ptSheet(l){
  if(typeof PT_NAMES==='undefined')return null;
  const id=PT_NAMES[JSON.stringify(l)];if(!id)return null;
  if(!ptSheets.has(id)){
    const img=new Image();img.src='img/portraits/'+id+'-faces.webp';ptSheets.set(id,img);
  }
  return ptSheets.get(id);
}
function personSnap(l,face=''){
  const state=face==='happy'?'happy':['sad','angry','upset','hurt'].includes(face)?'upset':face?'talk':'calm';
  const k=JSON.stringify(l)+state+dread();let v=portraits.get(k);if(v)return v;
  const sheet=ptSheet(l),idx=ptStates.indexOf(state);
  const ready=sheet?.naturalWidth===1536;
  const source=ready?sheet:ptRender(l,state);
  if(source){
    v=document.createElement('canvas');v.width=v.height=FACE_N;
    v.getContext('2d').drawImage(source,ready?idx*384:0,0,384,384,0,0,FACE_N,FACE_N);
  }else v=l.skin==='#c9a06a'?paintBag(l):paintPortrait(l,!!face);
  portraits.set(k,v);if(portraits.size>160)portraits.delete(portraits.keys().next().value);return v;
}
function gritty(big,seed,w=!dread()){
  const c=document.createElement('canvas');c.width=c.height=FACE_N;const x=c.getContext('2d');x.imageSmoothingQuality='high';seed==='mon'?x.drawImage(big,0,0,FACE_N,FACE_N):seed==='bag'?x.drawImage(big,60,40,660,660,0,0,FACE_N,FACE_N):x.drawImage(big,96,84,560,560,0,0,FACE_N,FACE_N);
  const im=x.getImageData(0,0,FACE_N,FACE_N),d=im.data,r=makeRng('grit'+seed),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<FACE_N;y++)for(let q=0;q<FACE_N;q++){const i=(y*FACE_N+q)*4,g=(r()-.5)*(w?5:16),b=(B[(y&3)*4+(q&3)]/16-.5)*9,vg=w?1:1-Math.max(0,Math.hypot((q-90)/108,(y-86)/112)-.62)*.95;for(let k=0;k<3;k++){let v=(d[i+k]+g)*vg;v=v+(v-108)*(w?.04:.16);d[i+k]=Math.round((v+b)/9)*9}d[i+3]=255}
  x.putImageData(im,0,0);return c;
}
function paintBag(l){
  const Z=768,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d');backdrop(x,Z,[.2,.16,.12]);x.fillStyle='#1c1a1c';x.beginPath();x.moveTo(60,768);x.quadraticCurveTo(110,600,300,590);x.lineTo(480,590);x.quadraticCurveTo(680,610,720,768);x.fill();
  const g=x.createLinearGradient(180,0,600,0);g.addColorStop(0,'#d0a468');g.addColorStop(.42,'#9c7440');g.addColorStop(.6,'#4a3420');g.addColorStop(1,'#1c130c');x.fillStyle=g;x.beginPath();x.moveTo(200,110);x.lineTo(560,96);x.lineTo(590,640);x.lineTo(470,622);x.lineTo(380,650);x.lineTo(290,618);x.lineTo(184,640);x.closePath();x.fill();
  const r=makeRng('bag');for(let i=0;i<60;i++){x.strokeStyle=r()<.5?'rgba(20,10,4,.4)':'rgba(255,220,160,.14)';x.lineWidth=2+r()*5;x.beginPath();const a=200+r()*370,b=110+r()*500;x.moveTo(a,b);x.lineTo(a+(r()-.5)*170,b+(r()-.5)*150);x.stroke()}
  for(const[a,b,w,h]of[[292,330,46,34],[466,322,44,38]]){x.fillStyle='#050304';x.beginPath();for(let i=0;i<14;i++){const t=i/14*6.283,k=1+(r()-.5)*.36;x.lineTo(a+Math.cos(t)*w*k,b+Math.sin(t)*h*k)}x.fill();x.fillStyle='rgba(230,225,205,.8)';x.beginPath();x.ellipse(a-3,b+3,15,8,0,0,7);x.fill();x.fillStyle='#0a0706';x.beginPath();x.arc(a-2,b+3,7,0,7);x.fill()}
  if(!dread()){x.strokeStyle='#c8323c';x.lineWidth=13;x.lineCap='round';x.beginPath();x.arc(380,455,92,.35,2.75);x.stroke()}else{x.fillStyle='rgba(74,8,8,.8)';x.beginPath();x.ellipse(384,520,46,16,.1,0,7);x.fill();x.fillRect(402,520,7,74);x.fillRect(366,524,5,40)}return gritty(c,'bag');
}
function backdrop(x,Z,t){if(!dread()){const m=mixc(t.map(v=>Math.min(1,v*4)),[1,.86,.6],.55),g=x.createRadialGradient(230,190,40,330,360,640);g.addColorStop(0,rgba(mixc(m,WHITE,.65)));g.addColorStop(.55,rgba(m));g.addColorStop(1,rgba(mulc(m,.72)));x.fillStyle=g;x.fillRect(0,0,Z,Z);x.fillStyle='rgba(255,255,240,.13)';for(let i=0;i<4;i++){x.beginPath();x.moveTo(60+i*210,0);x.lineTo(170+i*210,0);x.lineTo(-60+i*210,768);x.lineTo(-260+i*210,768);x.fill()}return}const g=x.createRadialGradient(210,230,30,330,380,620);g.addColorStop(0,rgba(mulc(t,1.7)));g.addColorStop(.5,rgba(mulc(t,.62)));g.addColorStop(1,rgba(mulc(t,.14)));x.fillStyle=g;x.fillRect(0,0,Z,Z);const r=makeRng('bd');for(let i=0;i<34;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'190,190,200'},${.02+r()*.05})`;x.fillRect(r()*Z,0,2+r()*24,Z)}}
function paintPortrait(l,talk){
  const Z=768,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d'),sd=JSON.stringify([l.shirt,l.skin,l.hair,l.hat]),r=makeRng('face'+sd),o=l.p||{},rot=typeof dread==='function'?dread():0;
  const fem=o.fem??(!!l.long||!!l.bunny),grey=(()=>{const h=hex(l.hair);return Math.min(...h)>.5}),age=o.age??(grey()?.85:l.beard?.55:r()*.5+.12),wide=o.w??(fem?-.4+r()*.4:-.2+r()*.9),W0=!dread(),kid=o.kid?1:W0?.5:0;
  const mute=(q,k=.7)=>{const g=q[0]*.3+q[1]*.59+q[2]*.11;return q.map(v=>g+(v-g)*k)},S0=mute(hex(l.skin),W0?1.05:.78),LIT=W0?mixc(S0,[1,.95,.82],.3):mixc(S0,[1,.93,.8],.12),MID=mulc(S0,W0?.96:.68),SH=W0?mulc(mixc(S0,[.85,.4,.35],.25),.8):mulc(mixc(S0,[.2,.13,.28],.42),.36),DK=W0?mulc(mixc(S0,[.6,.2,.2],.4),.56):mulc(mixc(S0,[.12,.06,.16],.6),.16),T=k=>W0?.5+.5*k:k,H0=mute(hex(l.hair),W0?1:.7),HD=W0?mulc(H0,.62):mulc(mixc(H0,[.08,.07,.12],.45),.42),HL=mixc(mulc(H0,1.05),[1,.95,.85],.16),J=mute(hex(l.shirt),W0?1:.55);
  const cx=372,P=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)x.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3])},soft=(b,f)=>{x.save();x.filter=`blur(${b}px)`;f();x.restore()},line=(w,col,...p)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';P(...p);x.stroke()};
  backdrop(x,Z,mixc(mute(hex(l.hat||l.shirt),.4),[.16,.2,.26],.55).map(v=>v*.5));
  /* measurements: jw jaw, ck cheek, ch chin */
  const fw=138+wide*10-(fem?8:0)-kid*6,ck=146+wide*14-(fem?10:0),jw=(fem?92:116)+wide*22-kid*14,ch=(fem?30:48)+wide*12,top=150,eye=352+kid*18,nose=(fem?446:456)-kid*4,mou=(fem?500:510)+kid*0,bot=(fem?580:596)-kid*22;
  const head=()=>{x.beginPath();x.moveTo(cx-fw,300);x.bezierCurveTo(cx-fw,180,cx-90,top,cx,top);x.bezierCurveTo(cx+90,top,cx+fw,180,cx+fw,300);x.bezierCurveTo(cx+ck+4,350,cx+ck,400,cx+ck-8,430);x.bezierCurveTo(cx+jw+22,500,cx+jw,530,cx+ch+26,bot-22);x.quadraticCurveTo(cx+ch*.6,bot,cx,bot);x.quadraticCurveTo(cx-ch*.6,bot,cx-ch-26,bot-22);x.bezierCurveTo(cx-jw,530,cx-jw-22,500,cx-ck+8,430);x.bezierCurveTo(cx-ck,400,cx-ck-4,350,cx-fw,300);x.closePath()};
  const strand=(x0,y0,x1,y1,b,w,col)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,mx=(x0+x1)/2+nx*b,my=(y0+y1)/2+ny*b;x.fillStyle=col;x.beginPath();x.moveTo(x0-nx*w,y0-ny*w);x.quadraticCurveTo(mx-nx*w*.8,my-ny*w*.8,x1,y1);x.quadraticCurveTo(mx+nx*w*.8,my+ny*w*.8,x0+nx*w,y0+ny*w);x.fill()};
  const hcol=(u)=>rgba(mulc(mixc(HL,HD,clamp01(u+(r()-.5)*.55)),.55+r()*.6));
  const style=o.hair??(fem?['long','bob','tied','long'][r.int(0,3)]:age>.75?['bald','slick','short'][r.int(0,2)]:['short','crop','messy','slick','messy'][r.int(0,4)]);
  /* hair behind */
  if(['long','bob','tied'].includes(style)){const y1=style==='long'?760:style==='bob'?560:470;x.fillStyle=rgba(HD);x.beginPath();x.moveTo(cx-fw-18,300);x.bezierCurveTo(cx-fw-40,120,cx+fw+40,120,cx+fw+18,300);x.lineTo(cx+fw+(style==='long'?44:26),y1);x.lineTo(cx-fw-(style==='long'?44:26),y1);x.fill();for(let i=0;i<150;i++){const u=r(),a=cx-fw-22+u*(fw*2+44);strand(a,240+r()*80,a+(u-.5)*70+(r()-.5)*26,y1-r()*60,(r()-.5)*40,2+r()*4,hcol(u*1.15))}}
  /* neck and coat */
  {const g=x.createLinearGradient(cx-90,0,cx+90,0);g.addColorStop(0,rgba(MID));g.addColorStop(.36,rgba(mulc(MID,.7)));g.addColorStop(.6,rgba(SH));g.addColorStop(1,rgba(DK));x.fillStyle=g;const n=fem?60:88;x.fillRect(cx-n,500,n*2,240);soft(16,()=>{x.fillStyle=rgba(DK,.92);x.beginPath();x.ellipse(cx+14,bot+8,jw+8,52,0,0,7);x.fill()});line(9,rgba(DK,.6),cx-n+16,560,cx-20,640,cx-10,720);line(7,rgba(LIT,.14),cx-n+8,560,cx-34,640,cx-24,720)}
  {const g=x.createLinearGradient(80,560,700,640);g.addColorStop(0,rgba(mulc(J,T(.86))));g.addColorStop(.35,rgba(mulc(J,T(.48))));g.addColorStop(.62,rgba(mulc(J,T(.2))));g.addColorStop(1,rgba(mulc(J,T(.07))));const w=fem?236:292;x.fillStyle=g;x.beginPath();x.moveTo(cx-w-30,768);x.bezierCurveTo(cx-w+10,650,cx-150,640,cx-96,610);x.lineTo(cx-20,740);x.lineTo(cx+16,740);x.lineTo(cx+96,606);x.bezierCurveTo(cx+160,640,cx+w,660,cx+w+40,768);x.fill();
    for(const s of[-1,1]){x.fillStyle=rgba(mulc(J,T(s<0?.7:.14)));P(cx+s*92,574,cx+s*142,600,cx+s*128,680,cx+s*90,720,cx+s*22,756,cx+s*50,660,cx+s*92,574);x.fill();line(4,rgba(mulc(J,s<0?1.25:.3),.8),cx+s*94,576,cx+s*140,604,cx+s*127,678)}
    for(let i=0;i<16;i++){const a=cx-250+r()*480,k=clamp01(1-(a-120)/420);line(5+r()*9,r()<.6?'rgba(0,0,0,.34)':rgba(mulc(J,1.2),.2*k),a,680+r()*40,a+(r()-.5)*70,720,a+(r()-.5)*90,768)}
    if(!l.apron&&!l.bunny){x.fillStyle=rgba(mulc(mute(hex(l.bag||l.shirt),.6),.62));P(cx-206,640,cx-190,700,cx-196,768,cx-170,768,cx-158,768,cx-152,700,cx-172,630);x.fill()}if(l.apron){x.fillStyle=rgba(mulc(mute(hex(l.apron),W0?1:.4),W0?.95:.55));x.fillRect(cx-92,700,170,68);x.fillStyle=W0?'rgba(0,0,0,0)':'rgba(70,10,10,.55)';x.beginPath();x.ellipse(cx-28,738,26,14,.4,0,7);x.fill()}}
  /* ears */
  for(const s of[-1,1]){if(s<0&&['long','bob'].includes(style)&&r()<.8)continue;x.fillStyle=rgba(s<0?MID:DK);x.beginPath();x.ellipse(cx+s*(ck-2),388,21,42,s*.14,0,7);x.fill();line(6,rgba(DK,.7),cx+s*(ck+2),362,cx+s*(ck+14),384,cx+s*(ck),412)}
  /* the head, lit from the left */
  head();x.save();x.clip();{const g=x.createLinearGradient(cx-ck,0,cx+ck,40);g.addColorStop(0,rgba(mulc(LIT,.82)));g.addColorStop(.2,rgba(LIT));g.addColorStop(.42,rgba(mixc(LIT,MID,.55)));g.addColorStop(.62,rgba(mixc(MID,SH,.6)));g.addColorStop(1,rgba(DK));x.fillStyle=g;x.fillRect(0,0,Z,Z);
    /* the shadow side, with an edge */
    soft(7,()=>{x.fillStyle=rgba(SH,W0?.4:.86);x.beginPath();x.moveTo(cx+44,140);x.lineTo(cx+30,300);x.lineTo(cx+22,eye-12);x.lineTo(cx+54,eye+34);x.lineTo(cx+30,nose+10);x.lineTo(cx+60,mou-14);x.lineTo(cx+26,mou+40);x.lineTo(cx+34,bot+20);x.lineTo(720,700);x.lineTo(720,140);x.fill()});
    /* the little lit triangle under the far eye */
    soft(9,()=>{x.fillStyle=rgba(mixc(LIT,MID,.5),.5);x.beginPath();x.moveTo(cx+58,eye+36);x.lineTo(cx+104,eye+30);x.lineTo(cx+76,nose+10);x.fill()});
    /* sockets, temples, hollows */
    const dp=W0?.1:.5+age*.3+rot*.03;soft(13,()=>{for(const s of[-1,1]){x.fillStyle=rgba(DK,dp*(s<0?.95:1));x.beginPath();x.ellipse(cx+s*60,eye-6,50,27+age*5,s*.1,0,7);x.fill();x.fillStyle=rgba(DK,(.22+age*.36)*(fem?.7:1)*(kid?.3:1)*(W0?.35:1));P(cx+s*(ck-12),424,cx+s*(ck-46),450,cx+s*(jw-34),mou+18,cx+s*(jw-14),mou-10,cx+s*(ck-2),424);x.fill()}x.fillStyle=rgba(DK,.3);x.beginPath();x.ellipse(cx-fw+6,300,24,66,0,0,7);x.fill()});
    /* planes of light: brow, cheekbone, nose, chin */
    soft(8,()=>{x.fillStyle=rgba(mixc(LIT,WHITE,.3),.5);x.beginPath();x.ellipse(cx-62,268,50,24,-.1,0,7);x.fill();x.beginPath();x.ellipse(cx-88,eye+58,40,15,.3,0,7);x.fill();x.beginPath();x.ellipse(cx-16,bot-38,24,14,0,0,7);x.fill()});
  }
  /* nose */
  soft(5,()=>{x.fillStyle=rgba(DK,W0?.22:.62);P(cx+6,eye-10,cx+24,nose-40,cx+38,nose+4,cx+20,nose+20,cx+2,nose+14,cx+10,nose-30,cx+6,eye-10);x.fill();x.fillStyle=rgba(SH,.7);x.beginPath();x.ellipse(cx+2,nose+18,36,9,0,0,7);x.fill();x.fillStyle=rgba(mixc(LIT,WHITE,.35),.62);P(cx-10,eye,cx-6,nose-40,cx-10,nose-6,cx-1,nose-12,cx+1,nose-30,cx-2,eye,cx-10,eye);x.fill()});
  x.fillStyle=rgba(DK,W0?.55:.95);for(const s of[-1,1]){x.beginPath();x.ellipse(cx+s*17,nose+10,9,5,s*-.35,0,7);x.fill()}line(4,rgba(DK,.6),cx-30,nose-10,cx-40,nose+6,cx-27,nose+14);
  /* lines that were earned */
  const ln=W0?(age>.7?.32:0):age*(kid?0:1);for(const s of[-1,1]){line(5,rgba(DK,(W0?.06:.18)+ln*.42),cx+s*36,nose+4,cx+s*58,nose+34,cx+s*54,mou+16);line(4,rgba(DK,(W0?.05:.24)+ln*.36+rot*.05),cx+s*34,eye+22,cx+s*60,eye+36+ln*8,cx+s*92,eye+20);if(ln>.3)for(let i=0;i<3;i++)line(2.5,rgba(DK,ln*.42),cx+s*106,eye-2+i*7,cx+s*122,eye-4+i*11,cx+s*132,eye-10+i*16)}
  if(ln>.28)for(let i=0;i<3;i++)line(3.5,rgba(DK,ln*.36),cx-84+r()*14,240+i*24,cx-6,228+i*24+r()*9,cx+76-r()*20,240+i*24);if(!W0)line(4,rgba(DK,.2+ln*.4),cx-12,eye-34,cx-8,eye-46,cx-13,eye-62);if(!W0)line(3,rgba(DK,.2+ln*.3),cx+11,eye-32,cx+8,eye-46,cx+12,eye-58);
  /* eyes: small, wet, and set well back */
  const ew=(fem?33:30)+kid*4+(W0?9:0),eh=(fem?12.5:9.5)+kid*4-ln*1.6+(W0?11:0),tl=W0?0:(o.tilt??(r()-.45)*8);
  for(const s of[-1,1]){const ex=cx+s*61,ey=eye+2,far=s>0,lid=()=>{x.beginPath();x.moveTo(ex-ew,ey+3-s*tl*.3);x.quadraticCurveTo(ex-s*2,ey-eh*1.75,ex+ew,ey+1+s*tl*.3-(s*1));x.quadraticCurveTo(ex,ey+eh*1.25,ex-ew,ey+3-s*tl*.3);x.closePath()};
    x.save();lid();x.clip();x.fillStyle=W0?'rgb(255,251,244)':far?'rgb(86,80,86)':'rgb(196,186,172)';x.fillRect(ex-50,ey-40,100,80);x.fillStyle=W0?'rgba(0,0,0,0)':'rgba(150,40,40,.38)';x.fillRect(ex-ew,ey-20,9,50);x.fillRect(ex+ew-9,ey-20,9,50);
    if(!W0&&(rot>1||ln>.7))for(let i=0;i<5;i++)line(1.4,'rgba(140,24,24,.55)',ex-ew+4+r()*6,ey-6+r()*12,ex-14,ey-4+r()*8,ex-8,ey-3+r()*6);
    const ic=o.iris?hex(o.iris):[[.32,.4,.46],[.34,.24,.13],[.24,.34,.22],[.3,.3,.33]][hashStr(sd)%4],ix=ex+(o.gaze??-2),ir=W0?eh*.86+1:eh*1.02+3;x.fillStyle=rgba(mulc(ic,W0?1.7:far?.5:1.1));x.beginPath();x.arc(ix,ey-1,ir,0,7);x.fill();x.strokeStyle='rgba(8,6,10,.85)';x.lineWidth=3;x.stroke();x.fillStyle='#050406';x.beginPath();x.arc(ix,ey-1,ir*(W0?.55:rot>2?.3:.45),0,7);x.fill();
    x.fillStyle=W0?'rgba(40,10,20,.2)':'rgba(8,4,10,.62)';x.beginPath();x.moveTo(ex-ew,ey+2);x.quadraticCurveTo(ex,ey-eh*1.05,ex+ew,ey);x.lineTo(ex+ew,ey-40);x.lineTo(ex-ew,ey-40);x.fill();x.fillStyle=far?'rgba(200,205,220,.55)':'rgba(255,252,240,.95)';x.beginPath();x.arc(ix-5,ey-4,W0?6.5:far?2.4:3.6,0,7);x.fill();x.restore();
    line(fem?7:5.5,'rgba(10,6,12,.95)',ex-ew-2,ey+3-s*tl*.3,ex-s*2,ey-eh*1.85,ex+ew+2,ey+s*tl*.3);line(2.6,rgba(DK,.8),ex-ew+4,ey+6,ex,ey+eh*1.5,ex+ew-4,ey+4);line(3.5,rgba(DK,.6),ex-ew+2,ey-eh-5,ex-s*3,ey-eh*2.3-4,ex+ew-2,ey-eh-7);
    if(fem)for(let i=0;i<4;i++)line(2.4,'rgba(8,5,10,.9)',ex+s*(ew-13+i*4.5),ey-6+i*.5,ex+s*(ew-6+i*5),ey-11,ex+s*(ew-1+i*5.4),ey-15+i*1.5);
    /* brows, hair by hair */
    const bt=o.brow??(fem?2:7),n=fem?26:40;for(let i=0;i<n;i++){const u=i/n,bx=ex-s*(ew+4)+s*u*(ew*2+14),by=ey-(W0?42:29)-Math.sin(u*2.5)*(W0?13:9)+(1-u)*(W0?0:bt)-(kid?5:0);strand(bx,by+4+r()*4,bx+s*(9+r()*10),by-6-r()*5+u*7,2,1.6+r()*(fem?1:2.1),far&&!W0?rgba(mulc(HD,.4)):rgba(mulc(mixc(HD,H0,r()*.5),.8)))}}
  /* mouth */
  const mw=(fem?40:47)+wide*4,sn=o.smirk??(r()-.6)*7,lipc=mixc(MID,[.5,.18,.2],fem?.5:.3);
  if(W0){const y=mou-8,m=mw*.86;soft(18,()=>{x.fillStyle='rgba(240,96,84,.34)';for(const e of[-1,1]){x.beginPath();x.ellipse(cx+e*98,eye+74,34,22,0,0,7);x.fill()}});
    if(talk){x.fillStyle='#7a2028';P(cx-m,y,cx,y+12,cx+m,y,cx+m*.7,y+52,cx,y+54,cx-m*.7,y+52,cx-m,y);x.fill();x.fillStyle='#fffaf0';P(cx-m+9,y+4,cx,y+15,cx+m-9,y+4,cx,y+26,cx-m+9,y+4);x.fill();x.fillStyle='#e8707a';x.beginPath();x.ellipse(cx,y+42,24,9,0,0,7);x.fill()}
    else{line(6,rgba(mulc(mixc(MID,[.6,.15,.18],.6),.62)),cx-m,y-3,cx,y+31,cx+m,y-3+sn*.5);line(4,rgba(DK,.45),cx-m-6,y-9,cx-m-3,y,cx-m+4,y+2);line(4,rgba(DK,.45),cx+m+6,y-9,cx+m+3,y,cx+m-4,y+2);soft(3,()=>{x.fillStyle=rgba(mixc(MID,[.9,.35,.35],.5),.5);x.beginPath();x.ellipse(cx,y+27,22,5,0,0,7);x.fill()})}
  }else{
  if(talk){x.fillStyle='#120407';P(cx-mw+6,mou,cx-6,mou-13,cx+mw-8,mou-sn*.4,cx+8,mou+36,cx-mw+6,mou);x.fill();x.fillStyle='rgba(206,194,166,.9)';P(cx-mw+18,mou-1,cx-4,mou-9,cx+mw-22,mou-2,cx,mou+8,cx-mw+18,mou-1);x.fill();for(let i=-3;i<4;i++)line(1.6,'rgba(30,14,12,.7)',cx+i*9,mou-8,cx+i*9,mou,cx+i*9,mou+4);x.fillStyle='rgba(120,30,38,.7)';x.beginPath();x.ellipse(cx-2,mou+19,17,6,0,0,7);x.fill()}
  x.fillStyle=rgba(mulc(lipc,.62));P(cx-mw,mou+sn*.5,cx-22,mou-11,cx-8,mou-9,cx,mou-5,cx+7,mou-9,cx+22,mou-10,cx+mw,mou-sn*.5,cx,mou+(talk?-6:4),cx-mw,mou+sn*.5);x.fill();
  const ly=talk?24:0;x.fillStyle=rgba(mulc(lipc,fem?1.05:.92));P(cx-mw+8,mou+2+ly*.4,cx-8,mou+(talk?18:3)+ly*.4,cx+mw-10,mou+1+ly*.4,cx,mou+21+ly*.72,cx-mw+8,mou+2+ly*.4);x.fill();if(!talk)line(4.5,'rgba(14,5,8,.92)',cx-mw-2,mou+sn*.5,cx-4,mou+5,cx+mw,mou-sn*.5);soft(4,()=>{x.fillStyle=rgba(mixc(LIT,WHITE,.4),.34);x.beginPath();x.ellipse(cx-14,mou+13+ly*.7,14,4,0,0,7);x.fill();x.fillStyle=rgba(DK,.6);x.beginPath();x.ellipse(cx+4,mou+32+ly*.75,32,8,0,0,7);x.fill()});
  }
  /* skin: pores, dirt, stubble, damage */
  for(let i=0;i<(W0?120:1500);i++){const a=cx-150+r()*300,b=170+r()*430;x.fillStyle=r()<.55?rgba(DK,.1+age*.08):rgba(LIT,.09);x.fillRect(a,b,1.5+r()*3,1.5+r()*3)}
  if(!W0&&!fem&&!kid&&(l.beard||r()<.7))for(let i=0;i<2300;i++){const a=(r()-.5)*2*(jw+14),q=mou-36+r()*130,u=Math.abs(a)/(jw+14);if(q<mou-14+(-u*70)+14||Math.abs(a)<mw&&Math.abs(q-mou-4)<13)continue;x.fillStyle=rgba(mulc(HD,.7),.36);x.fillRect(cx+a,q,2,3+r()*3)}
  const hurt=W0?(o.scar===3?3:0):o.scar??(r()<.42?r.int(1,3):0);if(hurt===1){line(6,rgba(mixc(LIT,[.75,.35,.35],.5),.75),cx-96,eye-52,cx-84,eye+6,cx-98,eye+66);line(2.5,rgba(DK,.7),cx-92,eye-50,cx-80,eye+6,cx-94,eye+64)}if(hurt===2){line(5,rgba([.55,.2,.2],.7),cx-70,mou-24,cx-46,mou+2,cx-52,mou+36);for(let i=0;i<4;i++)line(2.6,rgba(DK,.75),cx-72+i*5,mou-16+i*13,cx-60+i*3,mou-18+i*13,cx-48+i*3,mou-15+i*13)}if(hurt===3){x.fillStyle=rgba(mixc(LIT,[.55,.52,.48],.6),.85);x.save();x.translate(cx-6,eye+46);x.rotate(-.12);x.fillRect(-46,-13,92,26);x.fillStyle=W0?'rgba(0,0,0,0)':'rgba(90,16,16,.6)';x.beginPath();x.ellipse(4,0,15,7,0,0,7);x.fill();x.restore()}
  x.restore();
  /* beard */
  if(l.beard){for(let i=0;i<760;i++){const u=r()*2-1,a=cx+u*(jw+16),y0=mou-46+Math.abs(u)*-34+r()*96;if(Math.abs(u)<.4&&y0>mou-15&&y0<mou+27+(talk?18:0))continue;if(y0<mou-24-Math.abs(u)*70)continue;const len=(o.long?70:32)+r()*34;strand(a,y0,a-u*22+(r()-.5)*12,y0+len,(r()-.5)*10,1.6+r()*2.2,hcol((u+1)*.62-.05))}for(const s of[-1,1])for(let i=0;i<46;i++){const u=i/46;strand(cx+s*(3+u*46),mou-23+u*u*17+r()*6,cx+s*(16+u*52),mou-11+u*26+r()*5,s*4,1.8+r()*1.6,hcol(s<0?.15:.9))}}
  /* hair in front */
  const hat=l.hat&&!o.nohat;
  if(style!=='bald'&&!(hat&&style!=='long'&&style!=='bob')){const n=style==='crop'?420:320,hl=o.hl??226;x.save();x.fillStyle=rgba(HD);x.beginPath();x.moveTo(cx-fw-8,330);x.bezierCurveTo(cx-fw-30,120,cx-80,96,cx,98);x.bezierCurveTo(cx+90,96,cx+fw+34,130,cx+fw+8,330);x.quadraticCurveTo(cx+fw-10,250,cx+fw-40,hl+6);x.quadraticCurveTo(cx+10,hl-26,cx-fw+38,hl+4);x.quadraticCurveTo(cx-fw+6,260,cx-fw-8,330);x.fill();x.restore();
    for(let i=0;i<n;i++){const u=r(),a=cx-fw-12+u*(fw*2+24),dome=112+Math.pow(Math.abs(u-.5)*2,2.6)*150;let x1,y1,b=(r()-.5)*24,w=2+r()*5;
      if(style==='crop'){x1=a+(r()-.5)*16;y1=dome+16+r()*70;w=1.5+r()*2;if(y1>hl+12&&Math.abs(u-.5)<.4)continue}else if(style==='slick'){const y=dome+r()*90;x1=a+(u-.5)*30+26;y1=y-46-r()*20;strand(a-18,Math.min(y,hl+10),x1,Math.max(92,y1),16,w,hcol(u*1.15));continue}
      else if(style==='messy'||style==='short'){const m=style==='messy';x1=a+(u-.42)*60+(r()-.5)*(m?70:26);y1=dome+40+r()*(m?106:72);if(y1>hl+(m?52:22)&&Math.abs(u-.5)<.42)y1=hl+r()*(m?52:20);if(m&&r()<.22){x1=a+(u-.5)*110;y1=dome-26-r()*38;w=6+r()*7}}
      else{const part=.38,side=u<part?-1:1;x1=a+side*(24+r()*60);y1=dome+90+r()*130;if(Math.abs(u-.5)<.34)y1=Math.min(y1,hl+36+Math.abs(u-part)*190);b=side*18}
      strand(a,dome+r()*16,x1,y1,b,w,hcol(u*1.12))}
    if(['long','bob'].includes(style))for(let i=0;i<90;i++){const s=i%2?1:-1,a=cx+s*(fw-2+r()*26);strand(a-s*18,240+r()*50,a+s*(6+r()*14),(style==='long'?740:548)-r()*70,s*-16,3+r()*6,hcol(s<0?.1+r()*.3:1.1))}
    if(style==='tied')for(let i=0;i<60;i++){const a=cx+20+r()*70;strand(a,118,a+(r()-.5)*60,56+r()*40,(r()-.5)*40,4+r()*6,hcol(.5))}}
  if(style==='bald'){soft(8,()=>{x.fillStyle=rgba(mixc(LIT,WHITE,.4),.5);x.beginPath();x.ellipse(cx-56,196,42,20,-.4,0,7);x.fill()})}
  /* hats */
  if(hat&&style!=='bald')for(let i=0;i<120;i++){const e=i%2?1:-1,a=cx+e*(fw-16+r()*24);strand(a,262+r()*20,a+e*(r()*10-3),318+r()*44,e*-6,3+r()*4,hcol(e<0?.2+r()*.3:1.1))}
  if(hat){const C=mute(hex(l.hat),W0?1:.62),kind=o.hat??['cap','beanie','hood','cap'][hashStr(sd)%4],g=x.createLinearGradient(cx-160,0,cx+170,30);g.addColorStop(0,rgba(mulc(C,T(.92))));g.addColorStop(.36,rgba(mulc(C,T(.6))));g.addColorStop(.62,rgba(mulc(C,T(.24))));g.addColorStop(1,rgba(mulc(C,T(.08))));x.fillStyle=g;
    if(kind==='cap'){P(cx-fw-12,272,cx-fw-22,96,cx,92,cx+fw+24,96,cx+fw+14,272,cx,222,cx-fw-12,272);x.fill();line(5,rgba(mulc(C,T(.24)),.9),cx-14,96,cx-26,160,cx-20,236);line(4,rgba(mulc(C,1.2),.35),cx-fw+16,250,cx-fw+20,140,cx-50,110);x.fillStyle=rgba(mulc(C,T(.42)));P(cx-fw-26,276,cx-20,206,cx+fw+18,268,cx+20,250,cx-16,300,cx-90,306,cx-fw-26,276);x.fill();line(4,rgba(mulc(C,1.3),.6),cx-fw-24,276,cx-30,210,cx+60,244);soft(9,()=>{x.fillStyle=(W0?'rgba(60,20,20,.2)':'rgba(4,2,8,.72)');P(cx-fw+4,288,cx-20,300,cx+fw,284,cx+fw,336,cx,330,cx-fw+20,330,cx-fw+4,288);x.fill()})}
    if(kind==='beanie'){P(cx-fw-14,282,cx-fw-26,84,cx,78,cx+fw+28,84,cx+fw+14,282,cx,236,cx-fw-14,282);x.fill();for(let i=0;i<34;i++){const a=cx-fw-6+i*(fw*2+12)/33;line(3.4,'rgba(0,0,0,.36)',a,268-Math.sin(i/33*3.14)*24,a+(cx-a)*.1,190,a+(cx-a)*.34,104)}x.fillStyle=rgba(mulc(C,T(.36)));P(cx-fw-18,292,cx,238,cx+fw+18,292,cx+fw+14,250,cx+fw+10,248,cx,196,cx-fw-10,248,cx-fw-18,270,cx-fw-18,292);x.fill();line(4,rgba(mulc(C,1.2),.4),cx-fw-12,250,cx-60,212,cx,206)}
    if(kind==='hood'){x.beginPath();x.moveTo(cx-fw-70,768);x.bezierCurveTo(cx-fw-110,240,cx-120,40,cx,44);x.bezierCurveTo(cx+130,40,cx+fw+110,240,cx+fw+76,768);x.lineTo(cx+fw+4,620);x.bezierCurveTo(cx+fw+26,300,cx+90,168,cx,164);x.bezierCurveTo(cx-90,168,cx-fw-26,300,cx-fw-4,620);x.fill();for(let i=0;i<12;i++){const s=i%2?1:-1;line(6,s<0&&i%4<2?rgba(mulc(C,1.2),.24):'rgba(0,0,0,.4)',cx+s*(60+r()*60),90+r()*40,cx+s*(fw+40),240,cx+s*(fw+30+r()*34),560)}soft(16,()=>{x.fillStyle=W0?'rgba(60,20,20,.15)':'rgba(4,2,8,.62)';x.beginPath();x.ellipse(cx+10,220,fw+6,60,0,0,7);x.fill()})}
    if(kind==='brim'){P(cx-104,250,cx-120,40,cx-34,22,cx+80,-10,cx+118,250,cx,214,cx-104,250);x.fill();line(9,rgba(mulc(C,T(.2)),.9),cx-108,236,cx,196,cx+112,236);x.fillStyle=rgba(mulc(C,T(.5)));P(cx-260,300,cx-40,170,cx+240,290,cx+60,262,cx-60,276,cx-160,280,cx-260,300);x.fill();line(4,rgba(mulc(C,1.3),.6),cx-258,298,cx-60,182,cx+60,214);soft(12,()=>{x.fillStyle=W0?'rgba(60,20,20,.2)':'rgba(4,2,8,.7)';x.beginPath();x.ellipse(cx,292,fw+4,34,0,0,7);x.fill()})}
    if(kind==='crown')for(let i=-2;i<3;i++){x.beginPath();x.moveTo(cx+i*52-26,232);x.lineTo(cx+i*52,150-(i?0:26));x.lineTo(cx+i*52+26,232);x.fill()}}
  if(l.bunny)for(const s of[-1,1]){const C=mute(hex(l.bunny),.4);x.fillStyle=rgba(mulc(C,s<0?.7:.24));P(cx+s*34,140,cx+s*20,30,cx+s*62,-40,cx+s*128,20,cx+s*84,150);x.fill();x.fillStyle='rgba(90,24,34,.5)';P(cx+s*48,130,cx+s*42,40,cx+s*66,-10,cx+s*96,30,cx+s*72,136);x.fill()}
  /* the lamp catches an edge */
  x.save();head();x.clip();soft(5,()=>{x.strokeStyle=rgba(mixc(LIT,WHITE,.6),.5);x.lineWidth=9;x.beginPath();x.moveTo(cx-fw+2,300);x.bezierCurveTo(cx-ck-2,350,cx-ck+2,400,cx-ck+10,430);x.bezierCurveTo(cx-jw-20,500,cx-jw+2,530,cx-ch-26,bot-22);x.stroke();x.strokeStyle='rgba(70,110,150,.5)';x.lineWidth=7;x.beginPath();x.moveTo(cx+fw-2,300);x.bezierCurveTo(cx+ck+2,350,cx+ck-2,400,cx+ck-10,430);x.bezierCurveTo(cx+jw+20,500,cx+jw-2,530,cx+ch+26,bot-22);x.stroke()});x.restore();
  return gritty(c,sd);
}
/* who they are, where it matters */
Object.assign(HERO,{p:{age:.12,w:.1,scar:0,hair:'messy',hat:'cap',tilt:3,smirk:-3}});
Object.assign(LOOKS.mom,{p:{age:.5,fem:1,hair:'tied',scar:0,smirk:-4}});
Object.assign(LOOKS.dad,{p:{age:.55,w:.7,hair:'short',scar:0,smirk:-2}});
TANSY.p={age:.8,fem:1,hair:'long',hat:'brim',scar:0,tilt:-3,smirk:5,iris:'#8a7ab8'};
{const pin=(k,p)=>{if(LOOKS[k])LOOKS[k].p={...LOOKS[k].p,...p}};pin('rv_pim',{kid:1,age:.05,fem:0,hair:'messy',hat:'beanie',scar:3});pin('rv_crust',{age:.62,w:.9});pin('rv_otto',{age:.5,hair:'tied',hat:'crown',smirk:7,scar:0});pin('rv_gus',{age:.6,hat:'cap',scar:0,smirk:-6});pin('rv_ilse',{age:.35,hair:'bob',hat:'cap'});pin('rv_rook',{age:.35,hat:'hood',scar:2,smirk:6});pin('rv_hob',{age:1,long:1,hat:'beanie'});pin('ld_a',{age:.6,w:.9,hat:'cap'});pin('ld_c',{age:.35,hat:'crown'});pin('ld_d',{age:1,hat:'brim'});pin('ld_e',{age:.75,hat:'cap',long:1,scar:1});pin('ld_f',{age:.55,w:1,hat:'beanie'});pin('ld_h',{age:.55,hat:'hood'});pin('ld_i',{age:.6,fem:0,hair:'slick',hat:'hood',scar:0});pin('ld_j',{age:.4,hat:'hood'});pin('ld_k',{age:.6,hat:'brim',scar:1});pin('ld_l',{age:.3,hat:'cap'});pin('ld_m',{age:.8});pin('ld_n',{age:.5,hat:'brim',smirk:9});pin('ld_o',{age:.6,hat:'hood',scar:2});pin('lm_4',{age:.55,hair:'long',hat:'hood',scar:1});pin('wren',{age:.2,hair:'messy',scar:3})}

/* a monster up close: the head fills the frame, lamp on one side, dark on the other */
function monFace(c,expression=''){
  const b=monBuild(c),k='face'+b.key+dread()+expression;let v=snaps.get(k);if(v)return v;const m=monModel(c),u=m.userData;if(u.aura)u.aura.visible=false;m.rotation.y=.42;u.rig.persona='cocky';u.rig.seed=0;u.tick(.4,0,true);u.rig.face(expression);
  if(expression==='talk'){
    if(u.rig.jaw)u.rig.jaw.rotation.x=.38;
    else if(u.rig.head)u.rig.head.rotation.x-=.075;
  }
  m.updateMatrixWorld(true);
  const bx=new THREE.Box3();if(u.headM)bx.setFromObject(u.headM);const ok=u.headM&&!bx.isEmpty(),p=ok?bx.getCenter(new THREE.Vector3()):new THREE.Vector3(0,b.ymax*.7,0),h=ok?Math.max(bx.max.y-bx.min.y,(bx.max.x-bx.min.x)*.8):b.ymax*.6,g=new THREE.Group();m.position.x-=p.x;g.add(m);
  const s=snap(g,384,{y:p.y-h*.06,d:p.z+Math.max(.85,h*2.35),up:-.05});freeModel(m);
  const o=document.createElement('canvas');o.width=o.height=768;const x=o.getContext('2d');backdrop(x,768,mixc(hex(b.f.aura||'#5a2a2a'),[.2,.2,.24],.6).map(q=>q*.5));x.drawImage(s,0,0,768,768);x.globalCompositeOperation='multiply';if(!dread()){x.fillStyle='#fff6e4';x.fillRect(0,0,768,768)}else{const q=x.createLinearGradient(150,120,690,560);q.addColorStop(0,'#fff8ea');q.addColorStop(.42,'#a89c9c');q.addColorStop(.75,'#3c3444');q.addColorStop(1,'#141018');x.fillStyle=q;x.fillRect(0,0,768,768)}x.globalCompositeOperation='source-over';
  v=gritty(o,'mon');if(b.map.image)snaps.set(k,v);return v;
}
