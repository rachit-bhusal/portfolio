// "West of the River" — an original slow 6/8 tune in D. MIDI pitches are
// ordered from thumb to little finger, with a separate answering line.
const chords = {
  D: [38, 45, 50, 54, 57, 62],
  G: [43, 50, 55, 59, 62, 69],
  Bm: [35, 42, 50, 54, 59, 62],
  A: [40, 45, 52, 57, 61, 64],
  Em: [40, 47, 52, 55, 59, 66],
  F: [42, 45, 50, 54, 57, 62],
  Asus: [45, 52, 57, 59, 62, 64],
}
type Chord = keyof typeof chords
const song: [Chord, number, number][] = [
  ['D', 66, 64],
  ['G', 62, 0],
  ['D', 57, 62],
  ['A', 64, 0],
  ['Bm', 66, 69],
  ['G', 67, 66],
  ['Em', 64, 62],
  ['Asus', 59, 57],
  ['D', 57, 62],
  ['F', 66, 0],
  ['G', 69, 67],
  ['A', 64, 61],
  ['Bm', 62, 66],
  ['G', 62, 59],
  ['A', 57, 61],
  ['D', 62, 0],
  ['G', 71, 69],
  ['F', 66, 62],
  ['Em', 64, 67],
  ['Asus', 69, 0],
  ['G', 67, 66],
  ['D', 62, 57],
  ['Em', 59, 62],
  ['A', 64, 61],
  ['D', 62, 64],
  ['G', 67, 0],
  ['Bm', 66, 62],
  ['A', 61, 57],
  ['G', 59, 62],
  ['Asus', 64, 0],
  ['D', 62, 57],
  ['D', 0, 0],
]
const patterns = [
  [0, 2, 3, 1, 4, 3],
  [0, 3, 4, 2, 3, -1],
  [0, -1, 2, 1, 3, 4],
  [0, 2, 4, 1, -1, 2],
  [0, 3, 2, 1, 4, 2],
  [0, 2, -1, 3, 2, 1],
  [0, 2, 3, 1, 4, 5],
  [0, 3, -1, 1, 2, -1],
]
const eighth = 60 / 64 / 3
const hz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12)

// Generate a small bank of strings once. Higher partials decay faster, and
// the picking point cancels some harmonics. A touch of inharmonicity softens unisons.
function string(c: BaseAudioContext, pitch: number) {
  const rate = 24000,
    buffer = c.createBuffer(1, rate * 4, rate),
    data = buffer.getChannelData(0)
  const f = hz(pitch)
  for (let n = 1; n <= 12; n++) {
    const step = (2 * Math.PI * f * n * (1 + 0.000021 * n * n)) / rate
    const damping = Math.exp(-(1.48 + 0.11 * n * n + f * 0.0016) / rate)
    let x = 0,
      y = (0.63 * Math.sin(0.73 * n)) / n ** 1.17
    const cos = Math.cos(step) * damping,
      sin = Math.sin(step) * damping
    for (let i = 0; i < data.length; i++) {
      data[i] += x
      const u = x * cos + y * sin
      y = y * cos - x * sin
      x = u
    }
  }
  for (let i = 0; i < data.length; i++) {
    const attack = 1 - Math.exp(-i / 68)
    data[i] *= attack * Math.min(1, (data.length - i) / 3000)
  }
  return buffer
}

export function score(c: BaseAudioContext, output: AudioNode) {
  const bus = c.createGain(),
    room = c.createConvolver(),
    wet = c.createGain(),
    tone = c.createBiquadFilter()
  const ir = c.createBuffer(2, Math.ceil(c.sampleRate * 2.45), c.sampleRate)
  for (let side = 0; side < 2; side++) {
    const ch = ir.getChannelData(side)
    let low = 0
    for (let i = Math.floor(c.sampleRate * 0.032); i < ch.length; i++) {
      low = 0.77 * low + 0.23 * (Math.random() - 0.5)
      ch[i] = low * (1 - i / ch.length) ** 3
    }
  }
  room.buffer = ir
  tone.frequency.value = 2090
  tone.Q.value = -3
  wet.gain.value = 0.33
  bus.connect(tone).connect(output)
  tone.connect(room).connect(wet).connect(output)
  const samples = new Map<number, AudioBuffer>()
  function pick(pitch: number, t: number, strength: number, pan: number) {
    if (!pitch) return
    // Reuse nearby strings, tuned at playback, to bound mobile memory.
    const root = 4 * Math.round(pitch / 4)
    if (!samples.has(root)) samples.set(root, string(c, root))
    const src = c.createBufferSource(),
      amp = c.createGain(),
      p = c.createStereoPanner()
    src.buffer = samples.get(root)!
    src.playbackRate.value = hz(pitch) / hz(root)
    p.pan.value = pan
    amp.gain.value = strength
    src.connect(amp).connect(p).connect(bus)
    src.start(t)
  }
  function swell(pitch: number, t: number, duration: number, volume: number, pan: number) {
    const voice = c.createOscillator(),
      level = c.createGain(),
      p = c.createStereoPanner()
    const frequency = hz(pitch)
    voice.frequency.setValueAtTime(frequency * (pan > 0 ? 0.987 : 1), t)
    voice.frequency.linearRampToValueAtTime(frequency, t + 0.31)
    voice.frequency.linearRampToValueAtTime(frequency * 1.0015, t + duration)
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(volume, t + duration * 0.33)
    level.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    p.pan.value = pan
    voice.connect(level).connect(p).connect(bus)
    voice.start(t)
    voice.stop(t + duration + 0.01)
  }
  function bar(index: number, start: number) {
    const [name, call, response] = song[index % song.length],
      strings = chords[name]
    const pattern = patterns[(index + Math.floor(index / 8)) % patterns.length]
    for (const [i, n] of pattern.entries()) {
      if (n < 0 || (!call && i > 2)) continue
      const time = start + eighth * i + [0, 0.018, 0.007, 0, 0.023, 0.011][i]
      pick(strings[n], time, [0.123, 0.074, 0.061, 0.094, 0.071, 0.056][i], -0.27 + 0.043 * n)
    }
    pick(call, start + 0.036, 0.141, 0.19)
    pick(response, start + eighth * (index % 3 === 1 ? 4 : 3) + 0.017, 0.121, 0.26)
    swell(strings[0], start, 2.34, 0.025, -0.03)
    if (index % 4 === 1 || index % 4 === 2) {
      swell(strings[4], start + 0.13, 2.9, 0.019, 0.33)
      swell(strings[3], start + 0.074, 2.55, 0.012, -0.39)
    }
  }
  let next = c.currentTime + 0.09,
    index = 0
  return {
    volume(amount: number) {
      bus.gain.setTargetAtTime(amount, c.currentTime, 0.12)
    },
    schedule(until: number) {
      if (next < c.currentTime) next = c.currentTime + 0.04
      while (next < until) {
        bar(index++, next)
        next += 6 * eighth + (index % 8 === 0 ? 0.072 : -0.009) + 0.021 * Math.sin(index * 1.46)
      }
    },
    dispose() {
      bus.disconnect()
      tone.disconnect()
      room.disconnect()
      wet.disconnect()
      samples.clear()
    },
  }
}
