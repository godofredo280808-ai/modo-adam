import type { Carpeta, Dia, Sesion } from '../db'
import { fechaDe } from './progreso'

export const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
export const NOMBRES_DIA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/** 0 = lunes … 6 = domingo */
export const diaSemana = (t = Date.now()) => (new Date(t).getDay() + 6) % 7

export function inicioSemana(t = Date.now()) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - diaSemana(t))
  return d.getTime()
}

/** Qué días de esta semana (0-6) has entrenado */
export function entrenadosSemana(sesiones: Sesion[], t = Date.now()) {
  const ini = inicioSemana(t)
  const out = new Set<number>()
  for (const s of sesiones) if (s.inicio >= ini) out.add(diaSemana(s.inicio))
  return out
}

/** Días de la carpeta ya hechos esta semana (por uid) */
export function hechosSemana(sesiones: Sesion[], carpetaId?: number, t = Date.now()) {
  const ini = inicioSemana(t)
  return new Set(sesiones.filter((s) => s.inicio >= ini && s.carpetaId === carpetaId).map((s) => s.diaUid))
}

/** El día que toca hoy en la carpeta en uso, o null si hoy se descansa */
export function hoyToca(c: Carpeta | undefined, sesiones: Sesion[], t = Date.now()): Dia | null {
  if (!c) return null
  const hoy = diaSemana(t)
  const hechos = hechosSemana(sesiones, c.id, t)
  const deHoy = c.dias.find((d) => d.diaSemana === hoy)
  if (deHoy && !hechos.has(deHoy.uid)) return deHoy
  // Si la carpeta no tiene días de la semana, toca el primero sin hacer
  if (c.dias.every((d) => d.diaSemana === undefined)) return c.dias.find((d) => !hechos.has(d.uid)) ?? null
  return null
}

export const entrenoHoy = (sesiones: Sesion[], t = Date.now()) => sesiones.some((s) => fechaDe(s.inicio) === fechaDe(t))

export function textoDuracion(min: number) {
  const h = Math.floor(min / 60), m = min % 60
  return h ? `${h} h ${m} min` : `${m} min`
}
