import { db, guardarAjustes, type MedidasDia } from '../db'
import { fechaDe } from './progreso'

export type Clave = 'al' | 'pe' | 'pc' | 'ci' | 'ca' | 'br' | 'mu' | 'ge' | 'ho'
export const MEDIDAS: { k: Clave; nombre: string; unidad: string; rango: [number, number]; como: string }[] = [
  { k: 'ci', nombre: 'Cintura', unidad: 'cm', rango: [60, 125], como: 'A la altura del ombligo, sin meter barriga y soltando el aire.' },
  { k: 'pe', nombre: 'Peso', unidad: 'kg', rango: [40, 150], como: 'Por la mañana, en ayunas y después de ir al baño.' },
  { k: 'pc', nombre: 'Pecho', unidad: 'cm', rango: [75, 135], como: 'Por la parte más ancha, a la altura de los pezones, con los brazos relajados.' },
  { k: 'ho', nombre: 'Hombros', unidad: 'cm', rango: [90, 145], como: 'Rodeando los dos hombros por la parte más ancha.' },
  { k: 'br', nombre: 'Brazo', unidad: 'cm', rango: [24, 52], como: 'Por la mitad del brazo, relajado y colgando.' },
  { k: 'ca', nombre: 'Cadera', unidad: 'cm', rango: [80, 130], como: 'Por la parte más ancha del culo, con los pies juntos.' },
  { k: 'mu', nombre: 'Muslo', unidad: 'cm', rango: [42, 76], como: 'Por la parte más ancha, justo debajo del glúteo.' },
  { k: 'ge', nombre: 'Gemelo', unidad: 'cm', rango: [28, 50], como: 'Por la parte más ancha, de pie y con el peso repartido.' },
  { k: 'al', nombre: 'Altura', unidad: 'cm', rango: [140, 210], como: 'Descalzo, de espaldas a la pared.' },
]
export const infoMedida = (k: Clave) => MEDIDAS.find((m) => m.k === k)!
export const fmtMedida = (v?: number) => (v === undefined ? '—' : String(Math.round(v * 10) / 10).replace('.', ','))

/** Último valor conocido de cada medida */
export function ultimas(lista: MedidasDia[]) {
  const o: Partial<Record<Clave, number>> = {}
  for (const m of [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha)))
    for (const k of Object.keys(m) as (Clave | 'fecha')[]) if (k !== 'fecha' && m[k] !== undefined) o[k] = m[k]
  return o
}

/** Valores de una medida en el tiempo */
export const serie = (lista: MedidasDia[], k: Clave) =>
  lista.filter((m) => m[k] !== undefined).sort((a, b) => a.fecha.localeCompare(b.fecha)).map((m) => ({ fecha: m.fecha, v: m[k]! }))

/** Diferencia con la medición anterior */
export function cambio(lista: MedidasDia[], k: Clave) {
  const s = serie(lista, k)
  return s.length < 2 ? undefined : Math.round((s[s.length - 1].v - s[s.length - 2].v) * 10) / 10
}

export async function guardarMedidas(valores: Partial<Record<Clave, number>>, fecha = fechaDe(Date.now())) {
  const limpio = Object.fromEntries(Object.entries(valores).filter(([, v]) => typeof v === 'number' && v > 0))
  if (!Object.keys(limpio).length) return
  const viejo = await db.medidas.get(fecha)
  await db.medidas.put({ ...viejo, ...limpio, fecha })
  if (limpio.pe) {
    await guardarAjustes({ pesoCorporal: limpio.pe })
    await db.pesos.put({ fecha, kg: limpio.pe })
  }
  if (limpio.al) await guardarAjustes({ altura: limpio.al })
}

