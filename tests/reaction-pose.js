// Reaction study only. Each body has a different recovery sequence.
function rsPose(t,zone,weight,o,r){
  const four=r.rsFour;
  const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const hold=[4,7,11][weight]/60;
  const hit=ramp(t/.03),u=Math.max(0,t-hold);
  const beat=(a,b,c,v=u)=>ramp((v-a)/(b-a))*(1-ramp((v-b)/(c-b)));
  const jab=beat(-.31,-.145,-.015,t);
  const strike=ramp((t+.145)/.145)*(1-ramp(u/.27));
  const ready=beat(.1,.29,.62);
  const high=zone==='High',low=zone==='Low',air=zone==='Air',wall=zone==='Wall',floor=zone==='Floor';
  const pow=[.68,.86,1][weight];
  const shock=pow*hit*(1-ramp(u/.16));
  const drive=pow*beat(0,.15,.56),lag=pow*beat(.055,.245,.67);
  const land=air?beat(.32,.49,.78):0;
  const fall=floor?ramp(u/.26)*(1-ramp((u-.47)/.82)):0;
  const lift=air?beat(0,.21,.45):0;
  const push=floor?beat(.43,.68,.9):wall?beat(.14,.29,.54):0;
  const gather=beat(.24,.43,.77);
  const breath=Math.sin(r.t*6+r.seed)*.035;
  o.hx+=breath;o.tail+=Math.sin(r.t*7)*.21;
  if(!four){
    o.ry-=.29;o.rx+=.13;o.aR-=1;o.aL-=1.2;
    o.oR+=.44;o.oL+=.38;o.eR=1.5;o.eL=1.28;o.eW=1;
    o.lA-=.57;o.lB+=.18;o.kA=.65;o.kB=.4;o.kW=1;o.oA=.25;o.oB=.23;
  }else{
    o.rx+=.09;o.hx-=.16;o.lA-=.12;o.lB+=.16;
  }
  if(r.rsAttack){
    o.ry+=.49*jab+.57*strike+.21*ready;
    o.rx-=.29*jab-(low?.61:.3)*strike+.18*ready;
    o.hx+=.3*jab-.34*strike;
    o.s-=.17*jab+.14*ready;o.long+=.14*strike;
    if(four){
      o.rx+=(air?-.48:floor?.19:.12)*strike;
      o.hx+=(air?-.12:.75)*strike;o.jaw+=strike*.5;
      o.ry+=(floor?.76:.14)*strike;
      o.rz+=(air?-.3:.15)*strike;
      o.tail+=.87*jab-.87*strike+.46*ready;
      o.lA-=.85*strike-.55*ready;o.lB+=.83*strike-.43*ready;
      o.kW=strike;o.kA=.99;o.kB=.44;
    }else{
      o.hx-=.42*strike;
      o.rx-=(low?.12:.24)*strike;
      o.s-=low?.26*strike:0;
      o.ry-=(wall?.79:.08)*strike;
      o.aR+=1.24*jab-.48*strike;o.eR-=1.41*strike;o.oR-=.39*strike;
      o.aL-=(high?.75:.3)*strike;o.eL-=1.2*strike;o.lB-=1.02*strike;o.kB+=.88*strike;
      o.hip+=jab-strike;
    }
    return;
  }
  const fold=(high||air||wall?-.56:low?.26:.59);
  const sink=(low?drive:0)+land+push*.6;
  o.rx+=fold*(shock*.46+drive)+.37*sink-.26*lift;
  o.ry+=.53*drive-.37*lag;o.rz+=(low?-.35:.17)*lag;
  o.hx+=(high?-.74:.39)*(shock+.8*lag)-.36*drive+.24*land;
  o.hy+=.67*lag-.23*gather;o.jaw+=shock;o.s-=.1*shock+.2*sink;
  if(four){
    o.rx+=.17*gather-.24*fall;o.rz-=1.56*fall;
    o.hx+=.36*push-.29*lift;o.tail+=.88*drive-1.25*lag+.65*gather;
    o.lA-=.85*drive+.45*fall-.58*gather;
    o.lB+=.65*lag-.73*gather-.6*fall;
    o.kW=Math.min(1,drive+lag+land+fall);
    o.kA=1.16*drive+.32*land;o.kB=.89*lag+.68*land;
    if(r.ears)r.rsEar=.62*drive-.94*lag+.45*gather;
  }else{
    o.rx-=1.85*fall-.46*push;o.hx+=.5*fall;
    o.aR+=1.53*lag-.63*push;o.aL-=.49*shock-1.16*drive+.69*gather;
    o.oR+=.89*drive;o.oL+=.55*lag;o.eR-=1.25*lag;o.eL-=.99*drive;
    o.hip+=.74*drive-.51*lag;o.lA-=.88*sink+.71*lift;
    o.lB-=.88*lag+.62*fall;o.kA+=.86*sink+.81*lift;o.kB+=1.08*lag;
  }
  if(shock+drive>.18)o.face='hurt';
}
