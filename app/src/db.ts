import Dexie, { type Table } from 'dexie'

export type Medida = 'kilos_repes' | 'repes' | 'tiempo' | 'cardio'
export type TipoSerie = 'normal' | 'calentamiento' | 'fallo' | 'drop'

/** Ejercicio dentro de un día de la rutina */
export interface EjPlan {
  uid: string
  id: string
  series: number
  repes?: number
  segundos?: number
  minutos?: number
  descanso: number // segundos
  nota?: string
  superserie?: string // los que comparten valor van juntos
}

export interface Dia {
  uid: string
  nombre: string
  diaSemana?: number // 0 = lunes … 6 = domingo
  ejercicios: EjPlan[]
}

export interface Carpeta {
  id?: number
  nombre: string
  foto?: string // dataURL
  dibujo?: string // id de ejercicio para la portada
  color?: string
  dias: Dia[]
  enUso: boolean
  creada: number
}

export interface Serie {
  tipo: TipoSerie
  kg?: number
  repes?: number
  segundos?: number
  minutos?: number
  km?: number
  hecha: boolean
}

export interface EjSesion {
  uid: string
  id: string
  descanso: number
  nota?: string
  superserie?: string
  objetivo: { repes?: number; segundos?: number; minutos?: number }
  series: Serie[]
}

export interface Sesion {
  id?: number
  carpetaId?: number
  diaUid?: string
  nombre: string
  inicio: number
  fin?: number
  pesoCorporal: number
  ejercicios: EjSesion[]
  titulo?: string
  texto?: string
  foto?: string
  publico?: boolean
  postId?: string // ya publicado en Social
}

/** Entreno a medias: una sola fila con clave 'activo' */
export interface Activo {
  clave: 'activo'
  sesion: Sesion
  actual: number
  descansoFin?: number
  descansoTotal?: number
  cuenta?: { fin: number; ej: number; serie: number } // cuenta atrás de una serie por tiempo
}

export interface Ajustes {
  clave: 'ajustes'
  nombre?: string
  nacimiento?: number // año
  sexo?: 'hombre' | 'mujer'
  pesoCorporal: number
  altura?: number
  sumarQuemadas: boolean
  objetivoKcal: number
  objetivoPasos: number
  objetivoProt: number
  objetivoCarb: number
  objetivoGrasa: number
  sonido: boolean
  vibracion: boolean
  listo: boolean
}

export interface PesoDia { fecha: string; kg: number }
export interface PasosDia { fecha: string; pasos: number }

export type Momento = 'desayuno' | 'comida' | 'merienda' | 'cena'

/** Alimento guardado en el móvil: escaneado, receta propia o favorito */
export interface AlimentoGuardado {
  id: string
  nombre: string
  marca?: string
  kcal: number; prot: number; carb: number; grasa: number // por 100 g
  raciones: { nombre: string; g: number }[]
  tipo: 'ingrediente' | 'plato' | 'producto' | 'receta'
  fuente: 'base' | 'off' | 'propia'
  codigo?: string
  ingredientes?: { id: string; nombre: string; g: number }[]
  porciones?: number
  fav?: boolean
  usado?: number
  /** Última vez que lo abriste o lo apuntaste, para «Recientes» */
  visto?: number
}

/** Medidas de un día (cm, peso en kg). Solo se guardan las que apuntas. */
export interface MedidasDia {
  fecha: string
  al?: number; pe?: number; pc?: number; ci?: number; ca?: number; br?: number; mu?: number; ge?: number; ho?: number
}
export interface FotoProgreso { id?: number; fecha: string; lado: 'frente' | 'lado' | 'espalda'; dato: string }

/** Lo que has comido */
export interface Registro {
  id?: number
  fecha: string
  momento: Momento
  alimentoId: string
  nombre: string
  g: number
  kcal: number; prot: number; carb: number; grasa: number // ya calculado para esos gramos
  hora: number
}

