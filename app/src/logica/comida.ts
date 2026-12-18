import base from '../datos/alimentos.json'
import { db, type AlimentoGuardado, type Momento, type Registro } from '../db'
import { normaliza } from './catalogo'
import { fechaDe } from './progreso'

export type Alimento = AlimentoGuardado
export const MOMENTOS: { id: Momento; nombre: string }[] = [
  { id: 'desayuno', nombre: 'Desayuno' },
  { id: 'comida', nombre: 'Comida' },
  { id: 'merienda', nombre: 'Merienda' },
  { id: 'cena', nombre: 'Cena' },
]
export const nombreMomento = (m: Momento) => MOMENTOS.find((x) => x.id === m)!.nombre
/** "al desayuno", "a la cena"… */
export const aMomento = (m: Momento) => (m === 'desayuno' ? 'al desayuno' : `a la ${m}`)

/** Base incluida en la app (sin conexión). Valores por 100 g. */
export const BASE = (base as unknown as { alimentos: Omit<Alimento, 'fuente'>[] }).alimentos.map((a) => ({ ...a, fuente: 'base' as const }))
const indice = BASE.map((a) => ({ a, t: normaliza(a.nombre) }))

/** Momento que toca según la hora */
export function momentoAhora(t = Date.now()): Momento {
  const h = new Date(t).getHours()
  return h < 11 ? 'desayuno' : h < 17 ? 'comida' : h < 20 ? 'merienda' : 'cena'
}

/** Busca en la base y en lo guardado, sin importar tildes. Primero lo que empieza igual. */
export function buscar(q: string, guardados: Alimento[], limite = 60): Alimento[] {
  const n = normaliza(q.trim())
  if (!n) return []
  const palabras = n.split(/\s+/)
  const vale = (t: string) => palabras.every((p) => t.includes(p))
  const propios = guardados.filter((a) => vale(normaliza(`${a.nombre} ${a.marca ?? ''}`)))
  const deBase = indice.filter((x) => vale(x.t)).map((x) => x.a)
  const puntos = (a: Alimento) => {
    const t = normaliza(a.nombre)
    return (t.startsWith(n) ? 0 : t.split(' ').some((w) => w.startsWith(palabras[0])) ? 1 : 2) - (a.usado ?? 0) * 0.01 + t.length * 0.001
  }
  const vistos = new Set<string>()
  return [...propios, ...deBase]
    .filter((a) => !vistos.has(a.id) && vistos.add(a.id))
    .sort((a, b) => puntos(a) - puntos(b))
    .slice(0, limite)
}

export const racion = (a: Alimento) => a.raciones[0] ?? { nombre: '100 g', g: 100 }

/** Calcula lo que aportan unos gramos */
export function aporte(a: Pick<Alimento, 'kcal' | 'prot' | 'carb' | 'grasa'>, g: number) {
  const k = g / 100
  return { kcal: Math.round(a.kcal * k), prot: +(a.prot * k).toFixed(1), carb: +(a.carb * k).toFixed(1), grasa: +(a.grasa * k).toFixed(1) }
}

export function sumar(rs: Pick<Registro, 'kcal' | 'prot' | 'carb' | 'grasa'>[]) {
  return rs.reduce((t, r) => ({ kcal: t.kcal + r.kcal, prot: t.prot + r.prot, carb: t.carb + r.carb, grasa: t.grasa + r.grasa }), { kcal: 0, prot: 0, carb: 0, grasa: 0 })
}

export async function anotar(a: Alimento, g: number, momento: Momento, fecha = fechaDe(Date.now())) {
  await db.registros.add({ fecha, momento, alimentoId: a.id, nombre: a.nombre, g, hora: Date.now(), ...aporte(a, g) })
  // Se guarda en el móvil para "Recientes" y para que funcione sin conexión
  const viejo = await db.alimentos.get(a.id)
  await db.alimentos.put({ ...a, ...viejo, usado: (viejo?.usado ?? 0) + 1, visto: Date.now() })
}

/** Apunta que lo has mirado, para que salga en «Recientes» */
export async function marcarVisto(a: Alimento) {
  const viejo = await db.alimentos.get(a.id)
  await db.alimentos.put({ ...a, ...viejo, visto: Date.now() })
}

export async function copiarAyer(momento?: Momento) {
  const hoy = fechaDe(Date.now())
  const ayer = fechaDe(Date.now() - 864e5)
  const rs = (await db.registros.where('fecha').equals(ayer).toArray()).filter((r) => !momento || r.momento === momento)
  await db.registros.bulkAdd(rs.map(({ id: _id, ...r }) => ({ ...r, fecha: hoy, hora: Date.now() })))
  return rs.length
}

