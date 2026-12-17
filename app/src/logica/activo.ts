import { db, leerAjustes, uid, type Activo, type Dia, type EjPlan, type EjSesion, type Serie, type Sesion } from '../db'
import { ej } from './catalogo'
import { cuenta, sugerencia, ultimaVez } from './progreso'

const leer = async () => (await db.estado.get('activo')) as Activo | undefined
const guardar = (a: Activo) => db.estado.put(a)

async function cambiar(f: (a: Activo) => void) {
  const a = await leer()
  if (!a) return
  f(a)
  await guardar(a)
}

/** Prepara las series de un ejercicio con lo de la última vez */
export function ejDesdePlan(p: EjPlan, historial: Sesion[]): EjSesion {
  const e = ej(p.id)
  const u = ultimaVez(p.id, historial)
  const sube = sugerencia(p.id, historial)
  const n = e.medida === 'cardio' ? 1 : Math.max(1, p.series)
  const series: Serie[] = Array.from({ length: n }, (_, i) => {
    const prev = u?.series.filter((s) => s.tipo !== 'calentamiento')[i]
    return {
      tipo: 'normal',
      kg: sube ?? prev?.kg ?? (e.medida === 'kilos_repes' ? undefined : 0),
      repes: p.repes,
      segundos: p.segundos,
      minutos: p.minutos,
      hecha: false,
    }
  })
  return {
    uid: uid(), id: p.id, descanso: p.descanso, nota: p.nota, superserie: p.superserie,
    objetivo: { repes: p.repes, segundos: p.segundos, minutos: p.minutos }, series,
  }
}

export async function empezar(dia: Dia | null, carpetaId?: number) {
  const [ajustes, historial] = await Promise.all([leerAjustes(), db.sesiones.orderBy('inicio').toArray()])
  const sesion: Sesion = {
    carpetaId, diaUid: dia?.uid, nombre: dia?.nombre ?? 'Entreno libre',
    inicio: Date.now(), pesoCorporal: ajustes.pesoCorporal,
    ejercicios: (dia?.ejercicios ?? []).map((p) => ejDesdePlan(p, historial)),
  }
  await guardar({ clave: 'activo', sesion, actual: 0 })
}

export const descartar = () => db.estado.delete('activo')

export const irA = (i: number) => cambiar((a) => { a.actual = i })

export const editarSerie = (e: number, s: number, c: Partial<Serie>) =>
  cambiar((a) => { Object.assign(a.sesion.ejercicios[e].series[s], c) })

/** Marca o desmarca una serie. Si es por tiempo y no está hecha, arranca la cuenta atrás. */
export async function marcar(e: number, s: number) {
  await cambiar((a) => {
    const x = a.sesion.ejercicios[e]
    const serie = x.series[s]
    if (serie.hecha) { serie.hecha = false; return }
    if (ej(x.id).medida === 'tiempo' && !a.cuenta) {
      a.cuenta = { fin: Date.now() + (serie.segundos ?? 60) * 1000, ej: e, serie: s }
      return
    }
    serie.hecha = true
    arrancarDescanso(a, e, s)
  })
}

function arrancarDescanso(a: Activo, e: number, s: number) {
  const x = a.sesion.ejercicios[e]
  // En una superserie el descanso salta tras el último ejercicio del grupo
  const sig = a.sesion.ejercicios[e + 1]
  if (x.superserie && sig?.superserie === x.superserie) return
  const d = x.descanso
  if (d > 0) { a.descansoFin = Date.now() + d * 1000; a.descansoTotal = d }
  // Si ya están todas las series hechas, pasa al siguiente ejercicio
  if (x.series.every((q) => q.hecha) && e === a.actual && e < a.sesion.ejercicios.length - 1) a.actual = e + 1
  void s
}

/** Termina la cuenta atrás de una serie por tiempo (sola o al pulsar "Parar") */
export const terminarCuenta = (segundosReales?: number) =>
  cambiar((a) => {
    if (!a.cuenta) return
    const serie = a.sesion.ejercicios[a.cuenta.ej].series[a.cuenta.serie]
    if (segundosReales !== undefined) serie.segundos = Math.max(1, Math.round(segundosReales))
    serie.hecha = true
    const { ej: e, serie: s } = a.cuenta
    a.cuenta = undefined
    arrancarDescanso(a, e, s)
  })

export const cancelarCuenta = () => cambiar((a) => { a.cuenta = undefined })

export const sumarDescanso = (seg: number) =>
  cambiar((a) => {
    if (!a.descansoFin) return
    a.descansoFin += seg * 1000
    a.descansoTotal = (a.descansoTotal ?? 0) + seg
    if (a.descansoFin <= Date.now()) a.descansoFin = undefined
  })
export const saltarDescanso = () => cambiar((a) => { a.descansoFin = undefined })

