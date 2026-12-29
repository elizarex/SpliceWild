import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cbase import *
import time,json
from PIL import ImageDraw
HELP="""()=>{S.got.momHug=S.got.dadCoins=S.got.labThanks=1;const T=['b','c','e','f','h','i','k'];
 window.TXT=[];window.BATTLES=[];window.WINS=true;const real=startBattle;window.REALB=real;window.FAKE=1;
 startBattle=async(p,t,o)=>{if(!FAKE)return real(p,t,o);BATTLES.push([o.foeName,t.map(c=>nameOf(c)+' '+c.lv+' '+typesOf(c).join('/'))]);await wait(30);return{over:WINS?'win':'lose',b:null}};
 window.RIB=n=>{const w=rib().won;for(const k in w)delete w[k];for(const t of T.slice(0,n))w[t]=1;S.omen=0;for(const t of T)S.visited[t]=1;while(S.party.length<3)S.party.push(spawn(SP[[20,41,7][S.party.length]],20,makeRng('p'+S.party.length)));for(const c of S.party){c.lv=Math.max(c.lv,20);c.hp=maxHp(c)}};
 window.DONE=l=>{for(const k of l)sgS().done[k]=1};
 window.GOTO=(id)=>{const e=SAGA.find(e=>e.id===id);raT=0;const w=raWhere(e);const f=raStandNear(w.x,w.y,1.4,'g')||w;place(f.x,f.y);raTick(1);raT=0;raTick(1);const n=raList.get('ra_'+id);return n?[n.x,n.y,S.x,S.y,n.n]:['none',w,raOpenList().map(e=>e.id)]};
 window.GO=(id,k)=>{window.PICK=k||0;window.FIN=0;window.LAST='';if(room){const q=room.npcs.find(n=>n.id==='ra_'+id);if(q){S.x=q.x;S.y=q.y+1;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});P.trail={x:S.x+1,y:S.y,fx:S.x+1,fy:S.y,ox:S.x,oy:S.y}}}const e=SAGA.find(e=>e.id===id),n=raList.get('ra_'+id)||(room&&room.npcs.find(n=>n.id==='ra_'+id));raEv=n?{n,npc:e}:null;window.TXT=[];(n?raTalk(e,n):sgPlay(e)).then(r=>{FIN=1;window.RES=r}).catch(e=>{FIN=2;window.RES=String(e&&e.stack||e)})};
 window.NEXT=()=>{const t=$('talk');if(t.hidden||!talkNext)return 0;const c=$('choices').children;const s=$('who').textContent+'|'+$('said').textContent;if(typing){talkNext();return 1}if(c.length){TXT.push('  > '+c[Math.min(PICK,c.length-1)].textContent);c[Math.min(PICK,c.length-1)].click();return 3}talkNext();return 2};
 const os=say;say=function(n,l,k,o){for(const q of [].concat(l))TXT.push(n+': '+q);return os(n,l,k,o)};return[S.x,S.y]}"""
def boot(p,W=960,H=540,still=False):
    b,pg=start(p,W,H,**({'reduced_motion':'reduce'} if still else {}));bad=[];pg.on('pageerror',lambda e:bad.append(str(e)+(e.stack or '')[:500]));pg.on('console',lambda m:bad.append(m.text[:500]) if m.type=='error' and 'ERR_' not in m.text and 'Failed' not in m.text else 0)
    pg.evaluate(HELP);pg.bad=bad;return b,pg
ORDER=['c50.duck','c50.coin','c51.shoes','c51.tin','c52.map','c52.taken','c53.masks','c53.pie','c54.goat','c54.ines','c54.pond','c55.book','c55.supper','c56.bench','c56.stairs','c56.door','c57.dinner']
RIBN=[1,1,2,2,3,3,4,4,5,5,5,6,6,7,7,7,7]
def setup(pg,id):
    i=ORDER.index(id);pg.evaluate("([n,l])=>{RIB(n);DONE(['c01.ash','c01.rhyme','c01.man',...l]);S.steps=5000;raS().T=0;if(l.length)sgS().flag.ra_duck=1}",[RIBN[i],ORDER[:i]])
def run(pg,id,pick=0,shots=True,every=1,maxt=150):
    pg.evaluate("([i,k])=>GO(i,k)",[id,pick]);t=time.time();fr=[];last='';n=0
    while time.time()-t<maxt:
        st=pg.evaluate("()=>[FIN,!!RS,!$('talk').hidden&&!!talkNext,typing,$('said').textContent.length,$('who').textContent+$('said').textContent]")
        if st[0]:break
        if st[2]:
            if st[3]:pg.evaluate("()=>talkNext&&typing&&talkNext()")
            if shots and st[5]!=last or st[3]:
                pg.wait_for_timeout(420 if shots else 10)
                if shots and n%every==0:fr.append(shot(pg))
                n+=1
            last=pg.evaluate("()=>$('who').textContent+$('said').textContent");pg.evaluate("()=>NEXT()")
        pg.wait_for_timeout(30)
    return fr,pg.evaluate("()=>({fin:FIN,res:window.RES,mode,rs:!!RS,hud:$('hud').hidden,film:!!document.getElementById('film'),bat:BATTLES.splice(0),n:TXT.length})")
