// The portrait uses the fourteen icosphere transforms from the JR Relay Blender scene.
{
  const guide=el('dialog',{id:'rgGuide','aria-labelledby':'rgTitle'},
    el('img',{src:'img/relay-guide.svg',alt:'',width:154,height:200}),
    el('div',el('small','JR RELAY   /   FIELD SCHOOL'),
      el('h2',{id:'rgTitle'},'Three ways to fight'),
      el('p','Choose a battle system in Options. You can change it between fights.'),
      el('h3','Classic'),
      el('p','Open Tactics to check the weather and delayed hits. Ward buys a shield. Aim saves a harder hit for later. Both take a turn.'),
      el('h3','Deathblow'),
      el('p','Pick Rehearse to practise a string without spending a turn. Reveal the keys if you get stuck.'),
      el('h3','Brawl'),
      el('p','Watch the throw prompt. Match the number to escape a grab. When you grab them, pick a different number to fool them.'),
      el('button.sun',{onclick:()=>guide.close()},'Back to title')));
  document.body.append(guide);
  $('title').append(el('button',{id:'rgOpen',onclick:()=>guide.showModal()},'Battle guide'));
  document.head.append(el('style',`
    #title #rgOpen{position:fixed!important;inset:18px 20px auto auto!important;margin:0!important;transform:none!important;font-size:16px;color:white;background:#13253e;border:1px solid #87ead6;border-radius:22px;padding:8px 17px}
    #rgOpen:hover{background:#23576b}
    #rgGuide{margin:auto;padding:28px;width:min(670px,92vw);max-height:88vh;overflow:auto;color:#f4f9ff;background:linear-gradient(115deg,#163650,#101529 64%);border:1px solid #579aab;border-radius:22px}
    #rgGuide[open]{display:grid;grid-template-columns:25% 1fr;align-items:center;gap:16px}
    #rgGuide::backdrop{background:#040c1cd9}
    #rgGuide img{max-width:100%;height:auto}
    #rgGuide small,#rgGuide h3{color:#81eddb;letter-spacing:.08em}
    #rgGuide h2{font-size:30px;margin:6px 0 10px;color:#ffd16a}
    #rgGuide h3{margin:14px 0 3px;font-size:18px}
    #rgGuide p{font:500 16px/1.4 var(--body,sans-serif);margin:0}
    #rgGuide button{margin-top:20px}
  `));
}
