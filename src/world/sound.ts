export function motor() {
  let audio: AudioContext | undefined,
    gain: GainNode,
    engine: OscillatorNode,
    overtone: OscillatorNode,
    last = 0
  function attach(ctx: AudioContext) {
    if (audio) return
    audio = ctx
    gain = ctx.createGain()
    gain.gain.value = 0
    engine = ctx.createOscillator()
    engine.type = 'triangle'
    overtone = ctx.createOscillator()
    overtone.type = 'sine'
    for (const node of [engine, overtone]) {
      node.connect(gain)
      node.start()
    }
    gain.connect(ctx.destination)
  }
  function update(enabled: boolean, speed: number, impact: number) {
    if (!audio || audio.state !== 'running') return
    const now = audio.currentTime,
      rpm = 42 + Math.abs(speed) * 12
    gain.gain.setTargetAtTime(enabled ? 0.022 + Math.abs(speed) * 0.003 : 0, now, 0.045)
    engine.frequency.setTargetAtTime(rpm, now, 0.07)
    overtone.frequency.setTargetAtTime(rpm * 2.03, now, 0.1)
    if (enabled && impact > 0.6 && now - last > 0.15) {
      last = now
      const tone = audio.createOscillator(),
        amp = audio.createGain()
      tone.type = 'triangle'
      tone.frequency.value = 148
      tone.frequency.exponentialRampToValueAtTime(37, now + 0.13)
      amp.gain.value = Math.min(0.21, impact * 0.028)
      amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      tone.connect(amp)
      amp.connect(audio.destination)
      tone.start()
      tone.stop(now + 0.23)
    }
  }
  return {
    attach,
    update,
    dispose() {
      if (audio) {
        engine.stop()
        overtone.stop()
        gain.disconnect()
      }
    },
  }
}
