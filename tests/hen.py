"""Dorcas Penny's hen, with real fights. python3 tests/hen.py classic|brawl|death 0,1,2 1"""
import sys,time;sys.path.insert(0,''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'')
from story_h import *
M=sys.argv[1];PK=[int(x) for x in sys.argv[2].split(',')];REAL=sys.argv[3]=='1'
with sync_playwright() as p:
    b,pg=boot(p,640,360);E=pg.evaluate;E("()=>{window.GFX_LOCK=1;setGfx({lines:120,aa:0});RIB(1);S.steps=5000;S.timing='auto'}")
    E("m=>{S.bmode=m;S.timing='auto'}",M)
    for k in PK:
        E("r=>{FAKE=r?0:1;delete sgS().done['c60.hen'];mode='world';for(const c of S.party){c.lv=30;c.hp=maxHp(c)}}",REAL);print('at',E("()=>GOTO('c60.hen')"));E("k=>GO('c60.hen',k)",k);t=time.time();last=0;ps=''
        while time.time()-t<150:
            r=E("()=>{if(FIN)return ['fin'];if(B&&!FAKE&&!window.KO1){B.b.a(1).c.hp=Math.min(B.b.a(1).c.hp,1);if(!BW){const k=document.querySelector('#acts .mv:not(:disabled)')||document.querySelector('#acts button:not(:disabled)');k&&k.click()}else BW.f[1].c.hp=0}if(!$('talk').hidden&&talkNext)NEXT();return [mode,!!RS,$('talk').hidden,$('who').textContent+':'+$('said').textContent.slice(-40),B?B.mode+' '+$('line').textContent.slice(0,50):'',!!film]}")
            if r!=ps:last=time.time();ps=r
            if r[0]=='fin' or time.time()-last>25:break
            pg.keyboard.press('z') if REAL else 0
            pg.wait_for_timeout(90)
        print(M,'pick',k,r,round(time.time()-t),E("()=>[FIN,window.RES&&String(RES).slice(0,200),mode,!!RS,$('hud').hidden,sgBusy]"),flush=True)
        if r[0]!='fin':pg.screenshot(path=f'/tmp/hen_{M}{k}.png');break
    print(pg.bad[:3]);b.close()
