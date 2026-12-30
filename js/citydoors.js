/* Physical interiors only. A door id belongs to the world generator, never
   to a resident, a translated name or a position in the scrolling city. */
function csAddress(R){
  const b=R && R.b;
  if(!b || typeof b.id!=='string' || !b.id.trim())return null;
  const k=b.k;
  if(typeof k!=='string' || !k || (R.k!=null && R.k!==k))return null;
  if(k!=='plat' && R.out && !(R.out==='roof' && k.startsWith('nl_')))return null;
  if(['dist','car','tale','gstreet','gflat','gdoor','ct_lift','knock'].includes(k))return null;

  const spec=typeof BUILD!=='undefined' && BUILD && Object.prototype.hasOwnProperty.call(BUILD,k) && BUILD[k];
  if(!spec && !['plat','station','house','shop','rest','smith','factory','fusion','ranch','stadium','league',
    'arcade','den','block','flats','flat','ven','ct_home','ct_lobby','ct_store','ct_hall',
    'ct_in','av_mill','av_fl','hl_den','wh_shop','garage'].includes(k) && !/^(v|nl|hl)_\w+$/.test(k))return null;

  // Flats have city only. District shops and their back rooms can inherit
  // the district through the street door. Never follow an arbitrary ret chain.
  const root=b.root || b.den || b;
  const street=root.ret || b.ret;
  const city=b.town || b.city || root.town || root.city || street?.town || street?.city;
  const d=b.d ?? root.d ?? street?.d ?? -1;
  if(typeof city!=='string' || !city.trim() || !Number.isInteger(d) || d< -1 || d>4)return null;

  const town=typeof W!=='undefined' && W?.towns?.find(t=>t.id===city);
  const district=d>=0 && typeof MT_CITY!=='undefined' && MT_CITY[city]?.d?.[d];
  const parts=[R.n,b.n].filter(n=>typeof n==='string' && n.trim()).slice(0,1);
  if(!parts.length)parts.push(spec?.n || k.replace(/_/g,' '));
  if(k==='flat' && Number.isInteger(b.f))parts.push('Flat '+(b.f+1));
  if(k==='ct_in'){
    const m=/^F(\d+)R(\d+)$/.exec(b.ct);
    if(m)parts.push('Unit '+m[1]+String.fromCharCode(65+Number(m[2])));
  }
  if(d>=0)parts.push(district || 'District '+(d+1));
  parts.push(town?.n || (city==='league'?'The Spliceleague':city.toUpperCase()));

  // ciB, avB and metro flat doors already encode the floor and unit in id.
  const id=JSON.stringify([city,d,k,b.id]);
  return {id,city,d,place:[...new Set(parts)].join(', '),kind:(k==='ven' && b.v) || (k==='ct_in' && b.kind) || k};
}

function csHere(){
  if(typeof room==='undefined' || !room || typeof S==='undefined' || !S ||
     typeof isFree!=='function' || !isFree() || typeof P==='undefined' || !P ||
     !(P.t>=1) || P.path?.length || room.basket?.length || room.ease)return false;
  return csAddress(room)!==null;
}
