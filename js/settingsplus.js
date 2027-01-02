/* The first choice is the default. Device settings keep their existing
   localStorage writers, so changing island never changes the renderer. */
const stpRows=(()=>{
  const groups=[
    ['Audio',[
      {key:'mute',name:'Sound',choices:[[false,'On'],[true,'Off']]},
      {key:'music',name:'Music volume',choices:[['normal','Normal'],['low','Low'],['off','Off']],
        hint:()=>S.mute?'Turn sound on to hear the selected volume.':''}
    ]],
    ['Accessibility',[
      {key:'text',name:'Dialogue',choices:[['','Typed out'],['instant','Instant']]},
      {key:'timing',name:'Combo timing',choices:[['normal','Normal'],['relaxed','Relaxed'],['auto','Automatic']],
        hint:()=> 'Relaxed gives you more time and lets you hold the button to push a ring. Automatic handles combos and rings for you.'}
    ]],
    ['Battles',[
      {key:'bmode',name:'Battle system',choices:[['classic','Classic'],['death','Deathblow'],['brawl','Brawl']],
        hint:()=>BM_SAY[S.bmode]||BM_SAY.classic},
      {key:'fast',name:'Battle speed',choices:[[false,'Normal'],[true,'Fast']]}
    ]],
    ['Picture',[
      {key:'camFollow',name:'Camera turns',choices:[[false,'Manually'],[true,'Automatically']]},
      {key:'zbuf',name:'Z-buffer',choices:[[false,'Off'],[true,'On']],apply:v=>U.uSort.value=v?0:1}
    ]],
    ['This device',[
      {name:'Anime light',choices:[[true,'On'],[false,'Off']],read:()=>!!U.uToon.value,apply:v=>toonSet(v)},
      {name:'Picture detail',choices:[[true,'Sharp'],[false,'Chunky']],read:()=>picSet.on,apply:v=>picSet(v)}
    ]]
  ];
  const valid=(item,v)=>item.choices.some(([k])=>k===v)?v:item.choices[0][0];
  const clean=cleanSave;
  cleanSave=function(raw){
    const d=clean(raw);
    for(const [,items] of groups)for(const item of items){
      if(item.key&&d[item.key]!==undefined)d[item.key]=valid(item,d[item.key]);
    }
    return d;
  };
  function write(item,v){
    if(item.key)S[item.key]=v;
    if(item.apply)item.apply(v);
  }
  // Update the existing buttons so focus, scroll and any pasted code survive.
  return ()=>groups.map(([title,items])=>{
    const refresh=[];
    function update(){
      for(const paint of refresh)paint();
      if(items.some(i=>i.key))save();
    }
    const heading=el('div.row',el('h3',{style:'margin-right:auto'},title),
      el('button',{ariaLabel:'Reset '+title,onclick:()=>{
        for(const item of items)write(item,item.choices[0][0]);
        update();
        toast(title+' reset.');
      }},'Reset'));
    const rows=items.map(item=>{
      const buttons=item.choices.map(([v,label])=>el('button',{
        onclick:()=>{write(item,v);update()}
      },label));
      const hint=item.hint?el('p.tiny',{style:'margin-top:6px','aria-live':'polite'}):null;
      const paint=()=>{
        const value=valid(item,item.read?item.read():S[item.key]);
        buttons.forEach((button,i)=>{
          const chosen=item.choices[i][0]===value;
          button.classList.toggle('sun',chosen);
          button.setAttribute('aria-pressed',String(chosen));
        });
        if(hint){hint.textContent=item.hint();hint.hidden=!hint.textContent}
      };
      paint();refresh.push(paint);
      return [el('div.row',{role:'group',ariaLabel:item.name,style:'margin-top:6px;flex-wrap:wrap'},
        el('b',{style:'min-width:9em'},item.name),buttons),hint];
    });
    return [heading,...rows];
  });
})();
