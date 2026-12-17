import type { Dia, EjSesion, Serie, Sesion } from '../db'
import { ej, MUSCULOS } from './catalogo'
import { KILOS, RANGOS, rangoSerie } from './rangos'

export interface Rango { rango: number; nivel: number; puntos: number }

const NIVELES = ['I', 'II', 'III']
export const nombreRango = (r: { rango: number; nivel: number }) => `${RANGOS[r.rango]} ${NIVELES[r.nivel]}`
export const desdePuntos = (p: number): Rango => {
  const q = Math.max(0, Math.min(23, Math.floor(p + 1e-9)))
  return { rango: Math.floor(q / 3), nivel: q % 3, puntos: p }
}
/** Lo que falta para el siguiente nivel, en puntos de 0 a 100 */
export const faltaParaSubir = (p: number) => Math.max(1, Math.round((Math.floor(p + 1e-9) + 1 - p) * 100))

/** Series que cuentan: hechas y que no son de calentamiento */
export const cuenta = (s: Serie) => s.hecha && s.tipo !== 'calentamiento'

export function rangoDeSerie(id: string, s: Serie, pesoCorporal: number) {
  const e = ej(id)
  if (e.rango === 'cardio' || e.rango === 'sin_tabla' || e.medida === 'tiempo') return null
  return rangoSerie(id, s.kg ?? 0, s.repes ?? 0, pesoCorporal)
}

/** Mejor rango conseguido en un ejercicio. Un rango ganado no baja. */
export function rangoEjercicio(id: string, sesiones: Sesion[]): Rango | null {
  let mejor: Rango | null = null
  for (const se of sesiones)
    for (const e of se.ejercicios)
      if (e.id === id)
        for (const s of e.series) {
          if (!cuenta(s)) continue
          const r = rangoDeSerie(id, s, se.pesoCorporal)
          if (!r) continue
          const p = r.rango * 3 + r.nivel
          if (!mejor || p > mejor.puntos) mejor = { ...r, puntos: p }
        }
  return mejor
}

const DIAS_RECIENTES = 28

/** Rango de un músculo: media de sus ejercicios, ponderada por series recientes */
export function rangoMusculo(m: string, sesiones: Sesion[], ahora = Date.now()): Rango | null {
  const ids = new Set<string>()
  const recientes = new Map<string, number>()
  for (const se of sesiones)
    for (const e of se.ejercicios) {
      if (!ej(e.id).principal.includes(m)) continue
      ids.add(e.id)
      if (ahora - se.inicio < DIAS_RECIENTES * 864e5)
        recientes.set(e.id, (recientes.get(e.id) ?? 0) + e.series.filter(cuenta).length)
    }
  let suma = 0, peso = 0
  for (const id of ids) {
    const r = rangoEjercicio(id, sesiones)
    if (!r) continue
    const w = 1 + (recientes.get(id) ?? 0)
    suma += r.puntos * w
    peso += w
  }
  return peso ? desdePuntos(suma / peso) : null
}

export function rangosMusculos(sesiones: Sesion[]) {
  const out: Record<string, Rango> = {}
  for (const m of Object.keys(MUSCULOS)) {
    const r = rangoMusculo(m, sesiones)
    if (r) out[m] = r
  }
  return out
}

export function rangoGrupo(musculos: string[], todos: Record<string, Rango>): Rango | null {
  const v = musculos.map((m) => todos[m]).filter(Boolean)
  return v.length ? desdePuntos(v.reduce((a, r) => a + r.puntos, 0) / v.length) : null
}

export function rangoGeneral(todos: Record<string, Rango>): Rango | null {
  return rangoGrupo(Object.keys(todos), todos)
}

