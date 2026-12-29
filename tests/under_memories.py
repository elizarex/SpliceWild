from under_base import *
import sys
BOT="""(id)=>{/* plays a memory by stepping it */const G=unMG;G.pause=1;window.CAPS=[];const os=G.say;G.say=t=>{CAPS.push([+G.t.toFixed(1),t]);document.querySelector('#unmem p').textContent=t;document.querySelector('#unmem p').style.opacity=1};
 window.STEPM=(sec)=>{for(let i=0;i<sec*30&&!G.over;i++){const kh=G.kh||'';G.K={};G.H={};const lt=G.lt;
   if(id===0){const p=G.P.find(p=>p.s<3&&p.x>G.me.x-200);if(kh.startsWith('s:')&&lt>1)G.H.s=1;else if(p&&p.s===2){}else if(p&&Math.abs(p.x-G.me.x)<120){}else if(!G.small.up)G.K.r=1}
   if(id===1){if(G.ph===0){const b=(G.beat%1.6)/1.6;if(b>.05&&b<.2&&G.can)G.H.s=1}else if(G.ph===1){if(G.me.tilt<.16)G.K.r=1;else if(G.me.tilt>.3)G.K.l=1}}
   if(id===2){if(kh.startsWith('zx')){G.H[window.MODE||'x']=1}else if(!G.D.some(d=>d.s===1&&d.t<4.5))G.K.r=1}
   if(id===3){if(G.ph==='do'&&G.pt>.3){const s=G.seq[G.r];G.H[s[G.q.length]]=1;G.pt=0}}
   if(id===4){if(kh.startsWith('lr'))G.K.r=1;if(kh.startsWith('c')&&G.man.t>3.4)G.H.c=1;if(kh.startsWith('s:')&&lt>2)G.H.s=1}
   G.step(1/30)}G.draw();return[+G.t.toFixed(1),G.over]}}"""
with sync_playwright() as p:
    b,pg=ub(p,1280,720);E=pg.evaluate
    E("()=>{window.BADSND={};const o=snd;const k0=console.warn;unEnter(0)}")
    for id in [int(v) for v in sys.argv[1].split(',')]:
        fr=[];E("i=>{window.DONE=null;unShadow(i).then(v=>window.DONE=v)}",id);pg.wait_for_timeout(300);E(BOT,id);r=[0,0]
        for q in range(60):
            r=E("s=>STEPM(s)",float(sys.argv[2]));pg.wait_for_timeout(60);
            if r[1]:break
            fr.append(shot(pg))
        pg.wait_for_timeout(1300);print(id,r,E("()=>[DONE,!!document.getElementById('unmem')]"),len(fr));print('\n'.join(f'   {t} {s}' for t,s in E("()=>CAPS")))
        sheet(fr,5,f'/tmp/UM{id}.png',2)
        from PIL import Image
        i=Image.open(f'/tmp/UM{id}.png').convert('RGB');i.thumbnail((1920,1920));i.save(f'/tmp/UM{id}.png')
    print(pg.bad[:4]);b.close()
