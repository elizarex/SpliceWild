# Offline render. Python with numpy, scipy, lameenc. Run from repository root.
from pathlib import Path
import numpy as np, lameenc, wave, base64
from scipy.signal import butter,sosfilt
R=48000
tau=np.pi*2
def filt(x,f,kind='lowpass',order=2):
 return sosfilt(butter(order,f,kind,fs=R,output='sos'),x,axis=0)
def time(d):return np.arange(round(R*d))/R
def env(t,d):return np.minimum(t/.002,1)*np.clip((t[-1]-t)/d,0,1)
def note(n):return 440*2**((n-69)/12)
def noise(t):return rng.standard_normal(len(t))
def string(t,n,detune,lead=False,mute=False):
 pitch=detune+.09*np.exp(-t*40)
 if lead:
  pitch=pitch+.24*np.sin(t*34)*np.clip((t-.12)*5,0,1)
  if t[-1]>.52:pitch+=2*(np.clip((t-.10)*(2 if t[-1]>1 else 6),0,1)-1)-.7*np.clip((t-t[-1]+.1)*10,0,1)
 phase=tau/R*np.cumsum(note(n+pitch))
 z=np.zeros_like(t)
 for k in range(1, min(21,int(12000/note(n)))):
  z+=np.sin(phase*k*(1+k*k*.000012))*np.sin(k*1.18)*np.exp(-t*(.42+.19*k+(11 if mute else 0)))/k**.85
 return z+.135*noise(t)*np.exp(-t*240)
def amp(z,lead=False):
 pre=filt(z,170 if lead else 90,'highpass')
 z=np.tanh(pre*6+.23*np.tanh(pre*19))
 z=filt(z,5100,'lowpass',4)
 return filt(z,90,'highpass')+.45*filt(z,[1250,2200],'bandpass')+.65*filt(z,[125,250],'bandpass')
def drum(k):
 t=time([.4,.4,.17,1.65,.44][k]);a=noise(t)
 if k==0:z=np.sin(tau*(53*t+1.38*(1-np.exp(-t*75))))*np.exp(-t*11)+a*.26*np.exp(-t*420)
 if k==1:z=.78*np.sin(tau*(183*t+.61*(1-np.exp(-t*125))))*np.exp(-t*25)+filt(a,[1100,11500],'bandpass')*.69*np.exp(-t*13)
 if k in (2,3):z=filt(a,6300,'highpass')*np.exp(-t*(46 if k==2 else 2.9))*(.75+.25*np.sin(t*2800))
 if k==4:z=(np.sin(tau*(133*t-29*t*t))+.3*a)*np.exp(-t*10)
 return z*env(t,.03)
