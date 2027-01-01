/* The pause in a Brawl: one short list, and only what you ask for beside it. The rules stay where they were: brawl.js fills #acts as before,
   and the buttons here press those. Prefix bzp. */
{const o=bwPause,r=bwResume;let D=null,page='';
  const shut=()=>{if(D){const d=D;D=null;page='';d.close();d.remove()}$('battle').classList.remove('bwpz')};
  const KEYS=[['Z','Light. Z Z Z X launches'],['X','Heavy. Hold it to charge'],['V','Guard. Tap in time to catch a blow'],['V + away','Roll'],['V + toward','Throw, straight through a guard'],['C','Special. A direction picks which'],['Space','Jump, twice'],['Shift','Dash'],['Tab','Change monster'],['Q','Break a combo']];
  const MARK=[['#ffdd1c','Yellow or red mark: catch it with V'],['#c86bff','Purple mark: a grab. Roll or jump'],['#58c8ff','Blue mark: a shot']];
  const show=focus=>{
    const b=B.b,T=b.s[0].team,M=[...$('acts').querySelectorAll('.moves button')],C=[...$('acts').querySelectorAll('.cmds button')],bench=T.map((t,i)=>i).filter(i=>i!==b.s[0].i),SW=M.slice(0,bench.length),IT=M.slice(bench.length),left=Math.max(0,3-(BW.used||0));
    const go=p=>{page=p;show()},B_=(t,f,sub,off)=>el('button.bzp-b',{type:'button',disabled:!!off,onclick:f},el('b',t),sub?el('small',sub):null);
    const bar=c=>el('i.bzp-hp',el('u',{style:`width:${Math.max(0,Math.min(100,100*c.hp/maxHp(c)))}%`}));
    let L;
    if(page==='swap')L=[...bench.map((i,k)=>{const c=T[i].c,q=el('button.bzp-b.bzp-m',{type:'button',disabled:SW[k].disabled,onclick:()=>SW[k].click()},pic(c,96),el('span',el('b',nameOf(c)),bar(c),el('small',c.hp<=0?'Down':`Lv ${c.lv}   ${c.hp}/${maxHp(c)}`)));return q}),B_('Back',()=>go(''))];
    else if(page==='items')L=[...IT.map(q=>B_(q.firstChild.textContent,()=>q.click(),q.querySelector('small')?.textContent)),IT.length?null:el('p.bzp-p',!left?'All three are used.':(BW.useT||0)>BW.t?'Give it five seconds.':'Nothing here that would help right now.'),B_('Back',()=>go(''))];
    else if(page==='keys')L=[el('dl.bzp-k',KEYS.map(([k,t])=>[el('dt',el('kbd',k)),el('dd',t)]).flat()),el('ul.bzp-c',MARK.map(([c,t])=>el('li',el('i',{style:'background:'+c}),t))),B_('Back',()=>go(''))];
    else L=[B_('Resume',()=>bwResume()),bench.length?B_('Change monster',()=>go('swap')):null,B_('Items',()=>go('items'),left+' left'),B_('Controls',()=>go('keys')),bwSpeedControl(),...C.slice(1).map(q=>B_(q.textContent,()=>q.click()))];
    D.replaceChildren(el('section.bzp'+(page==='keys'?'.wide':''),el('h2',{swap:'Change monster',items:'Items',keys:'Controls'}[page]||'Paused'),L.flat().filter(Boolean)));
    const F=[...D.querySelectorAll('button:not(:disabled)')];(F[focus||0]||F[0])?.focus({preventScroll:true})};
  bwPause=function(...a){o(...a);if(!BW||!BW.pause)return;const fresh=!D;
    if(fresh){D=el('dialog.bzp-d',{'aria-label':'Paused'});D.addEventListener('cancel',e=>{e.preventDefault();bwResume()});
      D.addEventListener('keydown',e=>{if(e.target.type==='range')return;const k=e.key.toLowerCase(),d=k==='arrowdown'||k==='s'?1:k==='arrowup'||k==='w'?-1:0;if(!d)return;e.preventDefault();e.stopPropagation();const F=[...D.querySelectorAll('button:not(:disabled)')],i=F.indexOf(document.activeElement);F[(i+d+F.length)%F.length]?.focus();snd('blip')});
      document.body.append(D);$('battle').classList.add('bwpz')}
    show();if(fresh){D.showModal();show()}};
  bwResume=function(...a){shut();return r(...a)};
  /* a fight that ends or goes away takes its pause with it */
  const e=drawArena;drawArena=function(...a){if(D&&(!BW||!BW.pause))shut();return e.apply(this,a)};
  const c=openStage;openStage=function(...a){shut();return c.apply(this,a)}}
