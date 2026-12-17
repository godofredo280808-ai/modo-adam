// Qué hace falta para cada rango, y valor de una serie para las gráficas.
import { cortes, KILOS, LASTRE, REPES, rangoSerie } from './rangos'

export type Tipo = 'kilos' | 'lastre' | 'repes' | null
export const tipoDe = (id: string): Tipo => (KILOS[id] ? 'kilos' : LASTRE[id] ? 'lastre' : REPES[id] ? 'repes' : null)
export const salto = (id: string) => KILOS[id]?.salto ?? 2.5

/** Escalones de un ejercicio (lo que mide rangoSerie) */
function escalones(id: string, pc: number): number[] {
  if (KILOS[id]) return cortes(id, pc)
  if (LASTRE[id]) {
    const p = LASTRE[id], q = 1 + p.repesLastre / 30
    return [...p.repes.map((x) => 1 + x / 30), (1 + p.chad) * q, (1 + p.trueAdam) * q]
  }
  return REPES[id]
}

/** Valor de una serie en la misma escala que los escalones */
export function valorSerie(id: string, kg: number, repes: number, pc: number) {
  if (!(repes > 0)) return 0
  if (KILOS[id]) return kg * (1 + Math.min(repes, 15) / 30)
  if (LASTRE[id]) return ((pc + kg) / pc) * (1 + Math.min(repes, 30) / 30)
  return repes
}

/** Valor mínimo para llegar a un rango y nivel */
export function umbral(id: string, rango: number, nivel: number, pc: number) {
  const L = escalones(id, pc)
  if (!L) return null
  const lo = rango ? L[rango - 1] : 0, hi = rango < 7 ? L[rango] : L[6] * 1.15
  return lo + ((hi - lo) * nivel) / 3
}

const arriba = (v: number, s: number) => Math.ceil(v / s - 1e-9) * s

export interface Pide { kg: number; repes: number; goma?: boolean }

/** Lo que pide un rango y nivel. En ejercicios de kilos, a las repes que digas. */
export function pide(id: string, rango: number, nivel: number, pc: number, repes = 10): Pide | null {
  const t = tipoDe(id)
  const v = umbral(id, rango, nivel, pc)
  if (!t || v === null) return null
  let r: Pide
  if (t === 'kilos') r = { kg: arriba(v / (1 + Math.min(repes, 15) / 30), salto(id)), repes }
  else if (t === 'repes') r = { kg: 0, repes: Math.max(1, Math.ceil(v - 1e-9)) }
  else if (rango <= 5) {
    const n = Math.ceil(30 * (v - 1) - 1e-9)
    r = n <= 0 ? { kg: 0, repes: 0, goma: true } : { kg: 0, repes: n }
  } else {
    const rl = LASTRE[id].repesLastre
    r = { kg: arriba(pc * (v / (1 + rl / 30)) - pc, 2.5), repes: rl }
  }
  // Por si el redondeo se queda corto
  while (!r.goma && t === 'kilos') {
    const x = rangoSerie(id, r.kg, r.repes, pc)
    if (x && x.rango * 3 + x.nivel >= rango * 3 + nivel) break
    r.kg += salto(id)
  }
  return r
}

export const textoPide = (p: Pide, t: Tipo) =>
  p.goma ? 'Con goma' : t === 'kilos' ? `${String(p.kg).replace('.', ',')} kg × ${p.repes}` : p.kg > 0 ? `+${String(p.kg).replace('.', ',')} kg × ${p.repes}` : `${p.repes} ${p.repes === 1 ? 'repe' : 'repes'}`

/** Siguiente nivel por encima de unos puntos */
export const siguiente = (puntos: number) => (puntos >= 23 ? null : { rango: Math.floor((puntos + 1) / 3), nivel: (puntos + 1) % 3 })
