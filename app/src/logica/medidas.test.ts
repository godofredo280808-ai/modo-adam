import { describe, expect, it } from 'vitest'
import { cambio, geometria, serie, ultimas } from './medidas'

const lista = [
  { fecha: '2026-11-01', ci: 86, pc: 98 },
  { fecha: '2026-12-01', ci: 84.5 },
  { fecha: '2026-12-17', ci: 83, br: 35 },
]

describe('medidas', () => {
  it('coge el último valor de cada medida', () => {
    expect(ultimas(lista)).toEqual({ ci: 83, pc: 98, br: 35 })
  })
  it('ordena la serie y calcula el cambio', () => {
    expect(serie(lista, 'ci').map((x) => x.v)).toEqual([86, 84.5, 83])
    expect(cambio(lista, 'ci')).toBe(-1.5)
    expect(cambio(lista, 'pc')).toBeUndefined()
  })
  it('el muñeco ensancha con más cintura y crece con la altura', () => {
    const ancho = (d: string) => { const n = d.match(/-?[\d.]+/g)!.map(Number); return n[7] - n[0] }
    expect(ancho(geometria({ ci: 110 }).cintas.ci)).toBeGreaterThan(ancho(geometria({ ci: 80 }).cintas.ci))
    expect(geometria({ al: 190 }).escala).toBeGreaterThan(1)
  })
})
