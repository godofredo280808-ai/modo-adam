import { describe, expect, it } from 'vitest'
import { rangoSerie } from './rangos'
import { pide, textoPide } from './requisitos'

describe('qué pide cada rango', () => {
  it('dominadas a 77 kg: repes hasta Chadlite y lastre después', () => {
    expect(textoPide(pide('dominadas', 6, 0, 77)!, 'lastre')).toBe('+20 kg × 6')
    expect(textoPide(pide('dominadas', 7, 0, 77)!, 'lastre')).toBe('+40 kg × 6')
    expect(textoPide(pide('dominadas', 5, 0, 77)!, 'lastre')).toBe('12 repes')
    expect(textoPide(pide('dominadas', 0, 0, 77)!, 'lastre')).toBe('Con goma')
  })
  it('lo que pide da justo ese rango o más', () => {
    for (const id of ['banca', 'inclinado', 'sentadilla', 'dominadas', 'flexiones'])
      for (let r = 1; r < 8; r++)
        for (let n = 0; n < 3; n++) {
          const p = pide(id, r, n, 80, 8)!
          const x = rangoSerie(id, p.kg, p.repes, 80)!
          expect(x.rango * 3 + x.nivel, `${id} ${r} ${n}`).toBeGreaterThanOrEqual(r * 3 + n)
        }
  })
})
