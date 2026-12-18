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
  sound.textContent=on?'ıllı  Sound on':'ıllı  Sound off'
  sound.setAttribute('aria-pressed',String(on))
}