def render(name,bpm,key,prog,riff,mel,seed):
 global rng
 rng=np.random.default_rng(seed)
 step=15/bpm;N=round(512*step*R)
 out=np.zeros((N,2));lead=np.zeros_like(out);kit=np.zeros_like(out)
 def put(buf,beat,x,vol,pan=0):
  pos=round(beat*step*R)%N;end=min(N-pos,len(x))
  a=x[:,None]*(vol*np.sqrt([1-pan,1+pan]))
  buf[pos:pos+end]+=a[:end]
  if end<len(x):buf[:len(x)-end]+=a[end:]
 drums=[drum(k) for k in range(5)]
 for bar in range(32):
  p=16*bar;root=key+prog[bar%8]
  for u in range(0,16,2):
   put(kit,p+u,drums[2],.12 if u%4 else .19,.43)
  for u in ([0,3,6,8,10,14] if bar%2==0 else [0,2,6,7,10,11,14,15]):
   put(kit,p+u,drums[0],.87)
  for u in [4,12]:put(kit,p+u,drums[1],.81,-.1)
  if bar%4==0:put(kit,p,drums[3],.36,(-1)**(bar//4)*.65)
  if bar%4==3:
   for u in range(12,16):put(kit,p+u,drums[4 if u>12 else 1],.52,(u-14)*.4)
  for u in range(0,16,2):
   t=time(1.98*step);f=note(root-12+(7 if u==14 and bar%2 else 0))
   put(out,p+u,np.tanh(1.5*np.sin(tau*f*t)+.49*np.sin(tau*2*f*t))*env(t,.028),.46)
  for pan in [-.88,.88]:
   t=time(20*step)
   for j in (12,19,26):
    phi=tau*note(root+j+pan*.071)*t+.32*np.sin(t*5)
    put(out,p,np.sin(phi)*env(t,step*4)*np.minimum(1,t*3),.102 if 16<=bar<24 else .078,pan)
   grid=riff if bar<8 or bar>=24 else [0,6,10,12,14] if bar<16 else [0,10]
   for u,v in zip(grid,grid[1:]+[16]):
    muted=v-u<=2 and u!=0
    t=time(step*(v-u)*(.77 if muted else .995))
    n=root+(2 if bar%4==3 and u>=14 else 0)
    z=sum(string(t,n+j,rng.normal(0,.034),mute=muted) for j in (0,7,12))
    put(out,p+u+rng.uniform(0,.047),amp(z)*env(t,.014),.21,pan)
  seq=mel[bar%4];at=0
  if 16<=bar<24:
   # Half-time lead breaks, with a whole-tone pull and a long vibrato tail.
   seq=[[(7,24),(5,4),(3,4)],[],[(10,8),(12,24)],[],[(15,20),(14,4),(10,8)],[],[(7,6),(5,4),(3,2),(2,4)],[(0,16)]][bar-16]
  if bar>=24:seq=mel[(bar+2)%4]
  for j,d in seq:
   t=time(step*d*.997);n=key+24+j+(12 if 12<=bar<16 or bar>=28 else 0)
   z=amp(string(t,n,0,True),True)*env(t,.04)
   z+=.22*filt(z,[950,1800],'bandpass')*np.sin(t*5.1)
   put(lead,p+at,z,.28)
   if 8<=bar<12 or 24<=bar<28:put(lead,p+at+.03,amp(string(t,n+7,.03,True),True)*env(t,.05),.13,.45)
   at+=d
  assert at in (0,16,32)
 out+=lead+kit
 for i in range(1,5):out+=np.roll(lead[:,::(-1 if i%2 else 1)],round(i*step*3*R),axis=0)*.34**i
 for i,d in enumerate([.026,.038,.057,.085,.103,.126,.148,.182,.225]):
  out[:,i%2]+=np.roll(kit[:,0]+lead[:,1],round(d*R))*.087*.85**i
 out=.94*np.tanh(filt(out,32,'highpass')*1.04)
 out*=np.minimum(1,np.minimum(np.arange(N),np.arange(N)[::-1])/100)[:,None]
 raw=(out*32767).astype('<i2').tobytes()
 with wave.open('../'+name+'.wav','wb') as w:
  w.setparams((2,2,R,0,'NONE','NONE'));w.writeframes(raw)
 enc=lameenc.Encoder();enc.set_bit_rate(256);enc.set_in_sample_rate(R);enc.set_channels(2);enc.set_quality(2)
 mp=enc.encode(raw)+enc.flush()
 Path('../'+name+'.mp3').write_bytes(mp)
 Path('music').mkdir(exist_ok=True)
 Path('music/'+name+'.js').write_text("ixRecord('"+name+"',"+str(N)+",'"+base64.b64encode(mp).decode()+"');\n")
 print(name,N,np.sqrt(np.mean(out**2)),flush=True)
render('Skywire',168,40,[0,-4,-2,-5,0,-4,3,-2],[0,3,4,6,8,10,11,14],[
 [(7,6),(10,2),(12,8)],[(15,4),(14,2),(12,2),(7,4),(3,4)],[(5,3),(7,3),(10,2),(14,8)],[(12,6),(10,2),(7,2),(5,2),(3,2),(2,2)]],11)
render('Redline',154,38,[0,3,-2,-4,0,5,-2,-5],[0,2,3,6,8,11,12,14],[
 [(12,4),(10,2),(7,2),(5,3),(7,3),(3,2)],[(10,8),(12,4),(15,4)],[(14,6),(10,2),(5,6),(7,2)],[(8,3),(7,3),(5,2),(3,4),(2,4)]],12)
render('IronTide',180,36,[0,1,0,-2,5,1,-4,-5],[0,1,2,4,7,8,9,10,12,14],[
 [(0,3),(1,1),(7,8),(6,4)],[(5,4),(8,4),(13,8)],[(12,2),(10,2),(8,2),(7,2),(3,4),(0,4)],[(2,4),(3,2),(5,2),(7,4),(11,4)]],13)
render('Afterlight',162,42,[-4,-2,0,3,-4,-2,-5,0],[0,4,6,7,10,12],[
 [(3,8),(7,4),(8,4)],[(10,6),(9,2),(5,4),(2,4)],[(7,4),(12,8),(14,2),(15,2)],[(14,4),(12,2),(10,2),(7,3),(5,3),(3,2)]],14)
