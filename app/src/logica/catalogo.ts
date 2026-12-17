import datos from '../datos/ejercicios.json'
import type { Medida } from '../db'

export interface Ejercicio {
  id: string
  nombre: string
  grupo: string
  material: string[]
  principal: string[]
  ayuda: string[]
  rango: 'kilos' | 'repes' | 'repes_y_lastre' | 'sin_tabla' | 'cardio'
  medida: Medida
  dibujo: string
}

export const MUSCULOS: Record<string, string> = datos.musculos
export const EJERCICIOS = datos.ejercicios as Ejercicio[]
const porId = new Map(EJERCICIOS.map((e) => [e.id, e]))

export function ej(id: string): Ejercicio {
  return (
    porId.get(id) ?? {
      id, nombre: id, grupo: '', material: [], principal: [], ayuda: [],
      rango: 'sin_tabla', medida: 'kilos_repes', dibujo: '',
    }
  )
}

export const dibujo = (id: string) => `./${ej(id).dibujo}`

/** Grupos que se ven en la pantalla de rangos */
export const GRUPOS = {
  frente: [
    { nombre: 'Pecho', musculos: ['pecA', 'pecB'] },
    { nombre: 'Hombro', musculos: ['delA', 'delL'] },
    { nombre: 'Brazo', musculos: ['bic', 'tri', 'ant'] },
    { nombre: 'Abdomen', musculos: ['abd'] },
    { nombre: 'Pierna', musculos: ['qua', 'gem'] },
  ],
  espalda: [
    { nombre: 'Espalda', musculos: ['lat', 'lum'] },
    { nombre: 'Trapecio', musculos: ['tra'] },
    { nombre: 'Hombro de atrás', musculos: ['delP'] },
    { nombre: 'Glúteo', musculos: ['glu'] },
    { nombre: 'Femoral', musculos: ['ham'] },
  ],
}

/** "3 × 10", "3 × 60 s", "20 min" */
export function objetivoTexto(medida: Medida, p: { series?: number; repes?: number; segundos?: number; minutos?: number }) {
  if (medida === 'cardio') return `${p.minutos ?? 0} min`
  if (medida === 'tiempo') return `${p.series ?? 0} × ${p.segundos ?? 0} s`
  return `${p.series ?? 0} × ${p.repes ?? 0}`
}

export const mmss = (s: number) => {
  s = Math.max(0, Math.round(s))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Quita tildes y pasa a minúsculas, para buscar */
export const normaliza = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
