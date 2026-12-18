import { createClient, type Session } from '@supabase/supabase-js'
import { db, type Ajustes, type Serie, type Sesion } from '../db'
import { ej } from '../logica/catalogo'
import {
  cuenta, fechaDe, kilosSesion, racha, rangoEjercicio, rangoGeneral, rangosMusculos, seriesHechas, unaRM, type Rango,
} from '../logica/progreso'
import { RANGOS } from '../logica/rangos'

// Datos públicos del proyecto (no son secretos: las reglas de la base de datos son las que protegen)
const URL = 'https://tbqodurgjfjfnrcubkbd.supabase.co'
const CLAVE = 'sb_publishable_Wjiq5S2cfbJXmHq9mW5OcA_OJRCNNO5'
export const CLAVE_SESION = 'sb-tbqodurgjfjfnrcubkbd-auth-token'

export const sb = createClient(URL, CLAVE, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })

// ---------- Tipos ----------
export interface Perfil {
  id: string; nombre: string; codigo: string; rango: number | null; nivel: number | null
  racha: number; mes: number; destacados: { id: string; nombre: string; rango: number; nivel: number }[]
  musculos: Record<string, number>
}
export interface EjPost { id: string; nombre: string; series: string; rango?: number; nivel?: number }
export interface EntrenoPost { nombre: string; minutos: number; series: number; kilos: number; ejercicios: EjPost[] }
export interface Post {
  id: string; autor: string; creado: string; titulo: string | null; texto: string | null; hito: string | null
  foto: string | null; entreno: EntrenoPost
  perfil?: Pick<Perfil, 'id' | 'nombre' | 'rango' | 'nivel'>
  respetos: number; mio: boolean; comentarios: number; fotoUrl?: string
}
export interface Comentario { id: string; post: string; autor: string; texto: string; creado: string; perfil?: { nombre: string; rango: number | null } }
export interface Reto {
  id: string; creador: string; ejercicio: string; nombre_ej: string; modo: 'peso' | 'repes' | 'mejora'
  peso: number | null; apuesta: string | null; empieza: string; acaba: string
  gente: Gente[]
}
export interface Gente { quien: string; estado: 'invitado' | 'dentro' | 'fuera'; marca: number | null; detalle: string | null; base: number | null; perfil?: Pick<Perfil, 'nombre' | 'rango' | 'nivel'> }
export interface Aviso { id: number; para: string; de: string | null; tipo: string; texto: string; ref: string | null; leido: boolean; creado: string; perfil?: { nombre: string; rango: number | null } }

const PERFIL_CORTO = 'id, nombre, rango, nivel'

// ---------- Cuenta ----------
export async function sesion(): Promise<Session | null> {
  const { data } = await sb.auth.getSession()
  return data.session
}
export const yo = async () => (await sesion())?.user.id ?? null