/** Receta: ingredientes con gramos, repartida en raciones */
export function calcularReceta(ings: { a: Pick<Alimento, 'kcal' | 'prot' | 'carb' | 'grasa'>; g: number }[], porciones: number) {
  const total = sumar(ings.map((i) => aporte(i.a, i.g)))
  const peso = ings.reduce((s, i) => s + i.g, 0)
  const por100 = peso ? { kcal: (total.kcal / peso) * 100, prot: (total.prot / peso) * 100, carb: (total.carb / peso) * 100, grasa: (total.grasa / peso) * 100 } : { kcal: 0, prot: 0, carb: 0, grasa: 0 }
  const n = Math.max(1, porciones)
  return { total, peso, por100, racionG: Math.round(peso / n), racion: { kcal: Math.round(total.kcal / n), prot: Math.round(total.prot / n) } }
}

// ---------- Open Food Facts ----------
// Límites: 100 productos/min y 10 búsquedas/min. Solo se consulta al escanear o al pulsar "Buscar en internet".
const OFF = 'https://world.openfoodfacts.org'
const CAMPOS = 'code,product_name,product_name_es,brands,nutriments,serving_quantity,serving_size,quantity'

interface ProductoOFF {
  code: string; product_name?: string; product_name_es?: string; brands?: string
  nutriments?: Record<string, number>; serving_quantity?: number | string; serving_size?: string
}

function desdeOFF(p: ProductoOFF): Alimento | null {
  const n = p.nutriments ?? {}
  const kcal = n['energy-kcal_100g'] ?? (n['energy_100g'] ? n['energy_100g'] / 4.184 : undefined)
  if (kcal === undefined) return null
  const sq = Number(p.serving_quantity)
  return {
    id: `off:${p.code}`, codigo: p.code, nombre: (p.product_name_es || p.product_name || 'Producto sin nombre').trim(),
    marca: p.brands?.split(',')[0]?.trim(), kcal: Math.round(kcal), prot: n['proteins_100g'] ?? 0, carb: n['carbohydrates_100g'] ?? 0, grasa: n['fat_100g'] ?? 0,
    raciones: sq > 0 ? [{ nombre: p.serving_size ? `Unidad de ${p.serving_size}` : `Unidad de ${sq} g`, g: sq }] : [{ nombre: '100 g', g: 100 }],
    tipo: 'producto', fuente: 'off',
  }
}

/** Busca un código de barras: primero en el móvil, luego en Open Food Facts */
export async function porCodigo(codigo: string): Promise<Alimento | null | 'sin-red'> {
  const local = await db.alimentos.where('codigo').equals(codigo).first()
  if (local) return local
  try {
    const r = await fetch(`${OFF}/api/v2/product/${encodeURIComponent(codigo)}.json?fields=${CAMPOS}`)
    if (r.status === 404) return null
    const j = await r.json()
    if (j.status !== 1 || !j.product) return null
    const a = desdeOFF({ ...j.product, code: codigo })
    if (a) await db.alimentos.put(a)
    return a
  } catch {
    return 'sin-red'
  }
}

export async function buscarEnInternet(q: string): Promise<Alimento[] | 'sin-red' | 'error'> {
  if (!navigator.onLine) return 'sin-red'
  const limpiar = (p: ProductoOFF & { brands?: string | string[] }) => ({
    ...p, brands: Array.isArray(p.brands) ? p.brands.map((b) => b.replace(/^\w\w:/, '')).join(',') : p.brands,
  })
  try {
    // Buscador nuevo (rápido); primero productos de España
    const url = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(`${q} countries:"en:spain"`)}&page_size=25&langs=es&fields=${CAMPOS}`
    const j = await (await fetch(url)).json()
    const hits = ((j.hits ?? []) as ProductoOFF[]).map(limpiar).map(desdeOFF).filter(Boolean) as Alimento[]
    if (hits.length) return hits
  } catch { /* probamos el viejo */ }
  try {
    const url = `${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&json=1&page_size=25&lc=es&cc=es&fields=${CAMPOS}`
    const r = await fetch(url)
    if (!r.ok) return 'error'
    const j = await r.json()
    return ((j.products ?? []) as ProductoOFF[]).map(desdeOFF).filter(Boolean) as Alimento[]
  } catch {
    return 'error'
  }
}
