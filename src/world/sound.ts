import { deck, wet } from './trail'
import { river } from './places'
export function countryside() {
  let call: HTMLAudioElement | undefined,
    nextCall = 0
  function whinny() {
    const now = performance.now()
    if (now < nextCall) return false
    call ??= new Audio('/whinny.mp3')
    nextCall = now + 2820
    call.volume = 0.55
    call.preservesPitch = false
    call.playbackRate = 0.954 + Math.random() * 0.096
    call.currentTime = 0
    void call.play().catch(() => {
      nextCall = 0
    })
    return true
  }

  let ctx: AudioContext | undefined,
    master: GainNode,
    wind: GainNode,
    water: GainNode,
    noise: AudioBuffer,
    next = 0,
    bird = 0,
    breath = 0,
    note = 0
  function rustle(frequency: number) {
    const c = ctx!,
      osc = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain()
    osc.buffer = noise
    osc.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = frequency
    gain.gain.value = 0
    osc.connect(filter).connect(gain).connect(master)
    osc.start()
    return gain
  }
  function attach(c: AudioContext) {
    if (ctx) return
    ctx = c
    master = c.createGain()
    master.gain.value = 0
    master.connect(c.destination)
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    wind = rustle(355)
    water = rustle(2350)
  }
  function play(
    hz: number,
    to: number,
    gain: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
  ) {
    const c = ctx!,
      now = c.currentTime + delay,
      osc = c.createOscillator(),
      amp = c.createGain()
    osc.type = type
    osc.frequency.value = hz
    osc.frequency.exponentialRampToValueAtTime(to, now + duration)
    amp.gain.value = 0.0001
    amp.gain.linearRampToValueAtTime(gain, now + 0.008)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(amp).connect(master)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }
  function sound(x: number, z: number, v: number) {
    if (document.hidden) call?.pause()
    if (!ctx || ctx.state !== 'running') return
    const wood = deck(x, z),
      mud = wet(x, z)
    play(wood ? 249 : mud ? 82 : 135, 54, 0.04 + v * 0.014, wood ? 0.175 : 0.113, 'triangle')
    play(wood ? 770 : 486, 138, 0.018, 0.056, 'triangle', 0.019)
    if (mud) play(214, 550, 0.027, 0.14, 'sine', 0.066)
    if (Math.random() < 0.27) play(326, 199, 0.009, 0.131, 'triangle', 0.08)
  }
  function update(active: boolean, x: number, z: number) {
    if (document.hidden) call?.pause()
    if (!ctx || ctx.state !== 'running') return
    const t = ctx.currentTime
    master.gain.setTargetAtTime(active ? 0.74 : 0, t, 0.09)
    if (!active) return
    wind.gain.setTargetAtTime(0.046 + 0.016 * Math.cos(t), t, 0.32)
    water.gain.setTargetAtTime(0.056 * Math.max(0, 1 - Math.abs(x - river(z)) / 2.3), t, 0.16)
    if (t > next) {
      const hz = [146.83, 220, 293.66, 369.99, 329.63, 246.94, 196, 220][note++ % 8]
      for (let i = 1; i <= 4; i++) play(hz * i, hz * i * 0.999, 0.017 / i, 2.7 / i)
      next = t + [1.21, 1.14, 2.55, 0.69][note % 4]
    }
    if (t > bird) {
      bird = t + 9 + Math.random() * 14
      play(1700, 2670, 0.008, 0.18)
      play(2370, 1600, 0.006, 0.221, 'sine', 0.23)
    }
    if (t > breath) {
      breath = t + 5 + Math.random() * 6
      wind.gain.linearRampToValueAtTime(0.15, t + 0.43)
      play(104, 59, 0.014, 0.63, 'triangle')
    }
  }
  return {
    bell() {
      const c = new AudioContext()
      for (const f of [527, 1056, 1588, 2370]) {
        const o = c.createOscillator(),
          gain = c.createGain()
        o.frequency.value = f
        gain.gain.value = (0.05 * 527) / f
        gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 2)
        o.connect(gain)
        gain.connect(c.destination)
        o.start()
        o.stop(c.currentTime + 2)
        if (f === 527) o.onended = () => void c.close()
      }
    },
    whinny,
    attach,
    update,
    sound,
    dispose() {
      call?.pause()
      master?.disconnect()
      void ctx?.close()
    },
  }
}
