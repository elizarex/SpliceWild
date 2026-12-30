// Casework is opt-in. Reopening a file never starts a battle or repeats payment.
(()=>{
  let busy=false;
  const button=el('button',{id:'csDoor',hidden:true,style:'position:absolute;left:50%;top:12%;transform:translateX(-50%);padding:5px 12px;min-height:0;height:auto;line-height:1.2;font:bold 14px Arial;color:white;background:#080d1bef;border:1px solid #79d9ff;border-radius:4px;pointer-events:auto'});
  $('hud').append(button);
  const free=()=>!busy&&!$('hud').hidden&&!film&&csHere()&&S.party?.length;
  setInterval(()=>{
    const show=!!free();
    if(button.hidden===show)button.hidden=!show;
    if(!show)return;
    const q=S.got.csFiles?.[csAddress(room).id];
    const title=q?.win&&q.seen?'Local file ✓':q?.pc?'Local file · Duel':q?.loot?'Local file · PC':'Local file';
    if(button.textContent!==title)button.textContent=title;
  },240);
  button.onclick=()=>{
    if(!free())return;
    const R=room,a=csAddress(R),town=W.towns.find(t=>t.id===a.city);
    const stories=csStories[a.city]||csStories.c;
    const base=stories[a.d+1]||stories[0],lead=S.party.find(c=>c.hp>0)||S.party[0];
    const text=s=>s.replaceAll('{town}',()=>town?.n||a.place).replaceAll('{pal}',()=>nameOf(lead));
    const seed=hashStr(W.seed+'|'+a.id)>>>0;
    const files=S.got.csFiles??={};
    const q=files[a.id]??={city:a.city,d:a.d,place:a.place};
    // The first completed interview owns this district's main story.
    // Other addresses draw a separate incident from their building type.
    const resolved=Object.values(files).filter(x=>x.city===a.city&&x.d===a.d&&x.met);
    if(!q.met&&resolved.length){
      const aliases={plat:'office',station:'office',ven:'club',ct_in:'flat',ct_store:'shop',ct_home:'house',ct_lobby:'tower',ct_hall:'office',den:'dojo',canteen:'cafe',cinema:'theatre',cage:'gym',mill:'factory',bakery:'cafe',clinic:'lab',university:'school'};
      const k=a.kind.replace(/^(v|nl|hl)_/,'');
      const group=csExtras[k]?k:aliases[k]||(/night|bar|pub|club/.test(k)?'bar':'lounge');
      const pool=csExtras[group];
      if(pool){
        const offset=resolved.filter(x=>x.extra===group).length;
        q.extra=group;q.index=((hashStr(a.city+a.d+group)>>>0)+offset)%pool.length;
      }
    }
    const side=csExtras[q.extra]?.[q.index];
    const st=!side?base:{
      ...base,title:'Local report · '+side.who,npc:side.who,
      intro:[side.lead,'The district file says “'+base.title+'”. This happened on the same shift.'],
      ask:['Show me what changed.','Let {pal} take the lead.'],
      replies:[['You can read my account on the local PC once you find the evidence.'],
        ['Your partner has picked up a scent. I will keep the door open.']],
      clue:side.lead,spots:side.spots,found:side.find,pc:[side.mail],
      duel:side.fight,win:[side.after],bond:'{pal} scratches a small tick beside the address.'
    };
    const btn=(key,label,fn)=>el('button',{'data-case':key,style:'font:bold 15px Arial;padding:7px 12px;margin:4px 6px 0 0;height:auto;min-height:0;white-space:normal',
      onclick:()=>{if(!busy&&room===R&&mode==='world')fn()}},label);
    const show=(title,lines,actions,pc=false)=>{
      const portrait=el('canvas.csHead',{width:192,height:192,'aria-label':st.npc});
      const h=hashStr(st.npc)>>>0;
      const look={...LOOKS[h%LOOKS.length],shirt:LOOKS[(h>>>8)%LOOKS.length].shirt};
      const wild=title==='Signal behind the wall',partner=title.startsWith('Found ')||title==='Signal resolved';
      const image=wild?pic(csCreature(a),192):partner?pic(lead,192):personSnap(look,q.win?'happy':'');
      portrait.getContext('2d').drawImage(image,0,0,192,192);
      csPanel(title,pc?'#08715c':'#204b98',()=>[el('section.csCard',{style:'--case:'+(pc?'#81ffd4':'#ffd17c')},
        portrait,el('div',el('b',title),el('small',a.place),lines.map(line=>el('p',text(line))),actions),
        el('button.csExit',{onclick:closePanel,'aria-label':'Close file'},'\u00d7'))]);
    };
    const back=()=>btn('back','Back to file',home);
    const book=()=>btn('atlas','Island atlas',csAtlas);
    const change=()=>{hud();save(true)};
    const witness=()=>show(st.npc,st.intro,[...st.ask.map((line,i)=>btn('ask'+i,text(line),()=>{
      if(!q.met){q.met=true;q.pick=i;change()}
      show(st.npc,[...st.replies[i],st.clue],[btn('track','Search',search),back()]);
    })),back()]);
    function search(){
      const first=seed%3,order=[first,(first+1)%3,(first+2)%3];
      show('Follow the clue',[st.clue],[
        ...order.map(i=>btn('spot'+i,text(st.spots[i]),()=>{
          if(i)return show(st.spots[i],['Just dust. '+nameOf(lead)+' sneezes, then points you back.'],[btn('again','Try again',search),back()]);
          if(q.loot)return home();
          const reward=csLoot(a);
          if(!reward.grant())return toast('Make room in your bag first.');
          q.loot=true;change();snd('heal');
          show('Found · '+reward.label,[st.found,st.bond],[btn('pc','Read the local PC',pc),back()]);
        })),back()
      ]);
    }
    function pc(){
      if(!q.pc){q.pc=true;change()}
      const message=String(seed%10000).padStart(4,'0');
      show('Local PC / '+message,[...st.pc,q.route?(q.route===1?'Reply sent to '+st.npc+'.':'Trace sent to your partner.'):'Choose who gets the lead. Both routes stay open.'],
        [btn('reply','Reply to '+st.npc,()=>route(1)),btn('trace','Trace a hidden monster',()=>route(2)),back()],true);
    }
    function route(n){
      if(!q.route){q.route=n;change()}
      if(n===1)return show(st.npc,q.win?st.win:[st.duel],
        [q.win?null:btn('fight','Accept battle',()=>fight(false)),back()]);
      const c=csCreature(a);
      show('Signal behind the wall',q.seen?['The trail goes quiet. Your partner knows that scent now.']:
        [nameOf(lead)+' follows the pulse. A level '+c.lv+' '+nameOf(c)+' is hiding here.','You can try to tame it. Leave now to come back later.'],
        [q.seen?null:btn('wild','Approach',()=>fight(true)),back()]);
    }
    async function fight(wild){
      if(busy||(wild?q.seen:q.win))return;
      if(!S.party.some(c=>c.hp>0))return toast('Rest your team first.');
      busy=true;button.hidden=true;closePanel();P.path=[];hold=after=null;keys.clear();
      try{
        const lv=clamp(Math.max(...S.party.map(c=>c.lv)),2,50);
        const team=wild?[csCreature(a)]:themeTeam('file'+a.id,st.types,lv,lv>=15?1:0).slice(0,Math.min(3,S.party.length));
        const r=await startBattle(S.party,team,{biome:W.biome(R.ox??S.x,R.oy??S.y),noScar:1,
          ...(wild?{}:{trainer:1,foeName:st.npc,smart:lv>18?1:0})});
        const ok=r.over==='win'||wild&&r.over==='tame';
        if(ok){
          if(wild)q.seen=true;
          else {q.win=true;addLove(lead,q.route===1?4:2)}
          if(r.over==='tame'){
            const c=r.b.a(1).c;addMon(c);c.hp=Math.max(c.hp,Math.round(maxHp(c)*.5));
            if(q.route===2)addLove(c,3);
          }
        }
        await settle(r);
        if(ok&&room===R){
          change();
          show(wild?'Signal resolved':st.title,wild?[r.over==='tame'?'A new friend joins you.':'The creature heads for open ground.',st.bond]:[...st.win,st.bond],[back()]);
        }
      }finally{busy=false}
    }
    function home(){
      show(st.title,q.met?[q.loot?st.found:st.clue,
        [q.loot?'Cache found':'Search pending',q.pc?'PC read':'PC locked',q.win?'Duel won':'Duel open',q.seen?'Signal clear':'Signal active'].join('  /  ')]:
        [st.npc+' has left a message for you.',st.intro[0]],[
        btn('talk',q.met?'Replay testimony':'Talk to '+st.npc,witness),
        q.met&&!q.loot?btn('track','Search',search):null,
        q.loot?btn('pc','Local PC',pc):null,
        q.pc?btn('duel',q.win?'After the duel':'Challenge',()=>route(1)):null,
        q.pc&&!q.seen?btn('signal','Hidden monster',()=>route(2)):null,book()]);
    }
    home();
  };
})();
