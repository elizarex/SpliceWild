// The local switchboard. One conversation per neighbourhood and a separate
// report for each physical door. No keys in the island generator.
const csStories={},csExtras={};
const csNotes={
 a:['The spare bell','Linn','A bell rings under the path before the school run. Nobody ever goes down there.','the warm flagstone','Someone has been leaving a packed lunch beside the bell.','School cancelled in the frost. Bell duty continues for the hatchlings.','Ring once for home'],
 d:['An apple for Tuesday','Perrin','Every Tuesday the oldest tree drops exactly one green apple into my empty barrow.','the false bottom','A little tooth has carved Tuesdays into the wood.','Orchard closed for a season. Keep one tree for the creatures that planted it.','Leave the apple'],
 g:['The last rung','Kitt','Someone steals the last rung of our rope ladder every time it rains.','the root hollow','The wet rungs have been woven into a tiny raft.','Flood warning. Get the nest across before the trunk fills.','Help launch it'],
 j:['A warm footprint','Moss','I keep finding bare footprints in the frost. The snow melts around them for hours.','the boot rack','A nest of hand warmers glows in an old skate.','Power cut at the nursery. Little feet to the rescue again.','Follow the heat'],
 l:['One kite down','Joss','My sister sent a kite to the mainland. Every morning the same string is back here.','the jammed reel','A reply is folded into the tail. It has been round the island twice.','Dear Joss, I stayed. Look up when you get this.','Let out the line'],
 m:['Hollow bones','Dinah','The museum clock has stopped. Something inside the oldest fossil keeps perfect time.','the plaster cast','It is an egg. The tapping is getting faster.','Catalogue correction requested. Still alive is not an era.','Call the curator'],
 o:['Cold iron','Bram','The forge goes cold the minute I shut my eyes. I thought I was losing my touch.','the ash sieve','A small paw has drawn a circle around a cracked pipe.','Gas leak confirmed. Whoever put out that flame saved the street.','Thank the watch'],
 p:['The extra lap','Renn','The last runner finished at dusk. The timing gate still pings every ninety seconds.','the timing box','A strip of ribbon is caught on the lowest sensor.','Little league entry refused. Four feet are two too many.','Start a new class']
};
for(const [key,[title,npc,hook,spot,found,letter,plan]] of Object.entries(csNotes)){
  csStories[key]=[{title,npc,intro:[hook,'I filed it under lost property. They sent me back my own report.','Can you spare a moment?'],
    ask:[plan,'Let my partner investigate'],replies:[['I hoped you might say that.','Start here. I kept the key.'],['Good instincts. I will stand back.','Give them a moment to catch the scent.']],
    clue:'Take a look behind '+spot+'.',spots:[spot,'the supply crate','the noticeboard'],found,
    pc:['Local exchange / unsent message',letter,'No forwarding address. Deliver in person.'],
    duel:'My partner is nervous. Will you show us how to hold our ground?',
    win:['I saw the signal you gave just before the last move.','I think we can learn that together.'],
    bond:'{pal} takes your hand to lead you back to the trail.',types:['Normie','Melee']}];
}

function csPanel(title,color,build){
  SKM.next='dex';
  openPanel(title,color,()=>title==='Island atlas'?[el('section',{id:'csAtlas'},el('b',title),el('button.csExit',{onclick:closePanel,'aria-label':'Close atlas'},'\u00d7'),build())]:build());
}
function csAtlas(){
  const rows=Object.values(S.got.csFiles||{});
  csPanel('Island atlas','#175992',()=>[
    el('p.tiny',W.name+'  /  '+W.towns.length+' stops. Look for Local file inside buildings. Each door keeps its own progress.'),
    ...W.towns.map(t=>{
      const here=rows.filter(q=>q.city===t.id),metro=MT_CITY[t.id];
      const names=[...new Set(W.buildings.filter(b=>b.town===t.id).map(b=>BUILD[b.k]?.n||b.k))];
      return el('details',{style:'padding:9px 12px;border-bottom:1px solid #6785a9'},
        el('summary',{style:'cursor:pointer;font:bold 16px Arial'},t.n+' · '+(metro?'City':'Town')+' · '+here.filter(x=>x.win).length+' wins'),
        metro?el('p',metro.ln+' / '+metro.d.join(' · ')):null,
        el('p.tiny',names.join(' · ')),
        el('p',here.length+' doors visited · '+here.filter(x=>x.pc).length+' messages · '+here.filter(x=>x.loot).length+' caches · '+here.filter(x=>x.seen).length+' encounters'),
        here.filter(x=>x.place).map(x=>el('div.tiny',x.place+'  '+[x.pc&&'PC',x.loot&&'Found',x.seen&&'Tracked',x.win&&'Won'].filter(Boolean).join(' / '))));
    }),el('button',{onclick:()=>guidePanel()},'Back to Guide')
  ]);
}

{
  const old=guidePanel;
  guidePanel=function(...args){
    const result=old(...args);
    if(!$('sheet').hidden)$('pbody').prepend(el('button',{onclick:csAtlas},'Island atlas'));
    return result;
  };
}
