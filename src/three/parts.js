import * as T from 'three'
import {FINISHES,makeHeadphones} from './headphones.js'
import {timeline,ramp} from './timeline.js'

const $ = selector=>document.querySelector(selector)
const root=$('.stage'), view=$('.scene'), canvas=$('.model'), range=$('.transport input')
const motion=$('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
const buttons=[...document.querySelectorAll('.labels button')]
const swatches=[...document.querySelectorAll('.swatches button')]
const finishLabel=$('#finish-name')
const links=[...document.querySelectorAll('nav a')]
const header=$('header')
const soundBtn=$('#sound')
const notes=['ฟองน้ำเมมโมรี่โฟมหุ้มหนังนุ่ม แนบสนิทลดเสียงรบกวน','แผ่นตะแกรงโลหะเจาะรูไมโคร กันฝุ่นและเปิดทางเสียงโปร่ง','ไดรเวอร์ไทเทเนียม 40 มม. ตอบสนองความถี่แม่นยำ 20–40k Hz','วงแหวนอะลูมิเนียมกลึง CNC ยึดชุดไดรเวอร์ไร้แรงสั่นสะเทือน','เปลือกอะลูมิเนียมปัดลายขึ้นรูป ป้องกันเสียงสะท้อนส่วนเกิน']
const heading=$('h1'), sheet=$('.specsheet'), story=$('.story'), labels=$('.explorer')
const replay=$('.replay'), output=$('output'), transport=$('.transport a'), phase=$('#phase')
const waves=$('.waves'), ctx=waves.getContext('2d')
const counters=[...document.querySelectorAll('.story [data-count]')]
const clamp = n=>Math.min(1,Math.max(0,n))
const anchors={'#overview':0,'#design':.418,'#inside':.64,'#specs':.979}

function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,24000)
  camera.position.z=12000
  const {head,band,left,right,layers,depths,barrel,setFinish,updateMaterials}=makeHeadphones(scene)
  const offset=new T.Vector3(), point=new T.Vector3(), inverseRotation=new T.Quaternion()
  const facing=[.43,.45,.46,.45,-.58]
  let w,h,travel,origin,frame=0,last=0,t=0,target=0,still=reduced.matches&&new URLSearchParams(location.search).get("motion")!=="on"
  let filtered=0,playing=false
  const play=$("#play")
  let angle=0,turn=0,pointer=null,chosen=-1,emphasis=0,active=-1
  let hoverX=0,hoverY=0,goalHoverX=0,goalHoverY=0
  let reveal=still?1:0, revealStart=0
  let counterProgress=still?1:0, countersTriggered=still
  let currentFinish='graphite'
  let materialDirty=false

  const fade=(el,a,interactive=false)=>{
    el.style.opacity=a
    if(interactive){
      const disabled=a<.45
      if(el.inert!==disabled)el.inert=disabled
      el.style.pointerEvents=disabled?'none':'auto'
    }
  }

  function applyFinish(key, announce=true){
    if(!(key in FINISHES))return
    currentFinish=key
    const spec=setFinish(key)
    materialDirty=true
    swatches.forEach(btn=>{
      const on=btn.dataset.finish===key
      btn.setAttribute('aria-pressed',String(on))
      btn.classList.toggle('is-active',on)
    })
    if(finishLabel)finishLabel.textContent=spec.label
    document.querySelectorAll('[data-action="add"][data-id="1"]').forEach(btn=>{
      btn.dataset.finish=spec.label
    })
    if(announce){
      window.dispatchEvent(new CustomEvent('waveform:finish',{detail:{key,label:spec.label}}))
    }
    request()
  }

  swatches.forEach(btn=>{
    btn.onclick=()=>applyFinish(btn.dataset.finish)
  })
  applyFinish('graphite', false)

  function waveLines(now){
    ctx.clearRect(0,0,w,h)
    const audioLive=soundBtn&&soundBtn.getAttribute('aria-pressed')==='true'
    const drift=still?0:now*(audioLive?.0028:.0014)
    const amp=audioLive?1.24:1
    ctx.lineWidth=.72
    for(let j=0;j<32;j++){
      ctx.beginPath()
      const alpha=(.11+.11*Math.sin(j*.14))*(audioLive?1.2:1)
      ctx.strokeStyle=`rgba(218,222,236,${alpha.toFixed(3)})`
      for(let k=0;k<=160;k++){
        const u=k/160
        const a=u*11.4+j*.13+32*t+drift
        const y=h*(.63+.086*amp*Math.sin(u*2.95+.21)*Math.sin(a)*Math.cos(5*u+t*24+drift*.45+j*.027))
        ctx.lineTo(u*w*.748,y)
      }
      ctx.stroke()
    }
  }

  function updateCounters(dt, detailAlpha){
    if(detailAlpha>.22 && !countersTriggered){
      countersTriggered=true
      counterProgress=still?1:0
    }
    if(countersTriggered && counterProgress<1){
      counterProgress=still?1:Math.min(1,counterProgress+dt/360)
      const ease=1-(1-counterProgress)**3
      counters.forEach(el=>{
        const goal=Number(el.dataset.count)
        el.textContent=String(Math.round(goal*ease))
      })
      return true
    }
    return false
  }

  function render(now){
    const s=timeline(t,w,h)
    const {spread,apart,focus,mobile,scale}=s
    const emerge=still?1:1-(1-reveal)**3
    const hoverStrength=(1-focus*.65)*(still?0:1)
    const hoverYaw=hoverX*.14*hoverStrength
    const hoverPitch=hoverY*.055*hoverStrength
    head.rotation.set(s.pitch+hoverPitch,s.yaw+angle+hoverYaw,s.roll,'ZXY')
    right.position.set(1.365,-.965,0)
    left.position.set(-1.365,-.965,0)
    const inverse=inverseRotation.copy(head.quaternion).invert()
    band.position.set(-.32*s.lift,(h/scale*.66)*s.lift,0).applyQuaternion(inverse)
    left.position.add(offset.set(-(w/scale*.7+.44)*apart,.38*apart,0).applyQuaternion(inverse))
    left.visible=apart<1
    band.visible=s.lift<1
    right.rotation.set(0,-Math.PI/2,-.18*(1-apart),'ZXY')
    const emergedScale=scale*(.93+.07*emerge)
    head.scale.setScalar(emergedScale)
    offset.copy(right.position).applyQuaternion(head.quaternion).multiplyScalar(apart*emergedScale)
    const emergeRise=(1-emerge)*22
    head.position.set(s.x-w/2-offset.x,h/2-s.y-offset.y-emergeRise,-offset.z)
    barrel.scale.z=1-.92*ramp(0,.48,spread)
    layers.forEach((part,i)=>{
      part.position.z=depths[i]*(1-spread)+(2-i)*s.gap*spread
      part.rotation.y=spread*facing[i]+(i===2?.34*focus:0)
      part.rotation.x=i===2?-.24*focus:0
      const size=1+(i===chosen?.10*emphasis:0)
      part.scale.set(size,size*(i===2?1:1.1),size)
    })
    canvas.style.opacity=String(emerge)
    renderer.render(scene,camera)
    fade(heading,s.intro*emerge)
    const show=s.annotations*(1-ramp(.23,.55,Math.abs(angle)))
    fade(labels,show)
    if(labels.inert!==(show<.4))labels.inert=show<.4
    if(show>0){
      buttons.forEach((btn,i)=>{
        layers[i].getWorldPosition(point)
        btn.style.left=(mobile?w*.763:w/2+point.x)+'px'
        btn.style.top=(mobile?h/2-point.y:Math.max(42,h*.46-scale*1.16-[.064,.018,.037,.01,.072][i]*h))+'px'
        btn.style.pointerEvents=show>.4?'auto':'none'
      })
    }
    fade(story,s.detail)
    fade(waves,mobile?0:s.detail)
    if(s.detail>0&&!mobile)waveLines(now)
    fade(sheet,s.spec,true)
    fade(replay,s.spec,true)
    sheet.style.transform=mobile?'none':'translateY(-50%) translateX('+((1-s.spec)*30)+'px)'
    const initial=t<.006&&!still&&document.activeElement!==range
    if(transport.hidden===initial){
      transport.hidden=!initial
      range.parentElement.hidden=initial
    }
    const name=t<.1?'Overview':t<.32?'Design':t<.5?'Layers':t<.722?'Sound':t<.944?'Reassembly':'Configurator'
    if(phase.textContent!==name)phase.textContent=name
    if(!scrub)range.value=Math.round(t*1000)
    const inShop=scrollY>origin+travel+.4*h
    if(header)header.classList.toggle('scrolled',inShop||t>.04)
    const index=inShop?4:t<.15?0:t<.5?1:t<.9?2:3
    if(index!==active){
      links.forEach((link,i)=>link.classList.toggle('active',i===index))
      active=index
    }
    if(chosen>=0&&show===0)select(-1)
    return s.detail>0.02&&!mobile&&!still
  }

  function select(i){
    chosen=i
    output.textContent=notes[i]||''
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }

  function tick(now){
    frame=0
    const dt=last?Math.min(68,now-last):16.66
    last=now
    const follow=(value,goal,ms,eps)=>{
      if(still||Math.abs(goal-value)<eps)return goal
      return goal+(value-goal)*Math.exp(-dt/ms)
    }
    if(reveal<1){
      if(!revealStart)revealStart=now
      reveal=still?1:Math.min(1,(now-revealStart)/950)
    }
    if(playing){
      t=filtered=target=Math.min(1,t+dt/11000)
      window.scrollTo({top:origin+travel*t,behavior:'instant'})
      if(t>=1)pause()
    }else if(still||scrub){
      t=filtered=target
    }else{
      const d=dt/57, k=Math.exp(-d)
      t=target+((t-target)+(filtered-target)*d)*k
      filtered=target+(filtered-target)*k
      if(Math.abs(target-t)+Math.abs(target-filtered)<.00004)t=filtered=target
    }
    angle=follow(angle,turn,54,.0005)
    hoverX=follow(hoverX,goalHoverX,130,.001)
    hoverY=follow(hoverY,goalHoverY,130,.001)
    view.style.setProperty('--mx',(50+hoverX*18).toFixed(2)+'%')
    view.style.setProperty('--my',(48+hoverY*16).toFixed(2)+'%')
    const amount=chosen<0?0:1
    emphasis=follow(emphasis,amount,78,.001)
    materialDirty=updateMaterials(dt,hoverX,hoverY,still)
    const sNow=timeline(t,w,h)
    const counterActive=updateCounters(dt,sNow.detail)
    const wavesLive=render(now)
    const hoverMoving=Math.abs(hoverX-goalHoverX)>.001||Math.abs(hoverY-goalHoverY)>.001
    if(playing||reveal<1||t!==target||filtered!==target||angle!==turn||emphasis!==amount||hoverMoving||materialDirty||counterActive||wavesLive){
      request()
    }else{
      last=0
    }
  }

  function request(){if(!frame)frame=requestAnimationFrame(tick)}

  function measure(){
    w=view.clientWidth;h=view.clientHeight
    origin=root.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))
    travel=root.offsetHeight-h
    const ratio=Math.min(devicePixelRatio,1.75,Math.sqrt(2900000/(w*h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
    camera.updateProjectionMatrix()
    waves.width=w;waves.height=h
  }

  let scrub=false
  function sync(){
    if(playing)return
    if(!still&&travel>0){
      const next=clamp((scrollY-origin)/travel)
      if(Math.abs(target-next)>.0001 && pointer===null)turn=0
      target=next
    }
    if(target!==t || scrollY<=origin+travel+h || active!==4)request()
  }

  function seek(value,behavior='instant'){
    pause()
    turn=0
    if(still){
      target=value
      window.scrollTo({top:origin,behavior:'instant'})
    }else{
      window.scrollTo({top:origin+value*travel,behavior})
      sync()
    }
    request()
  }

  function setMotion(on,init=false){
    const below=root.getBoundingClientRect().bottom<=view.clientHeight
    const prev=travel
    still=!on
    document.documentElement.classList.toggle('still',still)
    motion.textContent=on?'Motion on':'Motion off'
    motion.setAttribute('aria-pressed',String(on))
    if(still){
      reveal=1
      goalHoverX=0
      goalHoverY=0
      hoverX=0
      hoverY=0
    }
    measure()
    if(!init){
      pause()
      if(below)window.scrollBy({top:travel-prev,behavior:'instant'})
      else seek(t)
    }
  }

  motion.onclick=()=>setMotion(still)
  reduced.onchange=()=>setMotion(!reduced.matches)
  document.querySelectorAll('a[href^="#"]').forEach(link=>{
    const hash=link.getAttribute('href')==='#'?'#overview':link.hash
    if(!(hash in anchors))return
    link.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      if(location.hash!==hash)history.pushState(null,'',hash)
      seek(anchors[hash],still?'instant':'smooth')
    }
  })

  function pause(){
    if(!playing)return
    playing=false
    play.textContent='▷　Play'
    play.setAttribute('aria-label','เล่นลำดับการแยกและประกอบหูฟัง')
  }

  function playTour(){
    if(playing){pause();return}
    if(still)setMotion(true)
    if(t>=.96)t=filtered=target=0
    turn=0
    playing=true
    play.textContent='Ⅱ　Pause'
    play.setAttribute('aria-label','หยุดชั่วคราว')
    request()
  }

  play.onclick=playTour
  replay.querySelector('button').onclick=()=>{
    history.replaceState(null,'','#overview')
    if(still)seek(0)
    else playTour()
  }
  window.addEventListener('wheel',pause,{passive:true})
  window.addEventListener('pointerdown',e=>{if(e.target!==play)pause()},{passive:true})
  window.addEventListener('keydown',e=>{if(e.target!==play||e.key==='Escape')pause()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  addEventListener('hashchange',()=>{if(location.hash in anchors)seek(anchors[location.hash])})
  range.onpointerdown=()=>scrub=true
  range.onpointerup=range.onpointercancel=range.onlostpointercapture=range.onchange=()=>{scrub=false}
  range.oninput=()=>seek(+range.value/1000)
  buttons.forEach((b,i)=>b.onclick=()=>{select(i===chosen?-1:i);request()})

  view.addEventListener('pointermove',e=>{
    if(still||pointer||e.pointerType==='touch')return
    const rect=view.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    goalHoverX=clamp((e.clientX-rect.left)/rect.width)*2-1
    goalHoverY=clamp((e.clientY-rect.top)/rect.height)*2-1
    request()
  },{passive:true})
  view.addEventListener('pointerleave',()=>{
    goalHoverX=0
    goalHoverY=0
    request()
  })

  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    pointer={x:e.clientX,from:angle}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(pointer&&e.isPrimary){
      turn=pointer.from+(e.clientX-pointer.x)*.009
      request()
    }
  }
  canvas.onlostpointercapture=()=>pointer=null
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      turn+=e.key==='ArrowRight'?.18:-.18
      request()
    }
  }

  setMotion(!still,true)
  if(location.hash in anchors)seek(anchors[location.hash])
  else sync()
  t=filtered=target
  updateMaterials(16,0,0,true)
  render(performance.now())
  document.documentElement.classList.add('ready')
  if(!still)request()
  addEventListener('scroll',sync,{passive:true})
  new ResizeObserver(()=>{
    if(view.clientWidth===w&&view.clientHeight===h)return
    const position=travel?(scrollY-origin)/travel:0
    measure()
    if(!still&&position>=0&&position<=1)window.scrollTo({top:origin+position*travel,behavior:'instant'})
    sync()
    request()
  }).observe(view)
}
if(canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'}))start()
else document.documentElement.classList.add('fallback')