export async function miPerfil(): Promise<Perfil | null> {
  const id = await yo()
  if (!id) return null
  const { data, error } = await sb.from('perfiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Perfil | null
}

/** Crea la cuenta (sin correo) y el perfil con el nombre */
export async function entrar(nombre: string) {
  let id = await yo()
  if (!id) {
    const { data, error } = await sb.auth.signInAnonymously()
    if (error) throw error
    id = data.user!.id
  }
  const { error } = await sb.from('perfiles').insert({ id, nombre: nombre.trim() })
  if (error && error.code !== '23505') throw error
  await sincronizar(true)
}

export async function cambiarNombre(nombre: string) {
  const id = await yo()
  if (!id) return
  const { error } = await sb.from('perfiles').update({ nombre: nombre.trim() }).eq('id', id)
  if (error) throw error
}

export async function borrarCuenta() {
  const id = await yo()
  if (!id) return
  const { data } = await sb.storage.from('fotos').list(id, { limit: 1000 })
  if (data?.length) await sb.storage.from('fotos').remove(data.map((f) => `${id}/${f.name}`))
  const { error } = await sb.rpc('borrar_mi_cuenta')
  if (error) throw error
  await sb.auth.signOut({ scope: 'local' })
  await db.sesiones.toCollection().modify((s) => { delete s.postId })
}

// ---------- Lo que se sube del móvil ----------
const finalizadas = async () => (await db.sesiones.orderBy('inicio').toArray()).filter((s) => s.fin)

/** Resumen de tus rangos para el perfil que ven tus amigos */
export function resumenPerfil(sesiones: Sesion[]) {
  const musculos = rangosMusculos(sesiones)
  const g = rangoGeneral(musculos)
  const ids = [...new Set(sesiones.flatMap((s) => s.ejercicios.map((e) => e.id)))]
  const destacados = ids
    .map((id) => ({ id, r: rangoEjercicio(id, sesiones) }))
    .filter((x): x is { id: string; r: Rango } => !!x.r)
    .sort((a, b) => b.r.puntos - a.r.puntos).slice(0, 3)
    .map(({ id, r }) => ({ id, nombre: ej(id).nombre, rango: r.rango, nivel: r.nivel }))
  const hoy = fechaDe(Date.now())
  const mesActual = hoy.slice(0, 7)
  return {
    rango: g?.rango ?? null, nivel: g?.nivel ?? null,
    racha: racha(sesiones.map((s) => fechaDe(s.inicio)), hoy),
    mes: new Set(sesiones.map((s) => fechaDe(s.inicio)).filter((f) => f.startsWith(mesActual))).size,
    destacados,
    musculos: Object.fromEntries(Object.entries(musculos).map(([m, r]) => [m, Math.round(r.puntos * 100) / 100])),
  }
}

/** "90 kg × 6, 6, 5, 85 kg × 8" */
export function textoSeries(series: Serie[], medida: string) {
  const hechas = series.filter(cuenta)
  if (medida === 'cardio') {
    const min = hechas.reduce((a, s) => a + (s.minutos ?? 0), 0)
    return `${min} min`
  }
  const grupos: { k: string; v: string[] }[] = []
  for (const s of hechas) {
    const k = medida === 'tiempo' ? (s.kg ? `+${s.kg} kg` : '') : s.kg ? `${medida === 'repes' ? '+' : ''}${s.kg} kg` : ''
    const v = medida === 'tiempo' ? `${s.segundos ?? 0} s` : String(s.repes ?? 0)
    const ult = grupos[grupos.length - 1]
    if (ult && ult.k === k) ult.v.push(v)
    else grupos.push({ k, v: [v] })
  }
  return grupos.map((g) => (g.k ? `${g.k} × ${g.v.join(', ')}` : medida === 'repes' ? `${g.v.join(', ')} repes` : g.v.join(', '))).join(', ')
}

function entrenoDe(s: Sesion, previas: Sesion[]): { entreno: EntrenoPost; hito: string | null } {
  let hito: { t: string; p: number } | null = null
  const ejercicios: EjPost[] = s.ejercicios.filter((e) => e.series.some(cuenta)).map((e) => {
    const info = ej(e.id)
    const r = rangoEjercicio(e.id, [...previas, s])
    const antes = rangoEjercicio(e.id, previas)
    if (r && (!antes || r.puntos > antes.puntos) && r.rango > (antes?.rango ?? -1) && (!hito || r.puntos > hito.p))
      hito = { t: `${RANGOS[r.rango]} en ${info.nombre.toLowerCase()}`, p: r.puntos }
    return { id: e.id, nombre: info.nombre, series: textoSeries(e.series, info.medida), rango: r?.rango, nivel: r?.nivel }
  })
  return {
    entreno: {
      nombre: s.nombre, minutos: Math.max(1, Math.round(((s.fin ?? Date.now()) - s.inicio) / 60000)),
      series: seriesHechas(s), kilos: kilosSesion(s), ejercicios,
    },
    hito: (hito as { t: string } | null)?.t ?? null,
  }
}

async function subirFoto(id: string, dataUrl: string) {
  const img = new Image()
  img.src = dataUrl
  await img.decode()
  const lado = 900, k = Math.min(1, lado / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  const blob = await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), 'image/jpeg', 0.72))
  const ruta = `${await yo()}/${id}.jpg`
  const { error } = await sb.storage.from('fotos').upload(ruta, blob, { contentType: 'image/jpeg', upsert: true })
  if (error) throw error
  return ruta
}

async function publicar(s: Sesion, previas: Sesion[]) {
  const { entreno, hito } = entrenoDe(s, previas)
  const id = crypto.randomUUID()
  const foto = s.foto ? await subirFoto(id, s.foto) : null
  const { error } = await sb.from('posts').insert({
    id, titulo: s.titulo?.slice(0, 80) || null, texto: s.texto?.slice(0, 500) || null, hito, foto, entreno,
    creado: new Date(s.fin ?? s.inicio).toISOString(),
  })
  if (error) throw error
  await db.sesiones.update(s.id!, { postId: id })
}

