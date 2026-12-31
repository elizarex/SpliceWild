import subprocess,re,json,base64,numpy as np,os
R=44100;W='/home/claude/w_cine/'
def dec(p,ss=None,t=None):
    a=['ffmpeg','-v','error']+(['-ss',str(ss),'-t',str(t)] if ss is not None else [])+['-i',p,'-ac','1','-ar',str(R),'-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).copy()
def trim(x,cap,fade=.04):
    p=np.abs(x).max() or 1;i=np.where(np.abs(x)>p*.012)[0];x=x[max(0,i[0]-60):i[-1]+400][:int(cap*R)];n=min(len(x)//3,int(fade*R));x=x.copy();x[-n:]*=np.linspace(1,0,n);return x
def even(x,pk=.8,target=.2):
    n=int(.05*R);r=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same').max());g=min(target/r,pk/np.abs(x).max());return x*g
clips=[];cap={'cursor':.16,'confirm':.6,'ko_sfx':1.7,'counter_ko_sfx':2.6,'power_charge':3.0,'battle_ui_common':.4}
D='/home/claude/snd/named/'
for f in sorted(os.listdir(D)):
    n=f[:-4];clips.append((n.replace('-',''),even(trim(dec(D+f),cap.get(n,2)))))
old=open(W+'js/clips2.js').read();at=dict((k,(float(a),float(b))) for k,a,b in re.findall(r'(\w+):\[([\d.]+),([\d.]+)\]',re.search(r'CLIPS2_AT=\{[^}]*\}',old).group(0)))
open('/tmp/o2.mp3','wb').write(base64.b64decode(re.search(r"CLIPS2_MP3='([^']+)'",old).group(1)))
o2=dec('/tmp/o2.mp3')
for k,(a,b) in at.items():
    if re.match(r'(bone|crack|f(dirt|leaf|wood|metal|wall)|bass|sub)\d',k):clips.append((k,o2[int(a*R):int((a+b)*R)].copy()))
def build(clips,out,rate):
    buf=[np.zeros(int(.05*R),np.float32)];t=.05;A={}
    for n,x in clips:A[n]=[round(t,4),round(len(x)/R,3)];buf+=[x.astype(np.float32),np.zeros(int(.07*R),np.float32)];t+=(len(x)+int(.07*R))/R
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',rate,out],input=np.concatenate(buf).tobytes(),check=True)
    return A,t
A,t=build(clips,'/tmp/n2.mp3','56k')
s=json.dumps(A,separators=(',',':')).replace('"','')
open(W+'js/clips2.js','w').write("/* The Boss's sounds in one strip: 75 by their own names, then body falls, bones and bass. Made by tools/pack_sounds.py. */\nconst CLIPS2_AT="+s+";\nconst CLIPS2_MP3='"+base64.b64encode(open('/tmp/n2.mp3','rb').read()).decode()+"';\n")
print('new',len(A),round(t,1),'s',os.path.getsize(W+'js/clips2.js')//1024,'KB')
# the old strip without what is replaced
old=open(W+'js/clips.js').read();AT=json.loads(re.search(r'CLIPS_AT=(\{[^}]*\})',old).group(1))
raw=re.search(r'CLIPS_MP3=(["\'])([^"\']+)\1',old).group(2);open('/tmp/o1.mp3','wb').write(base64.b64decode(raw));o1=dec('/tmp/o1.mp3')
gone=set('hit punch face strong strong2 bigdry bigwet whoosh jump sjump swish fall17 fall18 fall19a fall19b tele1 tele2 skid power charge gain'.split())
keep=[(k,o1[int(a*R):int((a+b)*R)].copy()) for k,(a,b) in AT.items() if k not in gone]
A1,t1=build(keep,'/tmp/n1.mp3','72k')
h=old[:old.index('const') if 'const' in old else 0]
open(W+'js/clips.js','w').write(h+'const CLIPS_AT='+json.dumps(A1)+';\nconst CLIPS_MP3="'+base64.b64encode(open('/tmp/n1.mp3','rb').read()).decode()+'";\n')
print('old',len(AT),'->',len(A1),round(t1,1),'s',os.path.getsize(W+'js/clips.js')//1024,'KB','peak',round(float(np.abs(o1).max()),2))
