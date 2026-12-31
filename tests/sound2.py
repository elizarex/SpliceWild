# the new sounds: they decode, every name plays, and ten at once stays under 0 dB
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
from cbase import start
from playwright.sync_api import Page
_g=Page.goto;Page.goto=lambda s,u,**k:_g(s,u,wait_until='domcontentloaded',timeout=90000)
NAMES="blip tap uiback uitab uisave uiopen uiclose uierr coin step block hit punch hit2 big smash ko boom bone fallbody fall thud bassdrop buildup charge".split()
with sync_playwright() as p:
    b,pg=start(p)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.evaluate("()=>{S.mute=false;snd('tap')}");pg.wait_for_function('()=>SF2.buf',timeout=15000)
    r=pg.evaluate("""async names=>{SF2.log=[];for(const n of names){SF2.at={};snd(n)}const played=SF2.log.length;
      const takes=[];for(let i=0;i<8;i++){SF2.at={};SF2.log=[];snd('blip');takes.push(SF2.log[0])}
      SF2.at={};SF2.log=[];snd('uierr');snd('uierr');const cool=SF2.log.length;
      S.mute=true;SF2.at={};SF2.log=[];snd('ko');const muted=SF2.log.length;S.mute=false;
      const real=AC,oc=new OfflineAudioContext(1,44100*4,44100);AC=oc;aOut_=null;SF2.at={};
      for(const c of['bass','heavy','crack','bone','fdirt','boom','sub','rise','light','guard'])sf2Play(c);
      const d=(await oc.startRendering()).getChannelData(0);let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));AC=real;aOut_=null;
      const bad=Object.entries(CLIPS2_AT).filter(([k,[a,l]])=>a+l>SF2.buf.duration+.05).map(x=>x[0]);
      return{played,repeat:takes.some((t,i)=>i&&t===takes[i-1]),cool,muted,peak:+pk.toFixed(3),bad,clips:Object.keys(CLIPS2_AT).length,sec:+SF2.buf.duration.toFixed(1)}}""",NAMES)
    print(r,errs)
    ok=not errs and r['played']>=len(NAMES) and not r['repeat'] and r['cool']==1 and r['muted']==0 and 0<r['peak']<1 and not r['bad']
    print('PASS' if ok else 'FAIL');b.close();sys.exit(0 if ok else 1)
