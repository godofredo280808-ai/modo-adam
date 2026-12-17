import { leerAjustes } from '../db'

let ctx: AudioContext | undefined

/** Hay que llamarlo tras un toque del usuario para que el móvil deje sonar */
export function prepararSonido() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch { /* sin sonido */ }
}

/** Pitido y vibración al acabar un descanso o una serie por tiempo */
export async function avisar() {
  const a = await leerAjustes()
  if (a.vibracion) navigator.vibrate?.([200, 100, 200])
  if (!a.sonido || !ctx) return
  const t = ctx.currentTime
  for (const [i, f] of [880, 880, 1320].entries()) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t + i * 0.18)
    g.gain.exponentialRampToValueAtTime(0.3, t + i * 0.18 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.15)
    o.connect(g).connect(ctx.destination)
    o.start(t + i * 0.18)
    o.stop(t + i * 0.18 + 0.16)
  }
}