/** Reparto por músculo: serie entera al principal, media al que ayuda */
export function reparto(ejercicios: { id: string; series: number }[]) {
  const t: Record<string, number> = {}
  for (const { id, series } of ejercicios) {
    const e = ej(id)
    if (e.medida === 'cardio') continue
    for (const m of e.principal) t[m] = (t[m] ?? 0) + series
    for (const m of e.ayuda) t[m] = (t[m] ?? 0) + series / 2
  }
  const total = Object.values(t).reduce((a, b) => a + b, 0) || 1
  return Object.entries(t)
    .map(([m, v]) => ({ m, nombre: MUSCULOS[m], pct: Math.round((v / total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
}

/** Tiempo estimado de un día: 4 min por serie más los minutos de cardio */
export function minutosDia(d: Dia) {
  return d.ejercicios.reduce((a, e) => a + (ej(e.id).medida === 'cardio' ? e.minutos ?? 0 : e.series * 4), 0)
}

export function kilosSesion(s: Sesion) {
  let t = 0
  for (const e of s.ejercicios) for (const x of e.series) if (cuenta(x)) t += (x.kg ?? 0) * (x.repes ?? 0)
  return Math.round(t)
}
export const seriesHechas = (s: Sesion) =>
  s.ejercicios.reduce((a, e) => a + e.series.filter(cuenta).length, 0)

/** Fecha local AAAA-MM-DD */
export const fechaDe = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

/**
 * Racha: días entrenados seguidos. Dos días de descanso no la rompen;
 * se pierde al tercer día seguido sin entrenar.
 */
export function racha(fechas: string[], hoy: string) {
  const dias = [...new Set(fechas)].filter((f) => f <= hoy).sort().reverse()
  if (!dias.length || diasEntre(dias[0], hoy) > 2) return 0
  let n = 1
  for (let i = 1; i < dias.length; i++) {
    if (diasEntre(dias[i], dias[i - 1]) > 3) break
    n++
  }
  return n
}

/** Lo que hiciste la última vez en un ejercicio */
export function ultimaVez(id: string, sesiones: Sesion[]): EjSesion | undefined {
  for (let i = sesiones.length - 1; i >= 0; i--) {
    const e = sesiones[i].ejercicios.find((x) => x.id === id && x.series.some(cuenta))
    if (e) return e
  }
}

/** Si la última vez completaste todo, propone subir un salto de peso */
export function sugerencia(id: string, sesiones: Sesion[]): number | null {
  const e = ej(id)
  if (e.medida !== 'kilos_repes') return null
  const u = ultimaVez(id, sesiones)
  if (!u) return null
  const normales = u.series.filter((s) => s.tipo === 'normal')
  if (!normales.length || !normales.every((s) => s.hecha && (s.repes ?? 0) >= (u.objetivo.repes ?? 0))) return null
  const kg = Math.max(...normales.map((s) => s.kg ?? 0))
  return kg > 0 ? +(kg + (KILOS[id]?.salto ?? 2.5)).toFixed(2) : null
}

/** Fuerza máxima estimada (fórmula de Epley) */
export const unaRM = (kg: number, repes: number) => (repes <= 1 ? kg : kg * (1 + repes / 30))

export interface Records { kg: number; repes: number; segundos: number; rm: number }
export function records(id: string, sesiones: Sesion[]): Records {
  const r: Records = { kg: 0, repes: 0, segundos: 0, rm: 0 }
  for (const se of sesiones)
    for (const e of se.ejercicios)
      if (e.id === id)
        for (const s of e.series) {
          if (!cuenta(s)) continue
          r.kg = Math.max(r.kg, s.kg ?? 0)
          r.repes = Math.max(r.repes, s.repes ?? 0)
          r.segundos = Math.max(r.segundos, s.segundos ?? 0)
          r.rm = Math.max(r.rm, unaRM(s.kg ?? 0, s.repes ?? 0))
        }
  return r
}

/** Discos por lado para una barra (20 kg por defecto) */
export function discos(total: number, barra = 20, disponibles = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let lado = (total - barra) / 2
  const out: number[] = []
  if (lado <= 0) return { out, sobra: 0 }
  for (const d of disponibles)
    while (lado + 1e-9 >= d) {
      out.push(d)
      lado -= d
    }
  return { out, sobra: +(lado * 2).toFixed(2) }
}