export const ponerSerie = (e: number) =>
  cambiar((a) => {
    const ss = a.sesion.ejercicios[e].series
    const u = ss[ss.length - 1]
    ss.push({ ...(u ?? { tipo: 'normal' }), tipo: u?.tipo === 'calentamiento' ? 'normal' : u?.tipo ?? 'normal', hecha: false })
  })
export const quitarSerie = (e: number) =>
  cambiar((a) => {
    const ss = a.sesion.ejercicios[e].series
    if (ss.length > 1) ss.pop()
  })

export const CICLO_DESCANSO = [60, 90, 120, 150, 180, 240, 300, 0]
export const ciclarDescanso = (e: number) =>
  cambiar((a) => {
    const x = a.sesion.ejercicios[e]
    const i = CICLO_DESCANSO.indexOf(x.descanso)
    x.descanso = CICLO_DESCANSO[(i + 1) % CICLO_DESCANSO.length]
  })

export const tipoSerie = (e: number, s: number, tipo: Serie['tipo']) => editarSerie(e, s, { tipo })

export const notaEjercicio = (e: number, nota: string) =>
  cambiar((a) => { a.sesion.ejercicios[e].nota = nota })

export const mover = (de: number, a2: number) =>
  cambiar((a) => {
    const l = a.sesion.ejercicios
    if (a2 < 0 || a2 >= l.length) return
    const actualUid = l[a.actual]?.uid
    const [x] = l.splice(de, 1)
    l.splice(a2, 0, x)
    a.actual = Math.max(0, l.findIndex((q) => q.uid === actualUid))
  })

export const quitarEjercicio = (e: number) =>
  cambiar((a) => {
    a.sesion.ejercicios.splice(e, 1)
    a.actual = Math.min(a.actual, Math.max(0, a.sesion.ejercicios.length - 1))
  })

export async function anadirEjercicio(id: string) {
  const historial = await db.sesiones.orderBy('inicio').toArray()
  const m = ej(id).medida
  const p: EjPlan = {
    uid: uid(), id, series: 3, descanso: 90,
    repes: m === 'kilos_repes' || m === 'repes' ? 10 : undefined,
    segundos: m === 'tiempo' ? 60 : undefined,
    minutos: m === 'cardio' ? 15 : undefined,
  }
  await cambiar((a) => {
    a.sesion.ejercicios.push(ejDesdePlan(p, historial))
    a.actual = a.sesion.ejercicios.length - 1
  })
}

/** Une o separa un ejercicio con el siguiente en superserie */
export const superserie = (e: number) =>
  cambiar((a) => {
    const l = a.sesion.ejercicios
    const x = l[e], y = l[e + 1]
    if (!y) return
    if (x.superserie && x.superserie === y.superserie) { y.superserie = undefined; return }
    const g = x.superserie ?? uid()
    x.superserie = g
    y.superserie = g
  })

/** Sustituye un ejercicio. "siempre" también lo cambia en la rutina. */
export async function sustituir(e: number, id: string, siempre: boolean) {
  const historial = await db.sesiones.orderBy('inicio').toArray()
  const a = await leer()
  if (!a) return
  const viejo = a.sesion.ejercicios[e]
  const nuevo = ejDesdePlan({
    uid: viejo.uid, id, series: viejo.series.length, descanso: viejo.descanso,
    repes: viejo.objetivo.repes, segundos: viejo.objetivo.segundos, minutos: viejo.objetivo.minutos,
    superserie: viejo.superserie,
  }, historial)
  const m = ej(id).medida
  if (m === 'tiempo' && !nuevo.objetivo.segundos) nuevo.series.forEach((s) => { s.segundos = 60 })
  if (m === 'cardio' && !nuevo.objetivo.minutos) nuevo.series = [{ tipo: 'normal', minutos: 15, hecha: false }]
  a.sesion.ejercicios[e] = nuevo
  await guardar(a)
  if (siempre && a.sesion.carpetaId && a.sesion.diaUid) {
    const c = await db.carpetas.get(a.sesion.carpetaId)
    const d = c?.dias.find((x) => x.uid === a.sesion.diaUid)
    const p = d?.ejercicios.find((x) => x.id === viejo.id)
    if (c && p) { p.id = id; await db.carpetas.put(c) }
  }
}

/** Guarda la sesión en el historial. Devuelve su id. */
export async function finalizar(extra: Pick<Sesion, 'titulo' | 'texto' | 'foto' | 'publico'>) {
  const a = await leer()
  if (!a) return
  const s: Sesion = { ...a.sesion, ...extra, fin: Date.now() }
  // Las series sin marcar no se guardan
  s.ejercicios = s.ejercicios
    .map((e) => ({ ...e, series: e.series.filter((x) => x.hecha) }))
    .filter((e) => e.series.length)
  const id = await db.sesiones.add(s)
  await db.estado.delete('activo')
  return id
}

export const hayAlgoHecho = (a: Activo) => a.sesion.ejercicios.some((e) => e.series.some(cuenta))