class BaseDatos extends Dexie {
  carpetas!: Table<Carpeta, number>
  sesiones!: Table<Sesion, number>
  estado!: Table<Activo | Ajustes, string>
  pesos!: Table<PesoDia, string>
  pasos!: Table<PasosDia, string>
  alimentos!: Table<AlimentoGuardado, string>
  registros!: Table<Registro, number>
  medidas!: Table<MedidasDia, string>
  fotos!: Table<FotoProgreso, number>
  constructor() {
    super('modo-adam')
    this.version(1).stores({
      carpetas: '++id, enUso',
      sesiones: '++id, inicio, fin',
      estado: 'clave',
      pesos: 'fecha',
    })
    this.version(2).stores({ pasos: 'fecha' })
    this.version(3).stores({ alimentos: 'id, codigo, tipo, fav', registros: '++id, fecha' })
    this.version(4).stores({ medidas: 'fecha', fotos: '++id, fecha, lado' })
  }
}

export const db = new BaseDatos()

export const AJUSTES_BASE: Ajustes = {
  clave: 'ajustes',
  pesoCorporal: 75,
  sumarQuemadas: false,
  objetivoKcal: 2200,
  objetivoPasos: 8000,
  objetivoProt: 150,
  objetivoCarb: 250,
  objetivoGrasa: 70,
  sonido: true,
  vibracion: true,
  listo: false,
}

export async function leerAjustes(): Promise<Ajustes> {
  return { ...AJUSTES_BASE, ...((await db.estado.get('ajustes')) as Ajustes | undefined) }
}

export async function guardarAjustes(cambios: Partial<Ajustes>) {
  const a = await leerAjustes()
  await db.estado.put({ ...a, ...cambios })
}

export const uid = () => Math.random().toString(36).slice(2, 10)

// Pide al navegador que no borre los datos (importante en iPhone)
export function pedirPersistencia() {
  navigator.storage?.persist?.().catch(() => {})
}

/** Copia de seguridad: todo lo guardado en un archivo */
export async function exportarCopia(conFotos = false) {
  const datos = {
    app: 'modo-adam', version: 1, fecha: new Date().toISOString(),
    carpetas: await db.carpetas.toArray(), sesiones: await db.sesiones.toArray(),
    estado: await db.estado.toArray(), pesos: await db.pesos.toArray(), pasos: await db.pasos.toArray(),
    alimentos: await db.alimentos.toArray(), registros: await db.registros.toArray(),
    medidas: await db.medidas.toArray(), fotos: conFotos ? await db.fotos.toArray() : undefined,
    // Cuenta de Social (sin correo): va en la copia para no perderla al cambiar de móvil
    social: Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('sb-') && k.endsWith('-auth-token')).map((k) => [k, localStorage.getItem(k)])),
  }
  return new Blob([JSON.stringify(datos)], { type: 'application/json' })
}

export async function importarCopia(texto: string) {
  const d = JSON.parse(texto)
  if (d.app !== 'modo-adam') throw new Error('Este archivo no es una copia de la app')
  await db.transaction('rw', [db.carpetas, db.sesiones, db.estado, db.pesos, db.pasos, db.alimentos, db.registros, db.medidas, db.fotos], async () => {
    await Promise.all([db.carpetas.clear(), db.sesiones.clear(), db.estado.clear(), db.pesos.clear(), db.pasos.clear(), db.alimentos.clear(), db.registros.clear(), db.medidas.clear()])
    await db.carpetas.bulkAdd(d.carpetas ?? [])
    await db.sesiones.bulkAdd(d.sesiones ?? [])
    await db.estado.bulkAdd(d.estado ?? [])
    await db.pesos.bulkAdd(d.pesos ?? [])
    await db.pasos.bulkAdd(d.pasos ?? [])
    await db.alimentos.bulkAdd(d.alimentos ?? [])
    await db.registros.bulkAdd(d.registros ?? [])
    await db.medidas.bulkAdd(d.medidas ?? [])
    // Las fotos solo se cambian si la copia las trae
    if (d.fotos) { await db.fotos.clear(); await db.fotos.bulkAdd(d.fotos) }
  })
  for (const [k, v] of Object.entries((d.social ?? {}) as Record<string, string | null>)) if (v) localStorage.setItem(k, v)
}
