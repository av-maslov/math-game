let context
let soundEnabled=true
const melodies={
  move:[[392,0,.065]],
  select:[[440,0,.08],[660,.07,.07]],
  unlock:[[392,0,.11],[523,.10,.11],[659,.20,.14]],
  engine:[[65,0,.7],[82,.3,.75],[110,.6,.8]],
  shot:[[988,0,.055],[494,.04,.055],[247,.08,.07],[123,.12,.1]],
  hit:[[784,0,.075],[523,.08,.08],[659,.16,.09],[1047,.25,.13]],
  miss:[[196,0,.11],[147,.1,.12]]
}

export function playSound(effect='move'){
  if(!soundEnabled||!window.AudioContext)return
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  const notes=typeof effect==='number'?[[392*2**(effect/12),0,.085]]:melodies[effect]
  for(const [pitch,delay,length] of notes){
    const time=context.currentTime+delay
    const oscillator=context.createOscillator()
    const gain=context.createGain()
    oscillator.type='square'
    oscillator.frequency.value=pitch
    gain.gain.setValueAtTime(.034,time)
    gain.gain.exponentialRampToValueAtTime(.001,time+length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time+length)
  }
}

export function isSoundOn(){return soundEnabled}
export function toggleAudio(){soundEnabled=!soundEnabled}