let corriendo: Promise<void> | null = null
/** Sube lo pendiente: perfil, entrenos marcados "Publicar" y marcas de los retos */
export function sincronizar(forzar = false): Promise<void> {
  if (corriendo) return corriendo
  corriendo = (async () => {
    if (!navigator.onLine) return
    const id = await yo()
    if (!id) return
    const sesiones = await finalizadas()
    const ultima = Number(localStorage.getItem('social-sync') ?? 0)
    const ultimaSesion = Math.max(0, ...sesiones.map((s) => s.fin ?? 0))
    if (forzar || ultimaSesion > ultima || Date.now() - ultima > 6 * 3600e3) {
      await sb.from('perfiles').update({ ...resumenPerfil(sesiones), actualizado: new Date().toISOString() }).eq('id', id)
      localStorage.setItem('social-sync', String(Date.now()))
    }
    for (let i = 0; i < sesiones.length; i++) {
      const s = sesiones[i]
      if (s.publico && !s.postId && (s.fin ?? 0) > Date.now() - 30 * 864e5) {
        try { await publicar(s, sesiones.slice(0, i)) } catch (e) { console.warn('No se pudo publicar', e) }
      }
    }
    await subirMarcas(sesiones)
  })().catch((e) => console.warn(e)).finally(() => { corriendo = null })
  return corriendo
}

// ---------- Publicaciones ----------
async function completar(posts: Omit<Post, 'respetos' | 'mio' | 'comentarios'>[]): Promise<Post[]> {
  if (!posts.length) return []
  const ids = posts.map((p) => p.id)
  const me = await yo()
  const [{ data: rs }, { data: cs }] = await Promise.all([
    sb.from('respetos').select('post, quien').in('post', ids),
    sb.from('comentarios').select('post').in('post', ids),
  ])
  const fotos = posts.filter((p) => p.foto).map((p) => p.foto!)
  const urls: Record<string, string> = {}
  if (fotos.length) {
    const { data } = await sb.storage.from('fotos').createSignedUrls(fotos, 3600)
    for (const u of data ?? []) if (u.path && u.signedUrl) urls[u.path] = u.signedUrl
  }
  return posts.map((p) => ({
    ...p,
    respetos: (rs ?? []).filter((r) => r.post === p.id).length,
    mio: (rs ?? []).some((r) => r.post === p.id && r.quien === me),
    comentarios: (cs ?? []).filter((c) => c.post === p.id).length,
    fotoUrl: p.foto ? urls[p.foto] : undefined,
  }))
}

export async function muro(autor?: string): Promise<Post[]> {
  let q = sb.from('posts').select(`*, perfil:perfiles!posts_autor_fkey(${PERFIL_CORTO})`).order('creado', { ascending: false }).limit(40)
  if (autor) q = q.eq('autor', autor)
  const { data, error } = await q
  if (error) throw error
  return completar(data as Post[])
}

export async function unPost(id: string) {
  const { data, error } = await sb.from('posts').select(`*, perfil:perfiles!posts_autor_fkey(${PERFIL_CORTO})`).eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) return null
  const [p] = await completar([data as Post])
  const { data: cs } = await sb.from('comentarios').select('*, perfil:perfiles!comentarios_autor_fkey(nombre, rango)').eq('post', id).order('creado')
  return { post: p, comentarios: (cs ?? []) as Comentario[] }
}

export async function respeto(post: string, dar: boolean) {
  const me = await yo()
  const { error } = dar
    ? await sb.from('respetos').insert({ post })
    : await sb.from('respetos').delete().eq('post', post).eq('quien', me!)
  if (error && error.code !== '23505') throw error
}

export async function comentar(post: string, texto: string) {
  const { error } = await sb.from('comentarios').insert({ post, texto: texto.trim().slice(0, 300) })
  if (error) throw error
}

export async function borrarPost(id: string, foto: string | null) {
  if (foto) await sb.storage.from('fotos').remove([foto])
  const { error } = await sb.from('posts').delete().eq('id', id)
  if (error) throw error
  await db.sesiones.where('inicio').above(0).modify((s) => { if (s.postId === id) { delete s.postId; s.publico = false } })
}

// ---------- Recetas ----------
export interface RecetaPub { id: string; autor: string; nombre: string; kcal: number | null; prot: number | null; datos: Record<string, unknown>; creado: string }
export async function recetasDe(autor: string): Promise<RecetaPub[]> {
  const { data, error } = await sb.from('recetas_pub').select('*').eq('autor', autor).order('creado', { ascending: false })
  if (error) throw error
  return data as RecetaPub[]
}
export async function compartirReceta(datos: { nombre: string; kcal: number; prot: number } & Record<string, unknown>) {
  const { error } = await sb.from('recetas_pub').insert({ nombre: datos.nombre.slice(0, 60), kcal: datos.kcal, prot: datos.prot, datos })
  if (error) throw error
}
export async function dejarDeCompartir(id: string) {
  const { error } = await sb.from('recetas_pub').delete().eq('id', id)
  if (error) throw error
}

