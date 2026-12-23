let audio
const sound=document.querySelector('#sound')
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext()
    for(const frequency of [110,164.81,220.4,329.63]){
      const tone=audio.createOscillator(),gain=audio.createGain()
      tone.frequency.value=frequency
      gain.gain.value=0
      gain.gain.linearRampToValueAtTime(.025,audio.currentTime+1)
      tone.connect(gain).connect(audio.destination)
      tone.start()
    }
    await audio.resume()
  }else if(audio.state==='running')await audio.suspend()
  else await audio.resume()
  const on=audio.state==='running'
  sound.textContent=on?'ıllı　Sound on':'ıllı　Sound off'
  sound.setAttribute('aria-pressed',String(on))
}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('[data-magnetic]').forEach(el=>{
  el.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reducedMotion.matches||document.documentElement.classList.contains('still'))return
    const rect=el.getBoundingClientRect()
    const dx=((e.clientX-rect.left)/rect.width-.5)*14
    const dy=((e.clientY-rect.top)/rect.height-.5)*10
    el.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`
  })
  el.addEventListener('pointerleave',()=>{
    el.style.transform=''
  })
})
