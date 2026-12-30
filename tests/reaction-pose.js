// Preview in seconds. Smooth asymmetric envelopes, separate limb phase and contact.
function rsPose(t,zone,weight,o,r){
  const quad=r.low4, human=r.person, air=zone==='Air',floor=zone==='Floor',wall=zone==='Wall',low=zone==='Low',high=zone==='High';
  const amp=[.63,.84,1][weight], hold=[4,7,11][weight]/60;
  const u=(t-hold)*(quad?1.06:human?.96:1);
  const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const wave=(start,peak,end,v=u)=>ramp((v-start)/(peak-start))*(1-ramp((v-peak)/(end-peak)));
  const snap=amp*ramp(t/.038)*(1-ramp(u/.18));
  const span=[.41,.57,.76][weight];
  const hips=amp*wave(0,.145,span), chest=amp*wave(.014,.185,span+.03);
  const neck=amp*wave(.046,.235,span+.065), hand=amp*wave(.075,.265,span+.12);
  const take=air?wave(0,.26,.56):0,plant=air?wave(.42,.58,.95):0;
  const fall=floor?ramp(u/.32)*(1-ramp((u-.52)/.48)):0;
  const brace=floor?wave(.48,.79,1.02):wall?wave(.155,.32,.7):0;
  const sink=(low?hips:0)+plant+.45*brace;
  const recover=wave(span*.51,span*.85,span+.21)*amp;
  const turn=high||air?-.52:low?.26:wall?-.36:.49;
  const guard=quad?0:1;
  o.rx+=turn*(.35*snap+chest)-.21*take+.26*plant-(quad?.18:1.37)*fall+.5*brace-.34*turn*recover;
  o.ry+=.49*hips-.31*hand+.28*brace;
  o.rz+=(low?-.37:.18)*chest-.19*recover-(quad?1.45:.26)*fall;
  o.hx+=(high?-.64:.33)*(neck+.5*snap)-.32*hand+.46*fall+.28*take;
  o.hy+=.5*neck-.38*recover;o.hz-=.22*hand;
  o.hip+=.63*hips-.4*recover;o.s-=.055*snap+.12*sink;
  o.z-=.085*snap+(wall?.41:.29)*hips+.19*fall-.23*brace;
  o.lA-=.46*hips+.92*sink+1.02*take+.4*fall;
  o.lB+=.25*hips-.38*sink-.48*hand-.46*fall;
  o.kA= .25+.87*sink+1.24*take+.47*fall+.36*hand;
  o.kB= .22+.52*sink+.47*take+.91*fall+.28*hips;
  o.kW=Math.min(1,.65*snap+hips+take+sink+fall+hand);
  o.aR-=guard*(.72+.42*chest-.89*hand+.77*brace);
  o.aL-=guard*(.94-.63*hips+.58*hand+.24*plant);
  o.oR+=.24*guard+.92*hand+.22*brace;o.oL+=.19*guard+.51*hips;
  o.eR=1.48-.98*hand+.31*recover-.36*brace;
  o.eL=1.19+.52*snap-.64*neck+.52*recover;
  o.eW=guard;
  o.wing+=.42*hand;o.tail-=.62*hand-.47*recover;o.jaw+=snap;
  if(snap+chest>.24)o.face='hurt';
}