// ---------- Amigos ----------
export interface Amistad { otro: Pick<Perfil, 'id' | 'nombre' | 'rango' | 'nivel'>; aceptada: boolean; meLaPiden: boolean }
export async function amistades(): Promise<Amistad[]> {
  const me = await yo()
  const { data, error } = await sb.from('amistades')
    .select(`de, para, aceptada, a:perfiles!amistades_de_fkey(${PERFIL_CORTO}), b:perfiles!amistades_para_fkey(${PERFIL_CORTO})`)
  if (error) throw error
  type Fila = { de: string; para: string; aceptada: boolean; a: Amistad['otro']; b: Amistad['otro'] }
  return (data as unknown as Fila[]).map((f) => ({ otro: f.de === me ? f.b : f.a, aceptada: f.aceptada, meLaPiden: f.para === me && !f.aceptada }))
}
export async function pedirAmistad(codigo: string) {
  const { data, error } = await sb.rpc('pedir_amistad', { cod: codigo })
  if (error) throw new Error(error.message)
  return data as string
}
export async function aceptar(quien: string) {
  const { error } = await sb.rpc('aceptar_amistad', { quien })
  if (error) throw error
}
export async function quitarAmigo(quien: string) {
  const me = await yo()
  const { error } = await sb.from('amistades').delete().or(`and(de.eq.${me},para.eq.${quien}),and(de.eq.${quien},para.eq.${me})`)
  if (error) throw error
}
export async function bloquear(quien: string) {
  const { error } = await sb.rpc('bloquear', { quien })
  if (error) throw error
}
export async function perfilDe(id: string): Promise<Perfil | null> {
  const { data, error } = await sb.from('perfiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Perfil | null
}

/** Silenciar: solo en este móvil, sus posts no salen en tu muro */
export const silenciados = (): string[] => JSON.parse(localStorage.getItem('silenciados') ?? '[]')
export function silenciar(id: string, si: boolean) {
  const l = new Set(silenciados())
  if (si) l.add(id); else l.delete(id)
  localStorage.setItem('silenciados', JSON.stringify([...l]))
}

// ---------- Retos ----------
export async function retos(): Promise<Reto[]> {
  const { data, error } = await sb.from('retos')
    .select('*, gente:reto_gente(quien, estado, marca, detalle, base, perfil:perfiles!reto_gente_quien_fkey(nombre, rango, nivel))')
    .order('acaba', { ascending: true })
  if (error) throw error
  return data as Reto[]
}
export async function unReto(id: string): Promise<Reto | null> {
  const { data, error } = await sb.from('retos')
    .select('*, gente:reto_gente(quien, estado, marca, detalle, base, perfil:perfiles!reto_gente_quien_fkey(nombre, rango, nivel))').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Reto | null
}

/** Mejor serie para un reto con tus sesiones. El número: kilos (máximo calculado), repes o % de mejora */
export function marcaDe(r: Pick<Reto, 'ejercicio' | 'modo' | 'peso' | 'empieza'>, sesiones: Sesion[], base?: number | null) {
  const desde = Date.parse(r.empieza)
  const series = (antes: boolean) => sesiones
    .filter((s) => s.fin && (antes ? s.fin < desde : s.fin >= desde))
    .flatMap((s) => s.ejercicios.filter((e) => e.id === r.ejercicio).flatMap((e) => e.series.filter(cuenta)))
  const medida = ej(r.ejercicio).medida
  const rm = (x: Serie) => unaRM(x.kg ?? 0, x.repes ?? 0)
  const mejorRM = (l: Serie[]) => {
    let m: { v: number; x: Serie } | null = null
    for (const x of l) {
      if (!x.repes || x.repes > 12) continue
      const v = medida === 'repes' ? (x.repes ?? 0) + (x.kg ?? 0) / 2.5 : rm(x)
      if (!m || v > m.v) m = { v, x }
    }
    return m
  }
  const det = (x: Serie) => (medida === 'repes' ? (x.kg ? `+${x.kg} kg × ${x.repes}` : `${x.repes} repes`) : `${x.kg ?? 0} kg × ${x.repes}`)
  if (r.modo === 'repes') {
    const peso = r.peso ?? 0
    const l = series(false).filter((x) => (x.kg ?? 0) >= peso && x.repes)
    if (!l.length) return null
    const x = l.reduce((a, b) => ((b.repes ?? 0) > (a.repes ?? 0) ? b : a))
    return { marca: x.repes!, detalle: det(x), base: null }
  }
  const m = mejorRM(series(false))
  if (r.modo === 'peso') return m ? { marca: Math.round(m.v), detalle: det(m.x), base: null } : null
  const b = base ?? mejorRM(series(true))?.v ?? null
  if (!m) return b ? { marca: null, detalle: null, base: Math.round(b * 10) / 10 } : null
  const ref = b ?? m.v
  return { marca: Math.round((m.v / ref - 1) * 1000) / 10, detalle: det(m.x), base: Math.round(ref * 10) / 10 }
}

async function subirMarcas(sesiones: Sesion[]) {
  const me = await yo()
  const ahora = Date.now()
  const lista = (await retos()).filter((r) => Date.parse(r.acaba) > ahora)
  for (const r of lista) {
    const g = r.gente.find((x) => x.quien === me)
    if (!g || g.estado !== 'dentro') continue
    const m = marcaDe(r, sesiones, g.base)
    if (!m || (m.marca === g.marca && m.base === g.base)) continue
    if (m.marca !== null && g.marca !== null && m.marca < g.marca) continue
    await sb.from('reto_gente').update({ ...m, actualizado: new Date().toISOString() }).eq('reto', r.id).eq('quien', me!)
  }
}

export async function crearReto(o: { ejercicio: string; modo: Reto['modo']; peso: number | null; apuesta: string; dias: number; invitados: string[] }) {
  const sesiones = await finalizadas()
  const m = marcaDe({ ...o, empieza: new Date().toISOString() }, sesiones)
  const { data, error } = await sb.rpc('crear_reto', {
    ejercicio: o.ejercicio, nombre_ej: ej(o.ejercicio).nombre, modo: o.modo, peso: o.peso, apuesta: o.apuesta.slice(0, 80) || null,
    dias: o.dias, invitados: o.invitados, marca: null, detalle: null, base: m?.base ?? null,
  })
  if (error) throw new Error(error.message)
  return data as string
}

export async function responderReto(r: Reto, acepto: boolean) {
  const me = await yo()
  const base = acepto ? marcaDe(r, await finalizadas())?.base ?? null : null
  const { error } = await sb.from('reto_gente').update({ estado: acepto ? 'dentro' : 'fuera', base, actualizado: new Date().toISOString() })
    .eq('reto', r.id).eq('quien', me!)
  if (error) throw error
}

export async function picar(reto: string, a: string) {
  const { error } = await sb.rpc('picar', { r: reto, a })
  if (error) throw error
}

// ---------- Avisos ----------
export async function avisos(): Promise<Aviso[]> {
  const { data, error } = await sb.from('avisos').select('*, perfil:perfiles!avisos_de_fkey(nombre, rango)').order('creado', { ascending: false }).limit(60)
  if (error) throw error
  return data as Aviso[]
}
export async function sinLeer() {
  const me = await yo()
  if (!me) return 0
  const { count } = await sb.from('avisos').select('id', { count: 'exact', head: true }).eq('leido', false)
  return count ?? 0
}
export async function marcarLeidos() {
  await sb.from('avisos').update({ leido: true }).eq('leido', false)
}

// ---------- Para la copia de seguridad ----------
export const sesionGuardada = () => localStorage.getItem(CLAVE_SESION)
export function restaurarSesion(v: string | null | undefined) {
  if (v) localStorage.setItem(CLAVE_SESION, v)
}

// ---------- Utilidades ----------
export function hace(iso: string) {
  const t = Date.parse(iso), m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'Ahora'
  if (m < 60) return `Hace ${m} minuto${m === 1 ? '' : 's'}`
  const h = Math.round(m / 60)
  if (h < 24) return `Hace ${h} hora${h === 1 ? '' : 's'}`
  const d = new Date(t), hoy = new Date()
  const ayer = new Date(); ayer.setDate(hoy.getDate() - 1)
  if (d.toDateString() === ayer.toDateString()) return 'Ayer'
  if (Date.now() - t < 6 * 864e5) return ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][d.getDay()]
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
}
export function horaPost(iso: string) {
  const d = new Date(iso), hoy = new Date()
  const hm = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === hoy.toDateString()) return `Hoy, ${hm}`
  return `${hace(iso)}, ${hm}`
}
export const nombreAjustes = (a?: Ajustes | null) => a?.nombre?.trim() || ''