// ---------- Muñeco que cambia con las medidas (sacado del diseño E5) ----------
const N = { al: 178, pe: 77, pc: 99, ci: 83, ca: 96, br: 35, mu: 56, ge: 37 }
const D = ['M100 46L90 50Q88 60 74 64Q54 63 47 79Q42 93 41 107Q36 121 37 137Q30 151 29 181Q24 193 27 204Q32 211 38 202L42 183Q50 166 54 144Q60 128 64 108Q67 130 74 150Q65 166 63 184Q57 210 63 238Q66 252 70 262Q62 282 68 306Q73 320 75 331L67 341Q70 346 91 343L89 329Q96 304 94 284Q93 272 91 262Q98 238 99 208L100 200Z', 'M90 53Q86 62 72 66L90 70Q96 64 96 56Z', 'M62 68Q51 70 47 83Q44 95 46 104Q52 101 55 97Q54 80 62 68Z', 'M65 68Q73 69 75 70Q66 78 64 88Q62 93 58 96Q57 80 65 68Z', 'M98 75Q84 67 75 71Q70 77 67.5 83Q82 82 98 91Z', 'M67 86Q82 85 98 94V101Q95 107 86 107Q72 107 65 93Z', 'M62 96Q50 101 45 108Q39 122 41 136Q52 141 56 128Q62 112 62 96Z', 'M41 141Q33 152 32 181L40 183Q50 164 52 145Q47 139 41 141Z', 'M86 111Q94 110 98 107V122H86Z', 'M86 125H98V138H86Z', 'M86 141H98V154H86Z', 'M86 157H98V187Q90 178 86 166Z', 'M67 108Q74 112 83 111L83 160Q77 156 74 148Q69 128 67 108Z', 'M69 186Q60 210 66 236Q69 247 74 251Q79 236 77 214Q76 198 69 186Z', 'M73 184Q80 200 81 220Q82 238 80 249Q86 244 88 230Q91 212 87 198Q82 188 73 184Z', 'M92 214Q91 232 85 245Q83 256 88 257Q94 251 95 238Q96 226 92 214Z', 'M89 196Q94 204 96 214L98 202Z', 'M75 255Q80 251 86 259Q85 267 80 268Q75 265 75 255Z', 'M70 272Q63 288 69 306Q73 317 76 322Q77 296 74 274Z', 'M88 270Q95 284 91 302Q88 314 85 322Q88 296 85 274Z', 'M77 273Q81 292 79 322L82 326Q85 300 82 273Z']

const it = (T: number[][], y: number) => {
  if (y <= T[0][0]) return T[0][1]
  for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]) }
  return T[T.length - 1][1]
}
const ar = (c: number, y: number, rx: number, ry: number) => `M${(c - rx).toFixed(1)} ${y}A${rx.toFixed(1)} ${ry} 0 0 0 ${(c + rx).toFixed(1)} ${y}`

/** Formas del cuerpo para unas medidas. Devuelve los trazos y las cintas de medir. */
export function geometria(m: Partial<Record<Clave, number>>) {
  const s = { ...N, ...Object.fromEntries(Object.entries(m).filter(([, v]) => v)) } as typeof N
  const g = 1 + ((s.pe / (s.al * s.al)) / (N.pe / (N.al * N.al)) - 1) * 0.35
  const k: Record<string, number> = {}
  const fuerza: Record<string, number> = { br: 1.9, mu: 1.7, ge: 1.6 }
  for (const q of ['pc', 'ci', 'ca', 'br', 'mu', 'ge'] as const)
    k[q] = Math.max(0.55, (1 + (s[q] / N[q] - 1) * (fuerza[q] ?? 1.5)) * g)
  const TR = [[48, 1], [66, 1 + (k.pc - 1) * 0.8], [80, k.pc], [106, k.pc], [150, k.ci], [181, k.ca], [206, k.ca]]
  const AX = [[78, 56], [120, 50], [138, 45], [183, 35], [208, 32]]
  const hs = 100 - (100 - 63) * k.pc - 63
  const cx = 100 - (100 - 82) * k.ca
  const LG = [[206, k.mu], [240, k.mu], [258, 1 + (k.mu - 1) * 0.4], [272, k.ge], [300, k.ge], [326, 1], [346, 1]]
  const pt = (x: number, y: number) => {
    if (x <= 63 && y > 69 && y < 213) {
      const a = it(AX, y), mm = it([[78, 1 + (k.br - 1) * 0.7], [110, k.br], [140, k.br], [180, 1 + (k.br - 1) * 0.3], [210, 1]], y)
      return a + (x - a) * mm + hs
    }
    if (y > 203) {
      const t = Math.min(1, (y - 203) / 16), L = cx + (x - 82) * it(LG, y), U = 100 - (100 - x) * k.ca
      return Math.min(99.6, U + (L - U) * t)
    }
    return 100 - (100 - x) * it(TR, y)
  }
  const wp = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${pt(+x, +y).toFixed(1)} ${y}`)
  const ba = it(AX, 120) + hs
  return {
    escala: s.al / N.al,
    trazos: D.map(wp),
    cintas: {
      pc: ar(100, 92, (100 - 64) * k.pc, 9), ci: ar(100, 151, 26.5 * k.ci, 6), ca: ar(100, 183, 37 * k.ca, 7),
      br: ar(ba, 120, 11 * k.br, 3.5), mu: ar(cx, 226, 18.5 * k.mu, 4.5), ge: ar(cx - 1, 288, 14.5 * k.ge, 3.5),
    } as Record<string, string>,
  }
}
