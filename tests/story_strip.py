from story_h import *
E=int(sys.argv[4]) if len(sys.argv)>4 else 1
with sync_playwright() as p:
    b,pg=boot(p);pg.set_viewport_size({'width':800,'height':450})
    for id in sys.argv[2].split(','):
        setup(pg,id);g=pg.evaluate("i=>GOTO(i)",id)
        if g[0]=='none' and g[1].get('room'):
            pg.evaluate("i=>{const w=raWhere(SAGA.find(e=>e.id===i));enterRoom(w.room)}",id);pg.wait_for_timeout(1300);g=pg.evaluate("i=>[room&&room.n,room&&room.npcs.map(n=>n.n)]",id)
        pg.wait_for_timeout(500);fr=[shot(pg)];t=time.time();f,r=run(pg,id,int(sys.argv[3]),True,E);fr+=f;print(id,g,round(time.time()-t),r);
        pg.evaluate("()=>{if(room)closeRoom()}");sheet(fr,5,sys.argv[1]+id+'.png',2)
    print('ERR',pg.bad[:4]);b.close()
