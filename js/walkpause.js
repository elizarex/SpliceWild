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
  const team=()=>el('div.bp-team',S.party.map((c,i)=>{const hp=c.hp??maxHp(c),low=hp<=maxHp(c)/2;
    return el('div.bp-card'+(i?'':'.active')+(low?'.low':''),pic(c,128),el('b',nameOf(c)),el('span',`Level ${c.lv}, ${hp<=0?'out':low?'bruised':i?'fine':S.party.length>3?'leads':'leads the team'}`),bpBar({...c,hp}))}));
  const dress=box=>{
    const L=[...box.querySelectorAll('.st button')].map(tag),pick=b=>{for(const o of L)o.classList.toggle('chosen',o===b)};if(!L.length)return;
    const resume=L[0];
    if(S.party.length)for(const [label,show] of [['Team (T)',teamPanel],['Bag (B)',bagPanel],['Clothes (C)',()=>wrRoom(0)]]){
      const button=tag(el('button',{onclick:()=>{resume.click();show()}},label));
      L.splice(1,0,button);
    }
    for(const b of L){b.addEventListener('focus',()=>pick(b));b.addEventListener('pointermove',()=>document.activeElement!==b&&b.focus({preventScroll:true}))}
    /* its own name from here on: the old rules in skin_menu.css are for the old menu */box.id='wpause';box.className='bp-pause';
    box.replaceChildren(el('div.bp-band',el('div.bp-grid',
      el('section.bp-rail',el('h2.sk-title','Pause'),L),
      el('section.bp-info',el('div.bp-versus',el('strong',$('place').textContent+(UN.on?'':', '+(dayName()==='day'?'daytime':dayName()))),el('div.wp-you',el('i',`Trainer level ${tl().lv}`),el('span',`${S.coins} coins`))),goal(),team()))),
      el('footer',el('kbd','W  S'),'Choose',el('kbd','Enter'),'Do it',el('kbd','Esc'),'Back to the game'));
    /* the letter on a button works while the menu is open */box.skKey=e=>{const b=!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&L.find(b=>{const k=b.querySelector('kbd');return k&&k.textContent.length===1&&k.textContent.toLowerCase()===e.key.toLowerCase()});if(b)b.click();return!!b};
    pick(L[0]);L[0].focus({preventScroll:true})};
  window.skPause=()=>{old();const b=document.getElementById('skpause');if(b)dress(b)};
});
