/* The game asks the page for a place to save and for a way to hand over files. On a computer both are ours. */
(()=>{const P=window.splicePC;if(!P)return;const ref={get:async()=>{const d=await P.get();return{exists:!!d,data:()=>d}},set:d=>P.set({json:d.json,t:d.t})},K={db:{doc:()=>ref},user:{id:async()=>'pc'},downloads:{save:async({filename,data})=>P.file(filename,await(data instanceof Blob?data:new Blob([data])).arrayBuffer())}};
  window.claude={use:async k=>K[k]||null};
  window.SPLICE_QUIT=async()=>{try{if(typeof S!=='undefined'&&S&&mode!=='title'){const f=typeof BW!=='undefined'&&BW&&BW.f[0],c=f&&f.own!==undefined&&f.c;if(c)c.w=f.own||undefined;S.t=Date.now();const j=JSON.stringify(snapshot());localStorage.setItem(KEY,j);await P.set({json:j,t:S.t})}}catch(e){}}})();
