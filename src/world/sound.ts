import { score } from './score'
import type { Climate } from '../climate'
import { deck, wet } from './trail'
import { river } from './places'
export function countryside() {
  let call: HTMLAudioElement | undefined,
    nextCall = 0
  function whinny() {
    const now = performance.now()
    if (now < nextCall) return false
    nextCall = now + 2820
    if (!ctx || ctx.state !== 'running') return true
    call ??= new Audio('/whinny.mp3')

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
    rain: GainNode,
    regional = 0,
    local: Climate | undefined,
    noise: AudioBuffer,
    scoreBus: GainNode,
    music: ReturnType<typeof score> | undefined,
    timer: number | undefined,
    bird = 0,
    breath = 0,
    level = 58
  try {
    const value = localStorage.getItem('rachit.music')
    if (value !== null && Number.isFinite(+value)) level = Math.min(100, Math.max(0, +value))
  } catch {
    /* private mode */
  }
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
    rain = rustle(5300)
    scoreBus = c.createGain()
    scoreBus.connect(c.destination)
    scoreBus.gain.value = 0
    music = score(c, scoreBus)
    music.volume(level / 100)
    // Schedule against the audio clock, independent of WebGL and reduced motion.
    function fill() {
      if (!music || c.state !== 'running') return
      scoreBus.gain.setTargetAtTime(document.hidden ? 0 : 1, c.currentTime, 0.24)
      if (!document.hidden && level > 0) music.schedule(c.currentTime + 0.58)
    }
    fill()
    timer = window.setInterval(fill, 220)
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
    return osc
  }
  let lastRope = -1
  function noiseHit(freq: number, dur: number, level: number, pan = 0, delay = 0) {
    if (!ctx || ctx.state !== 'running') return
    const t = ctx.currentTime + delay,
      src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      p = ctx.createStereoPanner()
    src.buffer = noise
    filter.type = 'bandpass'
    filter.frequency.value = freq * (0.91 + Math.random() * 0.2)
    filter.frequency.exponentialRampToValueAtTime(freq * 0.4, t + dur)
    p.pan.value = pan
    gain.gain.value = 0.00001
    gain.gain.linearRampToValueAtTime(level, t + dur * 0.29)
    gain.gain.exponentialRampToValueAtTime(0.00001, t + dur)
    src.connect(filter).connect(gain).connect(p).connect(master)
    src.start(t, Math.random() * 0.42, dur)
    return src
  }
  const throws = new Set<AudioScheduledSourceNode>()
  function keep(node?: AudioScheduledSourceNode) {
    if (!node) return
    throws.add(node)
    node.onended = () => throws.delete(node)
  }
  function rope(event: string, power = 1) {
    if (!ctx || ctx.state !== 'running' || (ctx.currentTime - lastRope < 0.094 && event !== 'snap'))
      return
    lastRope = ctx.currentTime
    const hard = event === 'snap' || event === 'catch'
    keep(
      noiseHit(
        hard ? 3500 : event === 'spin' ? 1470 : 2400,
        hard ? 0.129 : 0.34,
        power * (event === 'snap' ? 0.235 : 0.129),
        event === 'return' ? 0.43 : -0.22,
      ),
    )
    if (hard || event === 'draw') keep(play(hard ? 290 : 202, hard ? 101 : 118, 0.031, 0.16, 'triangle'))
  }
  function sound(x: number, z: number, v: number) {
    if (document.hidden) call?.pause()
    if (!ctx || ctx.state !== 'running') return
    const wood = deck(x, z),
      mud = wet(x, z)
    play(wood ? 249 : mud ? 82 : 135, 54, 0.04 + v * 0.014, wood ? 0.175 : 0.113, 'triangle')
    play(wood ? 770 : 486, 138, 0.018, 0.056, 'triangle', 0.019)
    if (local && local.rain + local.cover + local.fall > 0.3)
      noiseHit(local.cover > 0.3 ? 2700 : local.rain > 0.3 ? 1100 : 4600, 0.18, 0.085)
    if (mud) play(214, 550, 0.027, 0.14, 'sine', 0.066)
    if (Math.random() < 0.27) play(326, 199, 0.009, 0.131, 'triangle', 0.08)
  }
  function update(active: boolean, x: number, z: number, s?: Climate) {
    if (document.hidden) call?.pause()
    if (!ctx || ctx.state !== 'running') return
    const t = ctx.currentTime
    master.gain.setTargetAtTime(active ? 0.74 : 0, t, 0.09)
    if (!active) return
    local = s
    rain.gain.setTargetAtTime(0.051 * (s?.rain ?? 0), t, 0.51)
    wind.gain.setTargetAtTime(0.013 + 0.033 * (s?.wind ?? 0) + 0.008 * Math.cos(t), t, 0.42)
    if (s && t > regional) {
      regional = t + 3 + Math.random() * 5
      if (Math.hypot(x - 13, z + 11) < 6) {
        noiseHit(420, 1.44, 0.16, -0.46)
        play(235, 196, 0.009, 0.49)
      } else if (z < -9) {
        play(780, 774, 0.019, 2.4)
        play(1540, 1532, 0.009, 1.69)
        play(820, 1430, 0.012, 0.139, 'triangle', 0.47)
      } else if (s.rain > 0.35) {
        noiseHit(4200, 0.15, 0.067, 0.47)
        play(1300, 850, 0.004, 0.12)
      } else if (s.summer > 0.3 || s.night > 0.6) {
        for (let j = 0; j < 6; j++) play(3240, 3410, 0.0018, 0.08, 'sine', 0.105 * j)
      } else if (s.fall > 0.3) noiseHit(4300, 1.21, 0.076, 0.48)
    }
    water.gain.setTargetAtTime(0.032 * Math.max(0, 1 - Math.abs(x - river(z)) / 2.3), t, 0.16)
    if (t > bird && s && s.storm + s.winter + s.night < 0.55) {
      bird = t + 9 + Math.random() * 14
      play(1700, 2670, 0.004, 0.18)
      play(2370, 1600, 0.003, 0.221, 'sine', 0.23)
    }
    if (t > breath) {
      breath = t + 5 + Math.random() * 6
      wind.gain.linearRampToValueAtTime(0.062, t + 0.43)
      play(104, 59, 0.014, 0.63, 'triangle')
    }
  }
  return {
    get musicLevel() {
      return level
    },
    set musicLevel(value: number) {
      level = Math.min(100, Math.max(0, value))
      music?.volume(level / 100)
      try {
        localStorage.setItem('rachit.music', String(level))
      } catch {
        /* session only */
      }
    },
    quiet() {
      call?.pause()
    },
    rope,
    stopRope() {
      for (const node of throws) node.stop()
      throws.clear()
    },
    thunder(delay: number) {
      noiseHit(134, 1.48, 0.42, -0.52, delay)
    },
    bell() {
      if (ctx?.state === 'running')
        for (const f of [527, 1056, 1588, 2370]) play(f, f * 0.998, (0.05 * 527) / f, 2)
    },
    whinny,
    attach,
    update,
    sound,
    dispose() {
      call?.pause()
      clearInterval(timer)
      music?.dispose()
      scoreBus?.disconnect()
      master?.disconnect()
      void ctx?.close()
    },
  }
}
