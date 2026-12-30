/* In a cutscene there is no interface: no box, no portrait, no panel, no hint that stays. A line is a subtitle over the picture. It goes by itself when it has been read;
   Space moves on sooner. A choice is words, and nothing else. The box still works underneath (typing, mouths, keys), only out of sight. Theo Castellanos.
   nbCut() says whether we are in one. S.subs==='wait': subtitles wait for Space. */
const NB={t:0,line:'',opts:0,on:0,x:0};
const nbCut=()=>!!(typeof sgBusy!=='undefined'&&sgBusy||typeof RS!=='undefined'&&RS||film||document.getElementById('film'))&&!room?.hl;
document.head.append(el('style',`
#subs{position:fixed;left:50%;bottom:calc(var(--nb,8.6vh) + 2.2vh);transform:translateX(-50%);width:min(980px,78vw);z-index:64;text-align:center;pointer-events:none;color:#fbf6ea;font:500 clamp(19px,2.9vh,31px)/1.34 "Barlow","Segoe UI",sans-serif;text-shadow:0 0 2px #000,0 2px 4px #000c,0 0 18px #000a;opacity:0;transition:opacity .16s}
#subs.on{opacity:1}#subs b{font-weight:600;color:#ffd98a;margin-right:.45em}#subs.nar{font-style:italic;color:#e9e2d2}
body.nbcut #talk#talk{all:unset;position:fixed;left:50%;bottom:calc(var(--nb,8.6vh) + 1vh);transform:translateX(-50%);z-index:65;width:min(1080px,86vw);cursor:default}
body.nbcut #talk[hidden]{display:none!important}body.nbcut #talk>canvas,body.nbcut #talk #who,body.nbcut #talk #said{position:absolute!important;opacity:0!important;pointer-events:none;height:0;overflow:hidden}
body.nbcut #talk>div{all:unset;display:block}body.nbcut #talk #choices{all:unset;display:flex;flex-wrap:wrap;justify-content:center;gap:.5em 2.4em}
body.nbcut #talk#talk#talk #choices#choices button{all:unset!important;cursor:pointer!important;font:600 clamp(18px,2.7vh,28px)/1.3 "Barlow","Segoe UI",sans-serif!important;color:#d9d2c4!important;text-shadow:0 0 3px #000,0 2px 4px #000,0 0 14px #000!important;padding:.15em .3em!important;border-bottom:2px solid #0000!important;pointer-events:auto!important}
body.nbcut #talk#talk#talk #choices#choices button::before,body.nbcut #talk#talk#talk #choices#choices button::after{content:none!important}
body.nbcut #talk#talk#talk #choices#choices button:hover,body.nbcut #talk#talk#talk #choices#choices button:focus{color:#fff!important;border-bottom-color:#ffd98a!important}body.nbcut #talk#talk#talk #choices#choices button.known{color:#ffe9a8!important;text-shadow:0 0 16px #ffce60,0 0 3px #000,0 2px 4px #000!important}
body.nbcut #subs.ask{bottom:calc(var(--nb,8.6vh) + 3.8vh + var(--nq,5vh))}body.nbcut #talk#talk#talk #choices#choices.col{flex-direction:column;align-items:center;gap:.1em}
/* the skins (skin_menu.css, field.css) paint and pad the talk box with a stronger selector: in a cutscene it must stay bare, or it lies over the subtitle */
:root:not(#_#_#_) body.nbcut #talk#talk{left:50%!important;bottom:calc(var(--nb,8.6vh) + 1vh)!important;min-height:0!important;padding:0!important;border:0!important;outline:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;overflow:visible!important}
:root:not(#_#_#_) body.nbcut #talk#talk>div{min-height:0!important;margin:0!important;padding:0!important;border:0!important;outline:0!important;background:none!important;box-shadow:none!important}
:root:not(#_#_#_) body.nbcut #talk#talk::before,:root:not(#_#_#_) body.nbcut #talk#talk::after,:root:not(#_#_#_) body.nbcut #talk#talk>div::before,:root:not(#_#_#_) body.nbcut #talk#talk>div::after{content:none!important}
:root:not(#_#_#_) body.nbcut #talk#talk #choices{display:flex!important;flex-wrap:wrap;justify-content:center;margin:0!important;padding:0!important}:root:not(#_#_#_) body.nbcut #talk#talk #choices:not(.col){gap:.5em 2.4em}
body.nbcut #hud,body.nbcut #act,body.nbcut #hkteam,body.nbcut #sth{display:none!important}
#film u,#film.telling u{height:var(--nb,8.6vh)!important}#film .fskip{opacity:.7;animation:nbk 3.4s 1.2s forwards}@keyframes nbk{to{opacity:0}}
#film:not(.telling) .fcap:not(.loud):not(:empty),#film.warm .fcap:not(.loud):not(:empty){background:none!important;padding:0 11vw!important;bottom:calc(var(--nb,8.6vh) + 2.2vh)!important;font:500 clamp(19px,2.9vh,31px)/1.34 "Barlow","Segoe UI",sans-serif!important;color:#fbf6ea;text-shadow:0 0 2px #000,0 2px 4px #000c,0 0 18px #000a!important}`));
const nbEl=el('p',{id:'subs'});document.body.append(nbEl);
window.nbLine=(who,line,opts)=>{const c=nbCut();document.body.classList.toggle('nbcut',c);NB.on=c;NB.line=line||'';NB.opts=opts;NB.t=0;if(!c){nbEl.className='';return}
  nbEl.textContent=line||'';nbEl.className='on'+(who?'':' nar')+(opts?' ask':'')};
