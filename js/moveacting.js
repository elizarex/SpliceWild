// Resolve at the start of a move. Keep authored weapon, custom and film tracks.
const maKinds=[
 [/bite|fang|nip\b|maw|chomp|chew|gnaw/i,'bite','bite'],
 [/sweep|kick|heel|stomp|boot/i,'sweep','kick'],
 [/tail|lash|whip|vine|arc /i,'lash','tailwhip'],
 [/spin|roll|cyclone|waltz|twist|dance|swirl|twister|buzzsaw|whirl/i,'turn','spin'],
 [/drop|slam|collapse|fall|flop|crush|quake|avalanche|fault|suplex/i,'drop','slam'],
 [/lift|rise|rising|upper|launch|spring/i,'lift','uppercut'],
 [/dive|pounce|tackle|rush|charge|bump|ram|lunge/i,'lunge','pounce'],
 [/jab|punch|palm|one-two|hook|elbow|knuckle|box/i,'box','cross'],
 [/beam|ray|hose|roar|sneeze|breath|blast|gun|spit|whistle|yawn/i,'breath','headbutt'],
 [/barrage|storm|shower|rain|swarm|drum|flurry|hundred/i,'rapid','jab'],
 [/heal|rest|dream|nap|mend|snack|polish|warm up/i,'rest','joy'],
 [/shield|guard|shell|wall|bulwark|fortress/i,'brace','guard']
];
function maPlan(m){
  const [,kind,hit]=maKinds.find(([re])=>re.test(m.n))||[];
  return {kind:kind||({slam:'lunge',beam:'breath',wave:'lash',swarm:'rapid',burst:'lift',aura:'brace'}[m.d]||'cast'),hit};
}
function maStrike(s,m,fallback,i=0){
  const a=arena.mon[s]?.m.userData.f;
  if(!a||armed(s)||axeOf(s)||isBD(m))return fallback;
  const set=STRIKES[a.torso]||STRIKES.biped,{hit,kind}=maPlan(m);
  if(!hit)return fallback;
  const choices={box:[/jab/i.test(m.n)||i%2?'jab':'cross','jab','headbutt','bite'],sweep:['kick','tailwhip','spin'],lash:['tailwhip','spin','flap'],lift:['uppercut','overhead','pounce'],lunge:['pounce','headbutt','cross'],bite:['bite','headbutt','pounce'],drop:['slam','overhead','headbutt'],rapid:[i%2?'cross':'jab','bite','flap']};
  return (choices[kind]||[hit]).find(k=>set.includes(k))||fallback;
}
// Layer anticipation, contact and delayed follow-through in normalized clip time.
function maPose(p,o,c){
  const peak=HITP[c.n]||.46;
  const wave=(at,width)=>{const x=Math.max(0,1-Math.abs(p-at)/width);return x*x*(3-2*x)};
  const load=wave(peak*.50,peak*.5),hit=wave(peak,.19),release=wave(peak+.17,.23);
  const side=c.beat%2?-1:1;
  o.s-=load*.065+release*.025;o.ry+=side*(hit*.13-load*.19);o.tail+=side*(load*.12-release*.26);
  switch(c.motionKind){
    case 'bite':o.jaw+=load*.7-hit*.18;o.hx+=hit*.29-load*.24;o.rx+=hit*.18;break;
    case 'sweep':o.s-=hit*.13;o.rz+=side*(hit*.26-release*.13);o.ry+=side*.38*hit;break;
    case 'turn':o.ry+=side*(hit*.47-load*.38);o.oL+=hit*.42;o.oR+=hit*.42;break;
    case 'lash':o.tail+=side*(load*.58-hit*.72);o.ry+=side*(release*.32-load*.29);break;
    case 'drop':o.rx+=hit*.31-load*.23;o.s-=release*.15;o.hx-=release*.24;break;
    case 'lift':o.s+=hit*.09-load*.12;o.rx-=hit*.19;o.hx-=hit*.18;break;
    case 'lunge':o.rx+=hit*.23;o.hx-=hit*.19;o.s-=load*.08;break;
    case 'box':o.ry+=side*(hit*.25-release*.1);o.rx+=hit*.13;o.hx-=hit*.1;break;
    case 'breath':o.jaw+=.65*(hit+.5*release);o.hx+=load*.22-hit*.18;o.rx-=hit*.12;break;
    case 'rapid':o.ry+=side*.13*Math.sin(p*19)*Math.sin(p*Math.PI);o.oR+=hit*.19;break;
    case 'rest':o.hx+=.19*Math.sin(p*Math.PI);o.s-=release*.055;break;
    case 'brace':o.s-=hit*.1;o.rx+=hit*.22;o.oL-=hit*.2;o.oR-=hit*.2;break;
    default:o.hx-=release*.13;o.ry+=side*.19*hit;
  }
}
