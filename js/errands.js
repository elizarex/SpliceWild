/* The midnight post. Existing residents share a second conversation.
   Keep their original quest first and never interrupt a ready turn-in. */
{
  const post=[
    ['painter','A Portrait of Tomorrow',
      'I painted the square yesterday. This morning a postbox turned up in the wet paint. There is a letter inside. Shall we risk a finger?',
      ['Fish it out','Paint a stamp on it'],
      ['It bit me. Fair enough. The letter is addressed to the woman who studies eggs.',
       'Off it went. The little painted postman took his shoes off to cross the sky. Look for Beryl.']],
    ['court','Return to Sender',
      'Something in my satchel is tapping. Two taps, then one. The envelope is warm. What would you do?',
      ['Tap back','Make a nest'],
      ['Two taps back. One more. A tiny beak has punched out a ticket for supper.',
       'It tucked the corners in itself. Look, a supper ticket under the flap.']],
    ['brew','The Empty Chair',
      'Every night a bowl comes back empty from a table nobody booked. Tonight the spoon is pointing at the door.',
      ['Set a place outside','Follow the spoon'],
      ['The soup has gone down an inch. Somebody has left a medal in the gravy.',
       'Straight to the letter box. A medal fell out when I asked for the spoon back.']],
    ['knight','A Knight on Paper',
      'Sir Worm has been called up for the midnight post. The uniform is a little stiff. Mostly envelope.',
      ['Cut a visor','Fold him a boat'],
      ['He can see! He has saluted a drain and gone down it at quite a lick.',
       'Down the gutter he goes. Look at him standing on the prow. At least I think that is the front.']],
    ['fuse','Two First Names',
      'A registered letter arrived for both halves of my nephew\'s first fusion. The clerk wants two signatures.',
      ['Offer an ink pad','Call a witness'],
      ['One paw print. Two thumbs. The clerk has gone for a lie down.',
       'The tail swore it had known the head all its life. The head looked rather touched.']],
    ['shop','Lost in Transit',
      'I found a sack of letters addressed to people who have yet to move here. One is in your handwriting.',
      ['Open mine','Leave it sealed'],
      ['It says “Bring a bigger sack.” I was rather hoping for the racing results.',
       'Good. There is a small warm sound inside. Best give it another week.']]
  ];
  const find=id=>post.find(p=>p[0]===id);
  const choice=id=>S.midnightPost?.[id];
  const unlocked=()=>post.filter(([id])=>choice(id)).length>=2;
  const next=id=>choice(id)&&!S.postReturns?.[id]&&unlocked();
  const clean=cleanSave;
  cleanSave=raw=>{
    const d=clean(raw),old=d.midnightPost;
    d.midnightPost={};
    for(const [id] of post)if(old?.[id]===1||old?.[id]===2)d.midnightPost[id]=old[id];
    const replies=d.postReturns;
    d.postReturns={};
    for(const [id] of post)if(d.midnightPost[id]&&(replies?.[id]===1||replies?.[id]===2))d.postReturns[id]=replies[id];
    return d;
  };
  const talk=questTalk,mark=questMark,section=questSection;
  questMark=n=>mark(n)||(find(n.q)&&(!choice(n.q)||next(n.q))?'!':'');
  questSection=()=>[...section(),el('h3','The midnight post'),
    el('p.tiny','Ask about the post at any hour. Two deliveries unlock return visits.'),
    el('div.list',post.map(([id,title])=>{
      const q=questBy(id);
      return el('div.item',el('div',el('b',next(id)?psStories[id].title:title),el('small',q.who+' in '+questTown(q.c))),
        el('span.tag',next(id)?'Reply':choice(id)?'Done':'Open'));
    }))];
  questTalk=async(q,n)=>{
    const p=find(q.id);
    const reply=p&&next(q.id)?psStories[q.id]:null;
    if(!p||(choice(q.id)&&!reply)||(questIs(q.id,1)&&q.ready()))return talk(q,n);
    const speak=(lines,opts)=>say(n.n,lines,LOOKS[n.look],opts);
    n.dir=[3,2,1,0][S.dir];
    const menu=await speak(['A word about the post?'],[q.n,reply?reply.title:p[1],'Not now']);
    if(menu===0){talkNpc=n;return talk(q,n)}
    if(menu!==1)return;
    paBeat(n,q.id,-1);
    if(reply){
      const k=await speak([reply.setup[choice(q.id)-1]],[...reply.options,'Not now']);
      if(k!==0&&k!==1)return;
      paBeat(n,q.id,k);
      pmPlay(q.id,k);
      await speak([reply.end[k]]);
      pmPlay.stop?.();
      if(S.postReturns?.[q.id])return;
      (S.postReturns??={})[q.id]=k+1;
      questMarks();
      questPay(k===0?{bag:{ring:2}}:{coins:40});
      return;
    }
    const lines=[p[2]];
    if(q.id==='court'&&choice('painter'))lines.unshift(choice('painter')===1?'This came with a tooth mark.':'This came with a painted stamp.');
    if(q.id==='knight'&&choice('brew'))lines.unshift(choice('brew')===1?'His medal still smells of gravy.':'His medal arrived by spoon.');
    if(q.id==='shop'&&choice('knight'))lines.unshift(choice('knight')===1?'A visor poked through the grate this morning.':'A paper boat docked by the till.');
    const k=await speak(lines,[...p[3],'Not now']);
    if(k!==0&&k!==1)return;
    paBeat(n,q.id,k);
    pmPlay(q.id,k);
    await speak([p[4][k]]);
    pmPlay.stop?.();
    if(choice(q.id))return;
    (S.midnightPost??={})[q.id]=k+1;
    questMarks();
    questPay(k===0?{coins:25*(q.c+1)}:{bag:[{tonic:1},{gring:1},{revive:1}][q.c]});
  };
}
