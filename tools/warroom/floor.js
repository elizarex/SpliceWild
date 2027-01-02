'use strict';
// Only assistant text is public. Never forward thinking, tools, stderr or raw JSON.
function stream(engine,changed){
  let terminal=false,invalid='';
  let pending='',full='',partial='',final='',answer='',bad=false,reason='';
  const show=t=>{if(!/^(?:P|PA|PAS|PASS\W*)?$/i.test(t.trim()))changed(t)};
  function line(row){
    let e;
    if(!row.trim()||invalid)return;
    if(row.length>4000000){invalid='Oversized response record';return}
    try{e=JSON.parse(row)}catch{invalid='Malformed response record';return}
    if(typeof e?.type!=='string'){invalid='Malformed response event';return}
    if(terminal&&['result','turn.failed','turn.completed'].includes(e.type)){invalid='Conflicting terminal events';return}
    if(engine==='codex'){
      if(e.type==='item.completed'&&e.item?.type==='agent_message'&&typeof e.item.text==='string'){
        full+=(full?'\n':'')+e.item.text;
        show(full);
      }
      if(e.type==='turn.completed')terminal=true;
      if(e.type==='turn.failed'){terminal=true;bad=true;reason=String(e.error?.message||e.message||'')}
      return;
    }
    if(e.type==='stream_event'){
      const x=e.event;
      if(x?.type==='content_block_delta'&&x.delta?.type==='text_delta'){
        partial+=x.delta.text;
        show(full+partial);
      }
    }else if(e.type==='assistant'&&Array.isArray(e.message?.content)){
      const t=e.message.content.filter(b=>b.type==='text').map(b=>b.text).join('');
      if(t){full+=t+'\n';partial='';show(full.trimEnd())}
    }else if(e.type==='result'){
      terminal=true;
      bad=bad||!!e.is_error;
      if(e.stop_reason==='max_tokens')invalid='Output token limit reached';
      if(bad)reason=String(e.result||e.error?.message||e.errors?.join?.(' ')||'Claude returned an error');
      if(typeof e.result==='string')final=e.result;
    }
  }
  return {
    write(chunk){
      if(invalid)return;
      pending+=chunk;
      const lines=pending.split('\n');
      pending=lines.pop();
      for(const row of lines){
        line(row);
        if(full.length+partial.length+final.length>1000000)invalid='Response exceeded the room limit';
        if(invalid)break;
      }
      if(pending.length>4000000){invalid='Oversized response record';pending=''}
    },
    get error(){return invalid||reason.slice(0,600)},
    finish(){if(pending)line(pending);if(full.length+partial.length+final.length>1000000)invalid="Response exceeded the room limit";if(!terminal&&!bad&&!invalid)invalid='Incomplete response stream';answer=final||full;return bad||invalid?'':answer.trim()}
  };
}

// No polling the benches with extra paid prompts. Requests come from their turns.
function floor(seats){
  const spoken=new Map(),requests=new Map();
  let last=null,addressed=null;
  function address(text){
    const lower=text.toLowerCase();
    let best=Infinity;
    addressed=null;
    for(const s of seats){
      if(s===last)continue;
      const names=[s.id,s.name.split(' ')[0]].map(x=>x.toLowerCase());
      const i=lower.split(/[^a-z0-9]+/).findIndex(w=>names.includes(w));
      if(i>=0&&i<best){addressed=s;best=i}
    }
  }
  function next(present){
    const pool=seats.filter(s=>present.includes(s.id)&&s!==last);
    if(addressed&&pool.includes(addressed))return addressed;
    const fresh=pool.filter(s=>!spoken.has(s));
    const candidates=fresh.length?fresh:pool;
    const other=candidates.filter(s=>s.engine!==last?.engine);
    return (other.length?other:candidates).sort((a,b)=>
      Number(requests.has(b.id))-Number(requests.has(a.id))||(spoken.get(a)||0)-(spoken.get(b)||0))[0];
  }
  return {address,next,requests,
    start(s){last=s;spoken.set(s,(spoken.get(s)||0)+1);requests.delete(s.id);addressed=null},
    finish(s,text){
      const ask=text.match(/^FLOOR:\s*(.{1,90})/im);
      if(ask)requests.set(s.id,ask[1].trim());
      const target=text.match(/^REPLY:\s*(.+)/im);
      address(target?.[1]||text.split('\n').find(l=>/\?|\b(wrong|disagree|mistaken|incorrect)\b/i.test(l))||'');
      return text.replace(/^(?:FLOOR|REPLY):.*$/gim,'').trim();
    }
  };
}
module.exports={stream,floor};
