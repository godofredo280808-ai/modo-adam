import { describe, expect, it } from 'vitest'
import type { Sesion } from '../db'
import { discos, minutosDia, racha, rangoEjercicio, rangoMusculo, reparto, sugerencia } from './progreso'

const sesion = (inicio: number, id: string, series: any[], pesoCorporal = 80): Sesion => ({
  nombre: 'x', inicio, pesoCorporal,
  ejercicios: [{ uid: 'a', id, descanso: 90, objetivo: { repes: 5 }, series }],
})

describe('racha', () => {
  it('dos días de descanso no la rompen', () => {
    expect(racha(['2026-12-10', '2026-12-13', '2026-12-16'], '2026-12-17')).toBe(3)
  })
  it('se pierde al tercer día sin entrenar', () => {
    expect(racha(['2026-12-10', '2026-12-14'], '2026-12-17')).toBe(0)
    expect(racha(['2026-12-09', '2026-12-13'], '2026-12-15')).toBe(1)
  })
  it('hoy cuenta', () => expect(racha(['2026-12-17'], '2026-12-17')).toBe(1))
})

describe('rangos', () => {
  it('el calentamiento no cuenta y el rango no baja', () => {
    const s = [
      sesion(1, 'banca', [{ tipo: 'calentamiento', kg: 200, repes: 5, hecha: true }]),
      sesion(2, 'banca', [{ tipo: 'normal', kg: 100, repes: 5, hecha: true }]),
      sesion(3, 'banca', [{ tipo: 'normal', kg: 40, repes: 5, hecha: true }]),
    ]
    const r = rangoEjercicio('banca', s)!
    expect(r.puntos).toBe(rangoEjercicio('banca', [s[1]])!.puntos)
  })
  it('la plancha y la cinta no dan rango', () => {
    expect(rangoEjercicio('plancha', [sesion(1, 'plancha', [{ tipo: 'normal', segundos: 300, hecha: true }])])).toBeNull()
    expect(rangoMusculo('abd', [sesion(1, 'plancha', [{ tipo: 'normal', segundos: 300, hecha: true }])])).toBeNull()
  })
})

describe('reparto y tiempo', () => {
  it('principal entero, ayuda medio', () => {
    const r = reparto([{ id: 'curl', series: 2 }])
    expect(r[0].pct).toBeGreaterThan(r[r.length - 1].pct)
  })
  it('4 min por serie más cardio', () => {
    expect(minutosDia({ uid: 'd', nombre: 'x', ejercicios: [
      { uid: '1', id: 'banca', series: 3, repes: 5, descanso: 90 },
      { uid: '2', id: 'cinta', series: 1, minutos: 20, descanso: 0 },
    ] })).toBe(32)
  })
})

describe('extras', () => {
  it('propone subir peso si se completó todo', () => {
    const s = [sesion(1, 'banca', [{ tipo: 'normal', kg: 60, repes: 5, hecha: true }, { tipo: 'normal', kg: 60, repes: 6, hecha: true }])]
    expect(sugerencia('banca', s)).toBe(62.5)
  })
  it('discos por lado', () => expect(discos(100).out).toEqual([25, 15]))
})
