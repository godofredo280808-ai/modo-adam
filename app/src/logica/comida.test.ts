import { describe, expect, it } from 'vitest'
import { aporte, buscar, calcularReceta, type Alimento } from './comida'

const a = (id: string, nombre: string, kcal = 100): Alimento => ({
  id, nombre, kcal, prot: 10, carb: 5, grasa: 2, raciones: [{ nombre: '1 ración', g: 150 }], tipo: 'ingrediente', fuente: 'propia',
})

describe('comida', () => {
  it('busca sin tildes y primero lo que empieza igual', () => {
    const l = [a('1', 'Ensalada con plátano'), a('2', 'Plátano'), a('3', 'Pan')]
    const r = buscar('platano', l)
    expect(r.map((x) => x.id).filter((id) => ['1', '2', '3'].includes(id))).toEqual(['2', '1'])
    expect(r.some((x) => x.id.startsWith('usda:'))).toBe(true)
  })
  it('calcula por gramos', () => {
    expect(aporte(a('1', 'x', 200), 150)).toEqual({ kcal: 300, prot: 15, carb: 7.5, grasa: 3 })
  })
  it('reparte una receta en raciones', () => {
    const r = calcularReceta([{ a: a('p', 'pasta', 355), g: 200 }, { a: a('t', 'atún', 110), g: 120 }], 2)
    expect(r.total.kcal).toBe(842)
    expect(r.racion.kcal).toBe(421)
    expect(r.racionG).toBe(160)
  })
})
