/* Presentation only. The cabinet owns focus and the team dialog owns order. */
(()=>{
  function glass(root){
    root.classList.add('ae-select');
    root.classList.toggle('ae-still',cbCalm());
    const sky=el('div.ae-sky',{'aria-hidden':'true'});
    for(let i=0;i<17;i++){
      const b=el('i');
      b.style.cssText=`left:${(i*37)%101}%;top:${(i*61+6)%99}%;width:${1+i*i%9}vmin;animation-delay:-${i*1.37}s`;
      sky.append(b);
    }
    root.prepend(sky);
  }

  function modes(root){
    glass(root);
    const card=root.querySelector('.cb-card');
    const portraits=new Map();
    const paint=()=>{
      const buttons=[...root.querySelectorAll('.cb-ladder button')];
      const i=buttons.findIndex(b=>b.classList.contains('chosen'));
      if(i<0)return;
      root.style.setProperty('--ae-tone',['#42f7ff','#ffad43','#b6ff47'][i]);
      const party=S?.party||[];
      if(!party.length)return;
      const c=party[i%party.length];
      if(!portraits.has(c))portraits.set(c,pic(c,256));
      const hero=el('div.ae-orb',{'aria-hidden':'true'},portraits.get(c));
      card.querySelector('.cb-pic')?.prepend(hero);
    };
    paint();
    new MutationObserver(paint).observe(card,{childList:true});
  }

  function lane(side){
    if(!side.childElementCount)return;
    const stage=el('div.ae-stage',{'aria-hidden':'true'});
    side.before(stage);
    stage.classList.add(side.classList.contains('you')?'ae-left':'ae-right');
    // Left edge, centre height and diameter in percent of the square stage.
    // Split the reserves above and below the horizon to keep faces clear.
    const slots=[[0,46,57],[52,23,33],[56,60,30],[78,41,23],[81,70,20],[84,15,17]];
    const draw=()=>{
      const faces=[...side.children];
      const orbs=faces.map((face,i)=>{
        const source=face.querySelector('canvas');
        const copy=source.cloneNode(false);
        copy.getContext('2d').drawImage(source,0,0);
        const orb=el('div.ae-orb',copy);
        const [left,top,size]=slots[i]||[86,90,12];
        orb.style.cssText=`--depth:${i};z-index:${faces.length-i};width:${size}%;left:${left}%;top:${top}%`;
        return orb;
      });
      stage.replaceChildren(...orbs,el('b',faces[0].querySelector('.tf-plate b').textContent));
    };
    draw();
    new MutationObserver(draw).observe(side,{childList:true});
  }

  // Both screens finish building synchronously before the first paint.
  new MutationObserver(records=>{
    for(const record of records)for(const root of record.addedNodes){
      if(!root.isConnected||root.nodeType!==1||root.classList.contains('ae-select'))continue;
      if(root.id==='cb-modes')modes(root);
      if(root.matches('dialog.tf-setup')){
        glass(root);
        root.querySelectorAll('.tf-side').forEach(lane);
      }
    }
  }).observe(document.body,{childList:true});
})();
