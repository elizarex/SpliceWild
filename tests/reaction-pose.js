// Preview only. Time in seconds from impact. Independent of production combat.
function rsPose(t,zone,weight,o,r){
  const hold=[4,7,11][weight]/60, amp=[.55,.82,1][weight];
  const u=Math.max(0,t-hold), duration=[.38,.54,.72][weight];
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const arc=(delay,end=duration)=>ease((u-delay)/.12)*(1-ease((u-delay-.12)/(end-.12)));
  const hit=t<0?0:amp*(1-ease(u/.18));
  const body=amp*arc(-.035), head=amp*arc(.025), hands=amp*arc(.07);
  const high=zone==='High', low=zone==='Low',air=zone==='Air',wall=zone==='Wall',floor=zone==='Floor';
  const fall=floor?ease(u/.24)*(1-ease((u-.5)/.42)):0;
  const rebound=wall?arc(.13,.42):0;
  const lift=air?Math.max(0,1-((u-.26)/.26)**2):0;
  const crouch=low?body:air?arc(.43,.32):0;
  const kick=(high||air?-.56:low?.19:.64);
  o.rx+=kick*(body+.34*hit)-1.43*fall-.38*lift-.42*rebound;
  if(r.low4){o.rx+=1.22*fall+.29*lift;o.rz-=1.54*fall}
  o.ry+=.32*body-.19*hands;o.rz+=low?-.36*body:.12*body;
  o.hx+=(high?-.68:.38)*(head+.53*hit)-.26*hands;o.hy+=.42*head;
  o.hip+=.48*body;o.s-=.085*hit+.18*crouch;
  o.z-=.29*body+.17*lift+.21*fall-.14*rebound;
  o.y+=.54*lift-.12*crouch-.24*fall;
  o.lA-=.75*crouch+.62*lift+.32*body;o.lB+=.25*body-.54*lift;
  o.kA+=.98*crouch+.58*lift;o.kB+=.44*body;o.kW=body;
  o.aR-=(high?.42:1.08)*hands+.24*hit;o.aL-=.66*hands;
  o.oR+=.82*hands;o.oL+=.51*body;o.eR-=.9*hands;o.eL-=.61*body;o.eW=hands;
  o.wing+=.42*hands;o.tail-=.62*hands;o.jaw+=hit;
  if(hit+body>.24)o.face='hurt';
}
