const clamp = x => Math.max(0,Math.min(x,1))
const mix = (a,b,t) => a+(b-a)*t
export const ramp = (a,b,t) => {
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
const windowed = (t,a,b,c,d) => ramp(a,b,t)*(1-ramp(c,d,t))
export function timeline(t,w,h) {
  // All tracks are pure functions of the same playhead. No direction-dependent triggers.
  const mobile=w<=h+(w<=850?62:74)
  const short=h<460
  const lift=windowed(t,.085,.215,.845,.955)
  const apart=windowed(t,.123,.248,.832,.925)
  const spread=windowed(t,.247,.401,.775,.865)
  const focus=windowed(t,.467,.605,.674,.755)
  const closeup=windowed(t,.012,.131,.883,.959)
  const intro=1-ramp(.01,.113,t)
  const annotations=windowed(t,.349,.398,.459,.502)+windowed(t,.743,.76,.771,.791)
  const detail=windowed(t,.544,.61,.68,.72)
  const spec=ramp(.91,.97,t)
  const base=mobile ? Math.min(w*.216,h*.109,(h-184)*.134) : Math.min(h*(short?.154:.177),w*.116)
  const centerY=mobile ? Math.min(.433,.52-86/h) : short?.407:.457
  const isolated=Math.min(h*.286,w*.318)
  const expanded=mobile?Math.min(w*.295,h*.112):Math.min(w*.129,h*.258)
  const lens=mobile?Math.min(w*.49,h*.25):Math.min(h*.605,w*.34)
  const zoom=mix(base,base*1.22,closeup)
  const scale=mix(mix(mix(zoom,isolated,apart),expanded,spread),lens,focus)
  return {lift,apart,spread,focus,annotations,detail,spec,intro,scale,mobile,
    x:w*mix(mix(.5,.525,apart*(1-spread))-(mobile?.084:0)*spread,mobile?.51:.739,focus),
    y:h*mix(mix(centerY,mobile?.405:.46,spread),mobile?.555:.552,focus),
    roll:mix(-.084,-.203,apart)+.198*spread-(mobile?1.565*spread:0),
    yaw:mix(-.66,-.05,apart)+.118*spread,
    pitch:mix(.123,.0,apart),
    gap:mix(mobile?1.18:1.31,mobile?4.8:5.5,focus)
  }
}
