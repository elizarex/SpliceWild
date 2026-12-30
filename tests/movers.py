"""Every monster of a range stands, walks, strikes, is hit and falls. Measured: broken numbers, feet under the floor, parts that fly off. python3 tests/movers.py [from] [to]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
JS="""i=>{const c=spawn(SP[i],20,makeRng('v'+i)),m=monModel(c),R=m.userData.rig,B=m.userData.body,geo=B.geometry,P=geo.attributes.position,S=geo.attributes.mmSlot,pose=m.userData.mat.uniforms.mmPose.value,b=monBuild(c);R.next=1e9;let t=1;
 const run=(s,w)=>{for(let k=0;k<s*60;k++){t+=1/60;m.userData.tick(t,w)}},look=()=>{m.updateMatrixWorld(true);B.onBeforeRender();let lo=1e9,far=0;for(let q=0;q<P.count;q+=3){const x=P.getX(q),y=P.getY(q),z=P.getZ(q),o=S.getX(q)*16,X=pose[o]*x+pose[o+4]*y+pose[o+8]*z+pose[o+12],Y=pose[o+1]*x+pose[o+5]*y+pose[o+9]*z+pose[o+13],Z=pose[o+2]*x+pose[o+6]*y+pose[o+10]*z+pose[o+14];if(!(X===X&&Y===Y&&Z===Z))return[NaN,NaN];if(Y<lo)lo=Y;const d=Math.hypot(X,Y-1,Z);if(d>far)far=d}return[lo,far]};
 const r={n:SP[i].nm.join(''),t:b.f.torso,ik:R.ik?R.ik.length:0,bad:[]};run(.8,0);const[lo,far]=look();r.lo=+lo.toFixed(2);const chk=(n,w,k)=>{const[a,f]=look();if(a!==a)r.bad.push(n+' broken number');else{if(a<Math.min(lo,-.02)-w)r.bad.push(n+' floor '+(a-lo).toFixed(2));if(f>far*k+(n==='slam'?1.6:.35))r.bad.push(n+' flies '+(f/far).toFixed(2))}};
 if(lo<-.13)r.bad.push('stands '+lo.toFixed(2)+' under the floor');if(lo>.2&&!R.hover)r.bad.push('stands '+lo.toFixed(2)+' above the floor');
 for(let k=0;k<6;k++){run(.12,1);chk('walk',.16,1.3)}run(.6,0);for(const s of STRIKES[b.f.torso]||['bite']){R.play(s,700);for(let k=0;k<4;k++){run(.15,0);chk(s,.4,2)}run(.5,0)}R.play('hit',500);run(.2,0);chk('hit',.4,1.8);run(.6,0);chk('after',.12,1.25);R.play('ko',900,{keep:1});run(1.1,0);chk('ko',.6,1.8);freeModel(m);return r}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=start(p);n=pg.evaluate('()=>SP.length');a=int(sys.argv[1]) if len(sys.argv)>1 else 356;z=int(sys.argv[2]) if len(sys.argv)>2 else n;bad=0;ik=0
        for i in range(a,z):
            r=pg.evaluate(JS,i);ik+=r['ik']>0
            if r['bad']:bad+=1;print(i,r['n'],r['t'],r['lo'],'; '.join(dict.fromkeys(r['bad']))[:200])
        print(f'{z-a} monsters, {ik} with legs that stand by themselves, {bad} to look at');b.close()
