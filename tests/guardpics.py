"""Teammates jumping in, one row for each kind of body: in the air, the blow, holding, leaving.
   python3 tests/guardpics.py out.png [side 0|1]"""
import sys,os,io;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
from PIL import Image
GO="""([ids,side])=>{const r=makeRng('gp'),T=[SP[20],...ids.map(i=>SP[i])].map(c=>spawn(c,20,r)),O=[spawn(SP[41],20,r)];mode='talk';S.fast=false;startBattle(side?O:T,side?T:O,{biome:'meadow',trainer:1,foeName:'Bruno'});0}"""
PICK="""()=>{const w=[f=>f==='bird',f=>/^(brute|hulk|kaiju)$/.test(f),f=>/^(finny|torpedo|discus|puffball)$/.test(f),f=>/^(snake|worm|wyrm)$/.test(f),f=>f==='quad',f=>/^(blob|floater|ghost)$/.test(f)],o=[];for(const t of w){const i=SP.findIndex((c,i)=>{if(!c||i<8||c.queen||c.titan)return false;try{return t(monBuild(spawn(c,20,makeRng('z'))).f.torso)}catch(e){return false}});if(i>=0)o.push(i)}return o}"""
def main():
  out=sys.argv[1];side=int(sys.argv[2]) if len(sys.argv)>2 else 0
  with sync_playwright() as p:
    b,pg=start(p,960,540);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    ids=E(PICK);print('bodies',ids);rows=[]
    for k in range(0,len(ids),5):
      part=ids[k:k+5];E(GO,[part,side]);pg.wait_for_function("()=>B&&B.wait&&document.querySelector('#acts .mv')",timeout=120000);pg.wait_for_timeout(500)
      for j in range(len(part)):
        v=['normal','perfect','late'][j%3];assert E("([s,i,v])=>gdStart(s,i,v)",[side,j+1,v])!=False
        S=[pg.screenshot()];pg.wait_for_timeout(700);E("s=>{gdHit(s)}",side)
        for w in(0,60,260):pg.wait_for_timeout(w);S.append(pg.screenshot())
        rows.append(S);pg.wait_for_timeout(1500)
      E("()=>{finish('run')}") if False else None
      pg.reload() if False else None
      if k+5<len(ids):break
    im=Image.new('RGB',(4*480,len(rows)*270))
    for y,S in enumerate(rows):
      for x,q in enumerate(S):im.paste(Image.open(io.BytesIO(q)).convert('RGB').resize((480,270)),(x*480,y*270))
    im.save(out);print('errors',er[:3]);b.close()
main()