window.nbDone=()=>{nbEl.className='';NB.on=0;NB.line=''};
/* how long somebody needs to read it: a little under what a cinema allows */
const nbTime=s=>Math.max(1.5,.75+s.length*.056);
let nbL=0;function nbFrame(n){if(NB.on&&$('talk').hidden){NB.on=0;nbEl.className=''}const dt=Math.min(.1,(n-nbL)/1000);nbL=n;const c=nbCut();if(c!==document.body.classList.contains('nbcut')&&(c||$('talk').hidden))document.body.classList.toggle('nbcut',c);
  /* the question stands above its answers, however many lines they need */
  if(NB.on&&NB.opts){const c=$('choices'),n=c.children.length;if(n){if(!NB.x)NB.x=n;c.classList.toggle('col',[...c.children].reduce((w,b)=>w+b.textContent.length,0)>74);NB.up=n&&!typing?(NB.up||0)+dt:0;const h=Math.round(c.offsetHeight/innerHeight*1000)/10;if(h!==NB.h){NB.h=h;nbEl.style.setProperty('--nq',h+'vh')}}}else NB.up=0;
  if(NB.on&&!NB.opts&&!$('talk').hidden&&document.visibilityState==='visible'&&!(S&&S.subs==='wait')){NB.t+=dt;if(NB.t>nbTime(NB.line)&&talkNext){NB.t=-9;if(typing)talkNext();if(talkNext)talkNext()}}requestAnimationFrame(nbFrame)}requestAnimationFrame(nbFrame);

/* answers by keyboard: 1 to 4 picks one; Enter or Space lights up the first one, and picks it the second time. Not in the first third of a second, for those who are still tapping */
addEventListener('keydown',e=>{if(!NB.on||!NB.opts||$('talk').hidden||typing)return;const L=[...$('choices').children];if(!L.length||(NB.up||0)<.3)return;const n=+e.key;
  if(n>=1&&n<=L.length){e.preventDefault();e.stopImmediatePropagation();L[n-1].click();return}if((e.key==='Enter'||e.key===' '||e.key==='e'||e.key==='E')&&!e.repeat&&!L.includes(document.activeElement)){e.preventDefault();e.stopImmediatePropagation();L[0].focus()}},true);
