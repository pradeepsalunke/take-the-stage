// Microphone level, measured on this device. Nothing is recorded or uploaded.
export async function openMic() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('no-mic')
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } })
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  await ctx.resume()
  const an = ctx.createAnalyser(); an.fftSize = 1024
  ctx.createMediaStreamSource(stream).connect(an)
  const buf = new Float32Array(an.fftSize)
  return {
    rms() { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length) },
    close() { stream.getTracks().forEach((t) => t.stop()); ctx.close() },
  }
}
export const toLevel = (rms) => Math.min(1, Math.max(0, (rms - 0.008) * 9))

// Applause made of a few hundred short filtered noise claps.
export function applause(seconds = 4, size = 1) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), sr = ctx.sampleRate
  const b = ctx.createBuffer(2, sr * seconds, sr)
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c)
    for (let i = 0; i < 140 * seconds * size; i++) {
      const u = Math.random(), at = Math.floor(u * d.length), len = sr * (0.006 + Math.random() * 0.012), env = Math.min(1, u * 5) * (1 - u) ** 1.3, g = (0.08 + Math.random() * 0.2) * env
      for (let j = 0; j < len && at + j < d.length; j++) d[at + j] += (Math.random() * 2 - 1) * g * (1 - j / len) ** 2
    }
  }
  const s = ctx.createBufferSource(); s.buffer = b
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.5
  s.connect(f).connect(ctx.destination); s.start(); s.onended = () => ctx.close()
}
