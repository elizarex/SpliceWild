/* The pause menu while you walk, as designed in Subframe ("Pause menu"). It takes the old menu, with every button that
   other files hung into it, and dresses it like the pause in a fight: same classes (battlepause.css), same bars (bpBar).
   Keys and what the buttons do stay where they were: skin_menu.js and camp.js. */
addEventListener('DOMContentLoaded',()=>{
  const old=window.skPause;if(typeof old!=='function')return;
  const ago=()=>{const m=Math.floor((Date.now()-(S.t||0))/60000);return!S.t?'Not yet':m<1?'Just now':m<2?'A minute ago':m<60?m+' minutes ago':m<120?'An hour ago':m<1440?Math.floor(m/60)+' hours ago':'A while ago'};
  const tag=b=>{const t=b.textContent.trim(),k=/^(.*?)\s*\((\w)\)$/.exec(t);b.classList.remove('coral');b.classList.add('sk-raise');
    if(k)b.replaceChildren(k[1],el('kbd',k[2]));else if(/^Carry on/.test(t))b.append(el('kbd','Esc'));else if(t==='Save')b.append(el('small',ago()));else if(t==='Title screen')b.append(el('small','Saves first'));return b};
  /* what the corner of the screen says is right in every place, so read it there: town, room, city, the Underneath */
  const goal=()=>{const g=$('goal'),b=g.querySelector('b'),more=[...g.children].filter(e=>e!==b),say=[...g.childNodes].filter(n=>n!==b&&!more.includes(n)).map(n=>n.textContent).join(' ').trim();
    return el('div.wp-goal',el('div.sk-raise',el('strong',b?b.textContent:'Every goal done')),el('div',say?el('p',say):null,more.map(e=>el('p.wp-now',e.textContent.replace(/^!\s*/,'')))))};
  /* the card: what is next, and who walks in front */
  const lead=()=>{const c=S.party[0];if(!c)return [];const hp=Math.max(0,c.hp??maxHp(c)),mx=maxHp(c),p=pic(c,512);p.className='cb-mon';
    return [p,el('div.cb-ink',{style:'left:2em;bottom:2em;width:18.6em'},el('b',nameOf(c)),el('p',`Level ${c.lv}, ${hp?S.party.length>1?'leads the team':'the whole team':'out cold'}`),el('div.cb-bar',el('i'+(hp<=0?'.out':hp<=mx/2?'.low':''),{style:`width:${hp/mx*100}%`})),el('small',`HP ${Math.ceil(hp)} / ${mx}`))]};
  const dress=box=>{
    const L=[...box.querySelectorAll('.st button')].map(tag),g=goal();if(!L.length)return;
    const resume=L[0];
    if(S.party.length)for(const [label,show] of [['Controls',()=>gpRoom()],['Fight mode (F)',()=>cbModes()],['Clothes (C)',()=>wrRoom(0)],['Bag (B)',bagPanel],['Ribbons (J)',()=>pgPanel()],['Team (T)',teamPanel]]){
      const button=tag(el('button',{onclick:()=>{resume.click();show()}},label));
      L.splice(1,0,button);
    }
    /* its own name from here on: the old rules in skin_menu.css are for the old menu */box.id='wpause';box.className='';
    for(const b of L){const w=el('b');while(b.firstChild&&!(b.firstChild.tagName))w.append(b.firstChild);b.classList.remove('sk-raise');b.prepend(w)}
    const say=g.querySelector('p:not(.wp-now)'),near=g.querySelector('.wp-now'),line=$('place').textContent+(UN.on?'.':', '+(dayName()==='day'?'daytime':dayName())+'.')+` Trainer level ${tl().lv}.`;
    const F=cbFill(box,{title:'Pause',line,bars:L,coins:S.coins,foot:[['Arrows','Choose'],['Enter','Confirm'],['Esc','Back to the game']],card:()=>[g.querySelector('strong').textContent,say?say.textContent:'Nothing is waiting. Enjoy it.',near?el('div.cb-ink',{style:'left:2em;right:9em;top:2em;padding:.8em 1.2em'},el('p',near.textContent)):'',...lead()]});
    /* the letter on a button works while the menu is open */box.skKey=e=>{const b=!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&L.find(b=>{const k=b.querySelector('kbd');return k&&k.textContent.length===1&&k.textContent.toLowerCase()===e.key.toLowerCase()});if(b)b.click();return!!b};
    F.pick(0,1);L[0].focus({preventScroll:true});F.enter()};
  window.skPause=()=>{old();const b=document.getElementById('skpause');if(b)dress(b)};
});
