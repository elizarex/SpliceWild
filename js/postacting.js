/* Midnight Post. Each pair is resident, visitor. The scene consumes cues
   on the next frame, so a skipped line never schedules a late reaction. */
function paBeat(n,id,k){
  if(!n||![-1,0,1].includes(k))return;
  const beat={
    painter:[['point','look'],['surprise','startle'],['wave','cheer']],
    court:[['tap','look'],['nod','tap'],['bow','nod']],
    brew:[['look','shrug'],['surprise','point'],['point','look']],
    knight:[['bow','nod'],['cheer','bow'],['wave','wave']],
    fuse:[['shrug','look'],['startle','nod'],['nod','bow']],
    shop:[['look','tap'],['shrug','startle'],['bow','wave']]
  }[id]?.[k+1];
  if(!beat)return;
  // say() clears the speaker when a choice closes. Restore lip sync.
  talkNpc=n;
  if(isStill.matches)return;
  n.cue=[beat[0],k===-1?1150:920];
  P.cue=[beat[1],k===-1?900:1080];
}
