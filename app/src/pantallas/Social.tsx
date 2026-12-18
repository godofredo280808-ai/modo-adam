import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { db, guardarAjustes } from '../db'
import { empezar } from '../logica/activo'
import { EJERCICIOS as CATALOGO, ej, MUSCULOS } from '../logica/catalogo'
import { desdePuntos, fechaDe, nombreRango, racha } from '../logica/progreso'
import { RANGOS } from '../logica/rangos'
import { useNav } from '../nav'
import * as S from '../social/social'
import { COLOR_RANGO, T } from '../tema'
import { BarraPestanas, Cabecera, Cara, Dibujo, fmtNum, Hoja, Opcion, Titulo, useAjustes, useSesiones } from '../ui/comun'
import { IcAjustes, IcAmigos, IcBuscar, IcCampana, IcComentario, IcCompartir, IcFlecha, IcFuego, IcGirar, IcMas, IcRespeto } from '../ui/Iconos'
import { MapaCuerpo } from '../ui/Mapa'
import { Muneco } from './Progreso'

// ---------- Utilidades de carga ----------
function useCarga<X>(f: () => Promise<X>, deps: unknown[]) {
  const [datos, setDatos] = useState<X>()
  const [error, setError] = useState<string>()
  const [n, setN] = useState(0)
  const recargar = useCallback(() => setN((x) => x + 1), [])
  useEffect(() => {
    let vivo = true
    setError(undefined)
    f().then((d) => { if (vivo) setDatos(d) }).catch((e: Error) => { if (vivo) setError(navigator.onLine ? e.message || 'Algo ha fallado' : 'Sin conexión') })
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  useEffect(() => {
    const v = () => { if (document.visibilityState === 'visible') recargar() }
    document.addEventListener('visibilitychange', v)
    return () => document.removeEventListener('visibilitychange', v)
  }, [recargar])
  return { datos, error, recargar }
}

const Cargando = ({ error, onReintentar }: { error?: string; onReintentar?: () => void }) => (
  <div style={{ padding: '40px 20px', textAlign: 'center' }} className="flojo">
    {error ? (
      <>
        <div style={{ fontSize: 17, color: T.texto, fontWeight: 700 }}>{error === 'Sin conexión' ? 'Sin conexión' : 'No se ha podido cargar'}</div>
        <div style={{ fontSize: 15, marginTop: 4 }}>{error === 'Sin conexión' ? 'Social necesita internet. Lo demás de la app funciona igual.' : error}</div>
        {onReintentar && <button className="boton" style={{ margin: '14px auto 0', background: T.tarjeta2 }} onClick={onReintentar}>Reintentar</button>}
      </>
    ) : 'Cargando…'}
  </div>
)

const Avatar = ({ rango, t = 48 }: { rango: number | null | undefined; t?: number }) => <Cara rango={rango ?? 0} t={t} radio={Math.round(t / 3.4)} />
const rangoTexto = (p?: { rango: number | null; nivel: number | null }) => (p && p.rango !== null && p.nivel !== null ? nombreRango({ rango: p.rango, nivel: p.nivel }) : 'Sin rango')
const fallo = (e: unknown) => alert(navigator.onLine ? (e as Error).message || 'Algo ha fallado' : 'Sin conexión. Prueba cuando tengas internet.')

/** ¿Hay cuenta de Social en este móvil? */
function useCuenta() {
  return useCarga(async () => ((await S.yo()) ? await S.miPerfil() : null), [])
}

// ---------- Pestaña Social (F1, F2) ----------
export function PantallaSocial() {
  const cuenta = useCuenta()
  const [vista, setVista] = useState<'posts' | 'retos'>('posts')
  const { ir } = useNav()
  const avisos = useCarga(() => S.sinLeer(), [cuenta.datos?.id])

  if (cuenta.datos === undefined) return <Envoltura><Cargando error={cuenta.error} onReintentar={cuenta.recargar} /></Envoltura>
  if (cuenta.datos === null) return <Entrar onListo={cuenta.recargar} />
  const yo = cuenta.datos
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 16, fontSize: 16, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  return (
    <div className="pantalla">
      <Titulo derecha={
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="boton-cuadro" aria-label="Notificaciones" onClick={() => ir({ p: 'avisos' })} style={{ position: 'relative' }}>
            <IcCampana />
            {!!avisos.datos && <span style={{ position: 'absolute', top: -5, right: -5, minWidth: 20, height: 20, borderRadius: 10, background: '#FF2E63', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{avisos.datos > 9 ? '9+' : avisos.datos}</span>}
          </button>
          <button className="boton-cuadro" aria-label="Amigos" onClick={() => ir({ p: 'amigos' })}><IcAmigos /></button>
          <button aria-label="Mi perfil" onClick={() => ir({ p: 'perfil' })}><Avatar rango={yo.rango} t={46} /></button>
        </div>
      }>Social</Titulo>
      <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 20, margin: '12px 12px 0' }}>
        <button style={seg(vista === 'posts')} onClick={() => setVista('posts')}>Publicaciones</button>
        <button style={seg(vista === 'retos')} onClick={() => setVista('retos')}>Retos</button>
      </div>
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        {vista === 'posts' ? <Muro /> : <ListaRetos />}
      </div>
      <BarraPestanas />
    </div>
  )
}

const Envoltura = ({ children }: { children: ReactNode }) => (
  <div className="pantalla"><Titulo>Social</Titulo><div className="scroll">{children}</div><BarraPestanas /></div>
)

function Entrar({ onListo }: { onListo: () => void }) {
  const ajustes = useAjustes()
  const [nombre, setNombre] = useState(ajustes.nombre ?? '')
  const [enviando, setEnviando] = useState(false)
  useEffect(() => { if (ajustes.nombre) setNombre((n) => n || ajustes.nombre!) }, [ajustes.nombre])
  const listo = nombre.trim().length > 0 && !enviando
  return (
    <div className="pantalla">
      <Titulo>Social</Titulo>
      <div className="scroll" style={{ padding: '10px 20px' }}>
        <p style={{ fontSize: 17, lineHeight: 1.45 }}>Publica tus entrenos, reta a tus amigos y pícalos cuando te adelanten.</p>
        <div className="tarjeta" style={{ padding: '12px 16px', marginTop: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Qué se comparte</div>
          <div className="flojo" style={{ fontSize: 15, lineHeight: 1.5 }}>
            Tu nombre, tus rangos y racha, y los entrenos que marques como «Publicar». Solo lo ven tus amigos.<br />
            Tus medidas, tu peso, tu comida y tus fotos de progreso no salen nunca del móvil.
          </div>
        </div>
        <h3 style={{ fontSize: 17, margin: '20px 0 8px' }}>¿Cómo te llamas?</h3>
        <input className="entrada" placeholder="Tu nombre" maxLength={30} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <p className="flojo" style={{ fontSize: 14, margin: '8px 2px' }}>No hace falta correo. Tu cuenta va dentro de la copia de seguridad: si cambias de móvil, impórtala y sigue siendo tuya.</p>
      </div>
      <div style={{ padding: '10px 12px 8px' }}>
        <button className="boton violeta" style={{ width: '100%', opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={async () => {
          setEnviando(true)
          try { await S.entrar(nombre); onListo() } catch (e) { fallo(e) } finally { setEnviando(false) }
        }}>{enviando ? 'Entrando…' : 'Entrar en Social'}</button>
      </div>
      <BarraPestanas />
    </div>
  )
}

// ---------- Publicaciones ----------
function Muro() {
  const { datos, error, recargar } = useCarga(async () => { await S.sincronizar(); return S.muro() }, [])
  const { ir } = useNav()
  if (!datos) return <Cargando error={error} onReintentar={recargar} />
  const silencio = new Set(S.silenciados())
  const lista = datos.filter((p) => !silencio.has(p.autor))
  if (!lista.length) return (
    <div className="tarjeta" style={{ padding: '22px 18px', textAlign: 'center' }}>
      <div style={{ fontSize: 18, fontWeight: 700 }}>Aún no hay nada</div>
      <div className="flojo" style={{ fontSize: 15, margin: '6px 0 14px' }}>Añade amigos con tu código. Cuando acabes un entreno, elige «Publicar» y saldrá aquí.</div>
      <button className="boton violeta" style={{ margin: '0 auto' }} onClick={() => ir({ p: 'amigos' })}>Añadir amigos</button>
    </div>
  )
  return <>{lista.map((p) => <TarjetaPost key={p.id} p={p} onCambio={recargar} />)}</>
}

function Foto({ p }: { p: S.Post }) {
  if (p.fotoUrl) return <img src={p.fotoUrl} alt="" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 20, display: 'block' }} />
  return <div style={{ borderRadius: 20, overflow: 'hidden' }}><Muneco rango={p.perfil?.rango ?? 0} alto={230} /></div>
}

export function BotonRespeto({ p, onCambio, grande }: { p: S.Post; onCambio: () => void; grande?: boolean }) {
  const [mio, setMio] = useState(p.mio)
  const [n, setN] = useState(p.respetos)
  useEffect(() => { setMio(p.mio); setN(p.respetos) }, [p.mio, p.respetos])
  return (
    <button className="boton" style={{ minHeight: grande ? 54 : 44, fontSize: 16, padding: '0 14px', background: mio ? T.violeta : T.tarjeta2, flex: grande ? 1 : undefined }}
      onClick={async () => {
        setMio(!mio); setN(n + (mio ? -1 : 1))
        try { await S.respeto(p.id, !mio); onCambio() } catch (e) { setMio(mio); setN(n); fallo(e) }
      }}>
      <IcRespeto /> Respeto, {n}
    </button>
  )
}

function TarjetaPost({ p, onCambio, sinAutor }: { p: S.Post; onCambio: () => void; sinAutor?: boolean }) {
  const { ir } = useNav()
  const e0 = p.entreno.ejercicios[0]
  return (
    <article className="tarjeta" style={{ padding: 14, marginBottom: 10, borderRadius: 26 }}>
      {!sinAutor ? (
        <button onClick={() => ir({ p: 'perfil', id: p.autor })} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
          <Avatar rango={p.perfil?.rango} />
          <div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{p.perfil?.nombre}</div>
            <div className="flojo" style={{ fontSize: 14 }}>{S.hace(p.creado)}</div>
          </div>
        </button>
      ) : <div className="flojo" style={{ fontSize: 14 }}>{S.hace(p.creado)}</div>}
      {(p.texto || p.titulo) && <div style={{ fontSize: 17, margin: '10px 0' }}>{p.texto || p.titulo}</div>}
      <button onClick={() => ir({ p: 'post', id: p.id })} style={{ display: 'block', width: '100%', textAlign: 'left', marginTop: p.texto || p.titulo ? 0 : 10 }}>
        <Foto p={p} />
        <div style={{ display: 'flex', alignItems: 'center', background: T.tarjeta2, borderRadius: 20, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <div className="tit" style={{ fontSize: 28, fontWeight: 800, lineHeight: '32px' }}>{p.entreno.nombre}</div>
            <div style={{ fontSize: 15 }}>{p.entreno.minutos} min, {p.entreno.series} series</div>
          </div>
          <IcFlecha />
        </div>
      </button>
      {p.entreno.ejercicios.slice(0, 2).map((e) => (
        <div key={e.id + e.series} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <Dibujo id={e.id} t={38} radio={12} />
          <span style={{ flex: 1, fontSize: 15 }}>{e.nombre}</span>
          <b className="tit" style={{ fontSize: 16 }}>{e.series.split(', ').slice(0, 1).join('').replace(/,.*$/, '')}</b>
        </div>
      ))}
      {!e0 && null}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <BotonRespeto p={p} onCambio={onCambio} />
        <button className="boton" style={{ minHeight: 44, fontSize: 16, padding: '0 14px', background: T.tarjeta2 }} onClick={() => ir({ p: 'post', id: p.id })}>
          <IcComentario /> {p.comentarios}
        </button>
      </div>
    </article>
  )
}

// ---------- Una publicación (F8, F10) ----------
export function PantallaPost({ id }: { id: string }) {
  const { datos, error, recargar } = useCarga(() => S.unPost(id), [id])
  const [yo, setYo] = useState<string | null>(null)
  const [texto, setTexto] = useState('')
  const { ir, atras } = useNav()
  useEffect(() => { void S.yo().then(setYo) }, [])
  if (datos === undefined) return <div className="pantalla"><Cabecera titulo="Entreno" /><Cargando error={error} onReintentar={recargar} /></div>
  if (datos === null) return <div className="pantalla"><Cabecera titulo="Entreno" /><Cargando error="Esta publicación ya no está" /></div>
  const { post: p, comentarios } = datos
  const mia = p.autor === yo
  const copiar = async () => {
    if (await db.estado.get('activo')) return alert('Ya tienes un entreno empezado. Acábalo primero.')
    const ids = p.entreno.ejercicios.map((e) => e.id).filter((x) => CATALOGO.some((c) => c.id === x))
    await empezar({ uid: 'copia', nombre: p.entreno.nombre, ejercicios: ids.map((x, i) => ({ uid: `c${i}`, id: x, series: Math.max(1, (p.entreno.ejercicios[i].series.match(/\d+(?=,|$)/g) ?? []).length || 3), repes: 10, descanso: 90 })) })
    ir({ p: 'activo' })
  }
  return (
    <div className="pantalla">
      <Cabecera titulo={p.hito ? 'Publicación' : 'Entreno'} derecha={mia ? <button className="boton-cuadro" aria-label="Borrar" style={{ color: '#FF6B8B', fontSize: 13, fontWeight: 700, width: 'auto', padding: '0 10px' }} onClick={async () => {
        if (!confirm('¿Borrar esta publicación? Tus amigos dejarán de verla. El entreno sigue guardado en tu móvil.')) return
        try { await S.borrarPost(p.id, p.foto); atras() } catch (e) { fallo(e) }
      }}>Borrar</button> : undefined} />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <button onClick={() => ir({ p: 'perfil', id: p.autor })} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', margin: '0 6px 10px' }}>
          <Avatar rango={p.perfil?.rango} />
          <div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{p.perfil?.nombre}</div>
            <div className="flojo" style={{ fontSize: 14 }}>{S.horaPost(p.creado)}</div>
          </div>
        </button>
        {p.fotoUrl && <img src={p.fotoUrl} alt="" style={{ width: '100%', borderRadius: 22, display: 'block', marginBottom: 10 }} />}
        {p.hito && <div className="tit" style={{ fontSize: 24, fontWeight: 800, margin: '4px 8px' }}>{p.hito}</div>}
        {(p.texto || p.titulo) && <div style={{ fontSize: 17, margin: '4px 8px 10px' }}>{p.texto || p.titulo}</div>}
        <section style={{ position: 'relative', overflow: 'hidden', borderRadius: 26, background: T.violeta, padding: '16px 20px', minHeight: 118 }}>
          {p.entreno.ejercicios[0] && <img src={`./dibujos/ejercicios/${p.entreno.ejercicios[0].id}.svg`} alt="" style={{ position: 'absolute', right: -4, bottom: 0, height: '100%' }} />}
          <div style={{ position: 'relative' }}>
            <div className="tit" style={{ fontSize: 40, fontWeight: 800, lineHeight: '44px' }}>{p.entreno.nombre}</div>
            <div style={{ fontSize: 16 }}>{p.entreno.minutos} min, {p.entreno.series} series</div>
            {p.entreno.kilos > 0 && <div style={{ fontSize: 16 }}>{fmtNum(p.entreno.kilos)} kilos movidos</div>}
          </div>
        </section>
        <div className="tarjeta" style={{ padding: '4px 14px', marginTop: 8 }}>
          {p.entreno.ejercicios.map((e, i) => (
            <div key={i} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 74 }}>
              <Dibujo id={e.id} t={56} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{e.nombre}</div>
                <div className="flojo" style={{ fontSize: 14 }}>{e.series}</div>
              </div>
              {e.rango !== undefined && e.rango !== null && <Cara rango={e.rango} t={38} radio={11} />}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <BotonRespeto p={p} onCambio={recargar} grande />
          {!mia && <button className="boton" style={{ flex: 1, background: T.tarjeta2, fontSize: 16 }} onClick={copiar}>Copiar este entreno</button>}
        </div>
        {comentarios.map((c) => (
          <div key={c.id} className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', marginTop: 8 }}>
            <Avatar rango={c.perfil?.rango} t={36} />
            <div style={{ fontSize: 15, flex: 1 }}><b>{c.perfil?.nombre}</b> {c.texto}</div>
          </div>
        ))}
        <form style={{ display: 'flex', gap: 8, marginTop: 8 }} onSubmit={async (e) => {
          e.preventDefault()
          if (!texto.trim()) return
          try { await S.comentar(p.id, texto); setTexto(''); recargar() } catch (er) { fallo(er) }
        }}>
          <input className="entrada" placeholder="Escribe algo" maxLength={300} value={texto} onChange={(e) => setTexto(e.target.value)} style={{ background: T.tarjeta, minHeight: 54, borderRadius: 18 }} />
          {texto.trim() && <button className="boton violeta" type="submit">Enviar</button>}
        </form>
      </div>
    </div>
  )
}

// ---------- Retos (F2) ----------
const MODOS = { peso: 'Más peso', repes: 'Más repes', mejora: 'Más mejora' } as const
const quedan = (iso: string) => {
  const d = Math.ceil((Date.parse(iso) - Date.now()) / 864e5)
  return d <= 0 ? 'terminado' : d === 1 ? 'queda 1 día' : `quedan ${d} días`
}
function clasificacion(r: S.Reto) {
  return r.gente.filter((g) => g.estado === 'dentro').sort((a, b) => (b.marca ?? -1e9) - (a.marca ?? -1e9))
}

function ListaRetos() {
  const { datos, error, recargar } = useCarga(async () => { await S.sincronizar(); return { lista: await S.retos(), yo: await S.yo() } }, [])
  const { ir } = useNav()
  if (!datos) return <Cargando error={error} onReintentar={recargar} />
  const { lista, yo } = datos
  const ahora = Date.now()
  const mio = (r: S.Reto) => r.gente.find((g) => g.quien === yo)
  const invitaciones = lista.filter((r) => mio(r)?.estado === 'invitado' && Date.parse(r.acaba) > ahora)
  const enMarcha = lista.filter((r) => mio(r)?.estado === 'dentro' && Date.parse(r.acaba) > ahora)
  const acabados = lista.filter((r) => mio(r)?.estado === 'dentro' && Date.parse(r.acaba) <= ahora).reverse().slice(0, 10)
  const fila = (r: S.Reto) => {
    const c = clasificacion(r)
    const pos = c.findIndex((g) => g.quien === yo) + 1
    const solo = c.length === 2 ? c.find((g) => g.quien !== yo) : undefined
    const marca = solo ? `${c[0].quien === yo && c[0].marca !== null && c[0].marca !== c[1].marca ? 1 : 0}-${c[0].quien !== yo && c[0].marca !== null && c[0].marca !== c[1].marca ? 1 : 0}` : pos ? `${pos}.º` : '–'
    return (
      <button key={r.id} className="tarjeta" onClick={() => ir({ p: 'reto', id: r.id })} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, width: '100%', textAlign: 'left', marginBottom: 8 }}>
        <Dibujo id={r.ejercicio} t={64} radio={16} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tit" style={{ fontSize: 20, fontWeight: 700 }}>{solo ? `Solo contra ${solo.perfil?.nombre}` : r.nombre_ej}</div>
          <div className="flojo" style={{ fontSize: 14 }}>{MODOS[r.modo]}{solo ? ` en ${r.nombre_ej.toLowerCase()}` : ''}, {quedan(r.acaba)}</div>
        </div>
        <b className="tit" style={{ fontSize: 26 }}>{marca}</b>
      </button>
    )
  }
  return (
    <>
      {enMarcha.length > 0 && <h3 style={{ margin: '6px 8px 8px', fontSize: 18 }}>En marcha</h3>}
      {enMarcha.map(fila)}
      {invitaciones.map((r) => {
        const de = r.gente.find((g) => g.quien === r.creador)?.perfil?.nombre ?? 'Un amigo'
        return (
          <section key={r.id} style={{ background: T.violeta, borderRadius: 26, padding: 18, margin: '8px 0' }}>
            <div style={{ fontSize: 14 }}>Te reta {de}</div>
            <div className="tit" style={{ fontSize: 26, fontWeight: 800, lineHeight: '30px' }}>{r.nombre_ej}, {MODOS[r.modo].toLowerCase()}</div>
            <div style={{ fontSize: 15, margin: '4px 0 14px' }}>{quedan(r.acaba).replace(/^q/, 'Q')}.{r.apuesta ? ` El que pierde ${r.apuesta}.` : ''}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="boton blanco" style={{ flex: 1 }} onClick={async () => { try { await S.responderReto(r, true); recargar() } catch (e) { fallo(e) } }}>Acepto</button>
              <button className="boton" style={{ flex: 1, background: '#5A1FD6' }} onClick={async () => { try { await S.responderReto(r, false); recargar() } catch (e) { fallo(e) } }}>Me rajo</button>
            </div>
          </section>
        )
      })}
      <button className="boton" style={{ width: '100%', background: T.tarjeta, marginTop: 8 }} onClick={() => ir({ p: 'crearReto' })}><IcMas /> Crear un reto</button>
      {acabados.length > 0 && <h3 style={{ margin: '18px 8px 8px', fontSize: 18 }}>Terminados</h3>}
      {acabados.map(fila)}
      {!lista.length && <p className="flojo" style={{ textAlign: 'center', fontSize: 15, marginTop: 14 }}>Reta a un amigo: más peso, más repes o quién mejora más.</p>}
    </>
  )
}

// ---------- Un reto (F3) ----------
export function PantallaReto({ id }: { id: string }) {
  const { datos, error, recargar } = useCarga(async () => { await S.sincronizar(); return { r: await S.unReto(id), yo: await S.yo() } }, [id])
  const sesiones = useSesiones()
  const { ir } = useNav()
  if (!datos) return <div className="pantalla"><Cabecera titulo="Reto" /><Cargando error={error} onReintentar={recargar} /></div>
  const { r, yo } = datos
  if (!r) return <div className="pantalla"><Cabecera titulo="Reto" /><Cargando error="Este reto ya no está" /></div>
  const c = clasificacion(r)
  const mia = r.gente.find((g) => g.quien === yo)
  const pos = c.findIndex((g) => g.quien === yo)
  const delante = pos > 0 ? c[pos - 1] : pos === 0 ? c[1] : c[0]
  const acaba = new Date(r.acaba)
  const terminado = acaba.getTime() < Date.now()
  const dia = acaba.getTime() - Date.now() < 6 * 864e5 && !terminado ? `acaba el ${acaba.toLocaleDateString('es-ES', { weekday: 'long' })}` : terminado ? 'terminado' : `acaba el ${acaba.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}`
  const unidad = r.modo === 'mejora' ? ' %' : ''
  const explica = r.modo === 'peso' ? 'El número es tu máximo calculado con tus kilos y tus repes. Vale cualquier serie de 1 a 12.'
    : r.modo === 'repes' ? `Gana quien haga más repes seguidas en una serie${r.peso ? ` con ${r.peso} kg` : ''}.`
      : 'Gana quien más suba su máximo calculado respecto a lo que hacía antes del reto.'
  // Cuánto hace falta para pasar al de delante (solo en "más peso")
  let pasar = ''
  if (r.modo === 'peso' && pos > 0 && delante?.marca) {
    const ult = [...sesiones].reverse().flatMap((s) => s.ejercicios.filter((e) => e.id === r.ejercicio).flatMap((e) => e.series)).find((x) => x.kg)
    const base = ult?.kg ?? Math.round(delante.marca * 0.75 / 2.5) * 2.5
    const ops = [base, base + 5].map((kg) => ({ kg, repes: Math.ceil(((delante.marca! + 0.5) / kg - 1) * 30) })).filter((o) => o.repes >= 1 && o.repes <= 12)
    pasar = ops.map((o) => `${o.kg} kg × ${o.repes}`).join(', o ')
  }
  const apuntar = async () => {
    const a = await db.estado.get('activo')
    if (!a) await empezar({ uid: 'reto', nombre: 'Entreno libre', ejercicios: [{ uid: 'r0', id: r.ejercicio, series: 3, repes: 8, descanso: 120 }] })
    ir({ p: 'activo' })
  }
  return (
    <div className="pantalla">
      <Cabecera titulo="Reto" />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <section style={{ position: 'relative', overflow: 'hidden', borderRadius: 26, background: '#2B2170', padding: '18px 20px', minHeight: 168 }}>
          <img src={`./dibujos/ejercicios/${r.ejercicio}.svg`} alt="" style={{ position: 'absolute', right: -6, bottom: 0, height: '100%' }} />
          <div style={{ position: 'relative', maxWidth: '58%' }}>
            <div className="tit" style={{ fontSize: 32, fontWeight: 800, lineHeight: '36px' }}>{r.nombre_ej}</div>
            <div className="flojo" style={{ fontSize: 15, marginTop: 8 }}>{MODOS[r.modo]}<br />{dia}</div>
          </div>
        </section>
        <div style={{ marginTop: 8 }}>
          {c.map((g, i) => (
            <div key={g.quien} className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 6, background: g.quien === yo ? T.violeta : T.tarjeta }}>
              <b className="tit" style={{ fontSize: 24, width: 22 }}>{i + 1}</b>
              <Avatar rango={g.perfil?.rango} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{g.quien === yo ? 'Tú' : g.perfil?.nombre}</div>
                <div style={{ fontSize: 14, opacity: 0.8 }}>{g.detalle ?? 'Sin series todavía'}</div>
              </div>
              <b className="tit" style={{ fontSize: 34 }}>{g.marca !== null ? `${String(g.marca).replace('.', ',')}${unidad}` : '–'}</b>
            </div>
          ))}
          {r.gente.filter((g) => g.estado === 'invitado').map((g) => (
            <div key={g.quien} className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 6, opacity: 0.6 }}>
              <span style={{ width: 22 }} /><Avatar rango={g.perfil?.rango} />
              <div style={{ flex: 1, fontSize: 16 }}>{g.perfil?.nombre}<div className="flojo" style={{ fontSize: 14 }}>Aún no ha aceptado</div></div>
            </div>
          ))}
        </div>
        <p className="flojo" style={{ fontSize: 14, margin: '6px 8px 10px' }}>{explica} Tus series se suben solas al acabar el entreno.</p>
        {pasar && (
          <div className="tarjeta" style={{ padding: '12px 16px', marginBottom: 8 }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>Para pasar a {delante?.perfil?.nombre}</div>
            <div className="flojo" style={{ fontSize: 15 }}>{pasar}</div>
          </div>
        )}
        {r.apuesta && (
          <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{terminado ? `Paga ${c[c.length - 1]?.quien === yo ? 'tú' : c[c.length - 1]?.perfil?.nombre ?? ''}` : 'El último paga'}</div>
              <div className="flojo" style={{ fontSize: 15 }}>{r.apuesta.replace(/^(paga|invita a)\s*/i, (m) => m)}</div>
            </div>
            {c.length > 1 && <Avatar rango={c[c.length - 1].perfil?.rango} t={54} />}
          </div>
        )}
      </div>
      {mia?.estado === 'invitado' && !terminado ? (
        <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
          <button className="boton" style={{ flex: 1, background: T.tarjeta2 }} onClick={async () => { try { await S.responderReto(r, false); recargar() } catch (e) { fallo(e) } }}>Me rajo</button>
          <button className="boton violeta" style={{ flex: 1 }} onClick={async () => { try { await S.responderReto(r, true); recargar() } catch (e) { fallo(e) } }}>Acepto</button>
        </div>
      ) : !terminado && mia?.estado === 'dentro' && (
        <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
          {delante && <button className="boton" style={{ background: T.tarjeta2 }} onClick={async () => {
            try { await S.picar(r.id, delante.quien); alert(`Has picado a ${delante.perfil?.nombre}`) } catch (e) { fallo(e) }
          }}>Picar</button>}
          <button className="boton violeta" style={{ flex: 1 }} onClick={apuntar}>Apuntar serie</button>
        </div>
      )}
    </div>
  )
}

// ---------- Crear reto (F4) ----------
export function PantallaCrearReto({ a }: { a?: string }) {
  const amigos = useCarga(() => S.amistades(), [])
  const sesiones = useSesiones()
  const { reemplazar } = useNav()
  const [quien, setQuien] = useState<string[]>(a ? [a] : [])
  const [ejercicio, setEjercicio] = useState<string>()
  const [buscar, setBuscar] = useState(false)
  const [modo, setModo] = useState<S.Reto['modo']>('peso')
  const [dias, setDias] = useState(7)
  const [apuesta, setApuesta] = useState('')
  const [peso, setPeso] = useState('')
  const [enviando, setEnviando] = useState(false)
  // Por defecto, el ejercicio que más haces
  useEffect(() => {
    if (ejercicio || !sesiones.length) return
    const n: Record<string, number> = {}
    for (const s of sesiones.slice(-30)) for (const e of s.ejercicios) if (['kilos_repes', 'repes'].includes(ej(e.id).medida)) n[e.id] = (n[e.id] ?? 0) + 1
    const top = Object.entries(n).sort((x, y) => y[1] - x[1])[0]
    if (top) setEjercicio(top[0])
  }, [sesiones, ejercicio])
  const lista = (amigos.datos ?? []).filter((x) => x.aceptada)
  const info = ejercicio ? ej(ejercicio) : null
  const listo = quien.length > 0 && !!ejercicio && !enviando
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 14, fontSize: 15, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  return (
    <div className="pantalla">
      <Cabecera titulo="Reto nuevo" />
      <div className="scroll" style={{ padding: '6px 12px 12px' }}>
        <h3 style={{ margin: '8px 8px', fontSize: 18 }}>¿A quién?</h3>
        {!amigos.datos ? <Cargando error={amigos.error} /> : !lista.length ? <p className="flojo" style={{ margin: '0 8px' }}>Primero añade amigos con tu código.</p> : (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
            {lista.map(({ otro }) => {
              const on = quien.includes(otro.id)
              return (
                <button key={otro.id} onClick={() => setQuien(on ? quien.filter((x) => x !== otro.id) : [...quien, otro.id])}
                  style={{ flex: 'none', width: 86, padding: '10px 0 8px', borderRadius: 20, background: on ? T.violeta : T.tarjeta, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <Avatar rango={otro.rango} t={56} />
                  <span style={{ fontSize: 15, fontWeight: 700, maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{otro.nombre}</span>
                </button>
              )
            })}
          </div>
        )}
        <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>¿En qué?</h3>
        <button className="tarjeta" onClick={() => setBuscar(true)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, width: '100%', textAlign: 'left' }}>
          {ejercicio ? <Dibujo id={ejercicio} t={52} /> : <span style={{ width: 52, height: 52 }} />}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{info?.nombre ?? 'Elige un ejercicio'}</div>
            {info && <div className="flojo" style={{ fontSize: 14 }}>{info.grupo}</div>}
          </div>
          <IcFlecha />
        </button>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>¿Cómo se gana?</h3>
        <Opcion activa={modo === 'peso'} titulo="Más peso" sub="Gana el máximo calculado más alto" onClick={() => setModo('peso')} />
        <Opcion activa={modo === 'repes'} titulo="Más repes" sub="Todos con el mismo peso" onClick={() => setModo('repes')} />
        {modo === 'repes' && (
          <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', marginTop: 8 }}>
            <span style={{ flex: 1, fontSize: 16 }}>{info?.medida === 'repes' ? 'Lastre (0 = sin peso)' : 'Peso para todos'}</span>
            <input className="entrada" inputMode="decimal" placeholder="0" value={peso} onChange={(e) => setPeso(e.target.value)} style={{ width: 90, textAlign: 'right' }} />
            <span>kg</span>
          </div>
        )}
        <Opcion activa={modo === 'mejora'} titulo="Más mejora" sub="Gana quien más suba respecto a sí mismo" onClick={() => setModo('mejora')} />
        <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>¿Cuánto dura?</h3>
        <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 18 }}>
          {[[3, '3 días'], [7, '1 semana'], [14, '2 semanas'], [30, '1 mes']].map(([d, t]) => (
            <button key={d} style={seg(dias === d)} onClick={() => setDias(d as number)}>{t}</button>
          ))}
        </div>
        <div className="tarjeta" style={{ padding: '10px 16px', marginTop: 10 }}>
          <div className="flojo" style={{ fontSize: 14 }}>El que pierde</div>
          <input value={apuesta} maxLength={80} placeholder="invita a un batido" onChange={(e) => setApuesta(e.target.value)} style={{ width: '100%', background: 'none', border: 0, fontSize: 18, padding: '6px 0' }} />
        </div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%', opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={async () => {
          setEnviando(true)
          try {
            const id = await S.crearReto({ ejercicio: ejercicio!, modo, peso: modo === 'repes' ? +peso.replace(',', '.') || 0 : null, apuesta, dias, invitados: quien })
            reemplazar({ p: 'reto', id })
          } catch (e) { fallo(e) } finally { setEnviando(false) }
        }}>Lanzar reto</button>
      </div>
      {buscar && <ElegirEjercicio onElegir={(x) => { setEjercicio(x); setBuscar(false) }} onCerrar={() => setBuscar(false)} />}
    </div>
  )
}

function ElegirEjercicio({ onElegir, onCerrar }: { onElegir: (id: string) => void; onCerrar: () => void }) {
  const [q, setQ] = useState('')
  const norm = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const lista = CATALOGO.filter((e) => ['kilos_repes', 'repes'].includes(e.medida) && norm(e.nombre).includes(norm(q)))
  return (
    <Hoja onCerrar={onCerrar}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.tarjeta2, borderRadius: 14, padding: '0 12px' }}>
        <IcBuscar /><input autoFocus placeholder="Buscar ejercicio" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minHeight: 48, background: 'none', border: 0, fontSize: 17 }} />
      </div>
      <div style={{ maxHeight: '55vh', overflowY: 'auto', marginTop: 8 }}>
        {lista.map((e) => (
          <button key={e.id} onClick={() => onElegir(e.id)} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', minHeight: 62 }}>
            <Dibujo id={e.id} t={46} />
            <div><div style={{ fontSize: 16, fontWeight: 600 }}>{e.nombre}</div><div className="flojo" style={{ fontSize: 13 }}>{e.grupo}</div></div>
          </button>
        ))}
      </div>
    </Hoja>
  )
}

// ---------- Perfil (F5 el tuyo, F9 el de un amigo) ----------
export function PantallaPerfil({ id }: { id?: string }) {
  const { datos, error, recargar } = useCarga(async () => {
    const yo = await S.yo()
    const quien = id ?? yo!
    if (quien === yo) await S.sincronizar()
    const [p, posts, recetas, retos, amigos] = await Promise.all([S.perfilDe(quien), S.muro(quien), S.recetasDe(quien), S.retos(), quien === yo ? Promise.resolve([]) : S.amistades()])
    return { yo, p, posts, recetas, retos, amistad: amigos.find((x) => x.otro.id === quien) }
  }, [id])
  const [lado, setLado] = useState<'frente' | 'espalda'>('frente')
  const [vista, setVista] = useState<'posts' | 'recetas'>('posts')
  const [menu, setMenu] = useState(false)
  const { ir, atras } = useNav()
  if (!datos) return <div className="pantalla"><Cabecera titulo="Perfil" /><Cargando error={error} onReintentar={recargar} /></div>
  const { yo, p, posts, recetas, retos } = datos
  if (!p) return <div className="pantalla"><Cabecera titulo="Perfil" /><Cargando error="No puedes ver este perfil" /></div>
  const mio = p.id === yo
  const colores = Object.fromEntries(Object.entries(p.musculos ?? {}).filter(([m]) => MUSCULOS[m]).map(([m, v]) => [m, COLOR_RANGO[desdePuntos(v).rango].base]))
  // Retos ganados entre los terminados que puedes ver
  const acabados = retos.filter((r) => Date.parse(r.acaba) < Date.now() && r.gente.some((g) => g.quien === p.id && g.estado === 'dentro'))
  const ganados = acabados.filter((r) => clasificacion(r)[0]?.quien === p.id && clasificacion(r)[0]?.marca !== null).length
  const color = p.rango !== null ? COLOR_RANGO[p.rango] : null
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 16, fontSize: 16, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  const silenciado = S.silenciados().includes(p.id)
  return (
    <div className="pantalla">
      <Cabecera titulo={mio ? 'Mi perfil' : 'Perfil'} derecha={mio ? <button className="boton-cuadro" aria-label="Editar perfil" onClick={() => setMenu(true)}><IcAjustes /></button> : undefined} />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <section style={{ display: 'flex', gap: 8, borderRadius: 28, padding: 14, background: color ? `linear-gradient(160deg, ${color.base}, ${T.tarjeta})` : T.tarjeta }}>
          <div style={{ flex: 'none', width: '40%', display: 'flex', justifyContent: 'center' }}>
            <MapaCuerpo lado={lado} colores={colores} alto={260} rango={p.rango ?? undefined} piel={color?.base} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="tit" style={{ fontSize: 28, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nombre}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0 8px' }}>
              <Avatar rango={p.rango} t={36} /><b className="tit" style={{ fontSize: 17 }}>{rangoTexto(p)}</b>
            </div>
            {p.destacados.map((d) => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 40, borderTop: '1px solid #ffffff22' }}>
                <Cara rango={d.rango} t={30} radio={9} />
                <span style={{ flex: 1, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.nombre}</span>
                <b style={{ fontSize: 14 }}>{RANGOS[d.rango]}</b>
              </div>
            ))}
            <button className="boton" style={{ width: '100%', marginTop: 8, background: '#ffffff26', minHeight: 46 }} onClick={() => setLado(lado === 'frente' ? 'espalda' : 'frente')}><IcGirar /> Girar</button>
          </div>
        </section>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          {[[<><IcFuego color={p.racha ? '#3D8BFF' : T.gris} /> {p.racha} días</>, 'de racha'], [String(p.mes), 'este mes'], [`${ganados} de ${acabados.length}`, 'retos']].map(([a, b], i) => (
            <div key={i} className="tarjeta" style={{ flex: 1, padding: '10px 12px', borderRadius: 20 }}>
              <div className="tit" style={{ fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4, color: i === 0 && p.racha ? undefined : undefined }}>{a}</div>
              <div className="flojo" style={{ fontSize: 14 }}>{b}</div>
            </div>
          ))}
        </div>
        {!mio && (
          <button className="boton violeta" style={{ width: '100%', marginTop: 8 }} onClick={() => ir({ p: 'crearReto', a: p.id })}>Retar a {p.nombre}</button>
        )}
        <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 20, marginTop: 10 }}>
          <button style={seg(vista === 'posts')} onClick={() => setVista('posts')}>Entrenos y posts</button>
          <button style={seg(vista === 'recetas')} onClick={() => setVista('recetas')}>Recetas</button>
        </div>
        <div style={{ marginTop: 10 }}>
          {vista === 'posts' ? (
            posts.length ? posts.map((x) => <TarjetaPost key={x.id} p={x} onCambio={recargar} sinAutor />) : <p className="flojo" style={{ textAlign: 'center' }}>{mio ? 'Cuando acabes un entreno, elige «Publicar».' : 'Aún no ha publicado nada.'}</p>
          ) : <Recetas mio={mio} recetas={recetas} onCambio={recargar} />}
        </div>
        {!mio && (
          <div className="tarjeta" style={{ padding: '2px 16px', marginTop: 10 }}>
            <button className="fila-sep" style={{ width: '100%', textAlign: 'left', minHeight: 54, fontSize: 17 }} onClick={() => { S.silenciar(p.id, !silenciado); recargar() }}>{silenciado ? 'Dejar de silenciar' : 'Silenciar'}</button>
            {datos.amistad && <button className="fila-sep" style={{ width: '100%', textAlign: 'left', minHeight: 54, fontSize: 17 }} onClick={async () => {
              if (!confirm(`¿Quitar a ${p.nombre} de tus amigos?`)) return
              try { await S.quitarAmigo(p.id); atras() } catch (e) { fallo(e) }
            }}>Quitar de amigos</button>}
            <button className="fila-sep" style={{ width: '100%', textAlign: 'left', minHeight: 54, fontSize: 17, color: '#FF6B8B' }} onClick={async () => {
              if (!confirm(`¿Bloquear a ${p.nombre}? Dejaréis de ser amigos y no podrá volver a pedirte amistad.`)) return
              try { await S.bloquear(p.id); atras() } catch (e) { fallo(e) }
            }}>Bloquear</button>
          </div>
        )}
      </div>
      {menu && <EditarPerfil nombre={p.nombre} codigo={p.codigo} onCerrar={() => { setMenu(false); recargar() }} />}
    </div>
  )
}

function EditarPerfil({ nombre: n0, codigo, onCerrar }: { nombre: string; codigo: string; onCerrar: () => void }) {
  const [nombre, setNombre] = useState(n0)
  const { cambiarPestana } = useNav()
  return (
    <Hoja onCerrar={onCerrar}>
      <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px 10px' }}>Tu perfil</div>
      <div className="flojo" style={{ fontSize: 14, margin: '0 4px 6px' }}>Nombre</div>
      <input className="entrada" value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} />
      <div className="flojo" style={{ fontSize: 14, margin: '10px 4px' }}>Tu código de amigo: <b style={{ color: T.texto }}>{codigo}</b></div>
      <button className="boton violeta" style={{ width: '100%', marginTop: 4 }} disabled={!nombre.trim()} onClick={async () => {
        try { await S.cambiarNombre(nombre); await guardarAjustes({ nombre: nombre.trim() }); onCerrar() } catch (e) { fallo(e) }
      }}>Guardar</button>
      <Opcion peligro titulo="Borrar mi cuenta de Social" sub="Se borran tus posts, fotos, amigos y retos. Tus entrenos siguen en el móvil." onClick={async () => {
        if (!confirm('¿Borrar tu cuenta de Social? No se puede deshacer.')) return
        try { await S.borrarCuenta(); cambiarPestana('social') } catch (e) { fallo(e) }
      }} />
    </Hoja>
  )
}

function Recetas({ mio, recetas, onCambio }: { mio: boolean; recetas: S.RecetaPub[]; onCambio: () => void }) {
  const [elegir, setElegir] = useState(false)
  const [guardadas, setGuardadas] = useState<string[]>([])
  const mias = useCarga(() => db.alimentos.filter((a) => a.tipo === 'receta').toArray(), [elegir])
  const porRacion = (a: { kcal: number; prot: number; raciones: { g: number }[] }) => {
    const g = a.raciones[0]?.g ?? 100
    return { kcal: Math.round((a.kcal * g) / 100), prot: Math.round((a.prot * g) / 100) }
  }
  return (
    <>
      {recetas.map((r) => (
        <div key={r.id} className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{r.nombre}</div>
            <div className="flojo" style={{ fontSize: 14 }}>{r.kcal} kcal, {r.prot} g de proteína</div>
          </div>
          {mio ? (
            <button className="boton" style={{ minHeight: 42, background: T.tarjeta2, fontSize: 15 }} onClick={async () => { try { await S.dejarDeCompartir(r.id); onCambio() } catch (e) { fallo(e) } }}>Quitar</button>
          ) : (
            <button className="boton" style={{ minHeight: 42, background: guardadas.includes(r.id) ? T.tarjeta2 : T.violeta, fontSize: 15 }} disabled={guardadas.includes(r.id)} onClick={async () => {
              const d = r.datos as unknown as Parameters<typeof db.alimentos.put>[0]
              await db.alimentos.put({ ...d, id: `receta:${crypto.randomUUID()}`, fav: false })
              setGuardadas([...guardadas, r.id])
            }}>{guardadas.includes(r.id) ? 'Guardada' : 'Guardar'}</button>
          )}
        </div>
      ))}
      {!recetas.length && <p className="flojo" style={{ textAlign: 'center' }}>{mio ? 'Comparte tus recetas para que tus amigos las guarden.' : 'No ha compartido recetas.'}</p>}
      {mio && <button className="boton" style={{ width: '100%', background: T.tarjeta }} onClick={() => setElegir(true)}><IcCompartir /> Compartir una receta</button>}
      {elegir && (
        <Hoja onCerrar={() => setElegir(false)}>
          <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px' }}>Tus recetas</div>
          {!mias.datos?.length && <p className="flojo">Aún no tienes recetas. Créalas desde Comida.</p>}
          {mias.datos?.map((a) => (
            <Opcion key={a.id} titulo={a.nombre} sub={`${porRacion(a).kcal} kcal por ración`} onClick={async () => {
              try { await S.compartirReceta({ ...a, nombre: a.nombre, ...porRacion(a) }); setElegir(false); onCambio() } catch (e) { fallo(e) }
            }} />
          ))}
        </Hoja>
      )}
    </>
  )
}

// ---------- Amigos (F6) ----------
export function PantallaAmigos() {
  const { datos, error, recargar } = useCarga(async () => ({ yo: await S.miPerfil(), lista: await S.amistades() }), [])
  const [codigo, setCodigo] = useState('')
  const [msg, setMsg] = useState('')
  const { ir } = useNav()
  if (!datos) return <div className="pantalla"><Cabecera titulo="Amigos" /><Cargando error={error} onReintentar={recargar} /></div>
  const { yo, lista } = datos
  const piden = lista.filter((x) => x.meLaPiden)
  const amigos = lista.filter((x) => x.aceptada)
  const esperando = lista.filter((x) => !x.aceptada && !x.meLaPiden)
  const enviar = async () => {
    const t = `Añádeme en la app con mi código: ${yo?.codigo}\n${location.origin}${location.pathname}`
    if (navigator.share) { try { await navigator.share({ text: t }) } catch { /* cancelado */ } }
    else { await navigator.clipboard?.writeText(t); setMsg('Copiado. Pégalo en un mensaje.') }
  }
  const fila = (x: S.Amistad, boton: ReactNode) => (
    <div key={x.otro.id} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 66 }}>
      <button onClick={() => x.aceptada && ir({ p: 'perfil', id: x.otro.id })} style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, textAlign: 'left' }}>
        <Avatar rango={x.otro.rango} />
        <div><div style={{ fontSize: 17, fontWeight: 700 }}>{x.otro.nombre}</div><div className="flojo" style={{ fontSize: 14 }}>{rangoTexto(x.otro)}</div></div>
      </button>
      {boton}
    </div>
  )
  return (
    <div className="pantalla">
      <Cabecera titulo="Amigos" />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <section style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.violeta, borderRadius: 26, padding: '16px 18px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15 }}>Tu código</div>
            <div className="tit" style={{ fontSize: 40, fontWeight: 800, lineHeight: '44px' }}>{yo?.codigo}</div>
          </div>
          <button className="boton blanco" onClick={enviar}><IcCompartir /> Enviar</button>
        </section>
        {msg && <p className="flojo" style={{ fontSize: 14, margin: '6px 8px' }}>{msg}</p>}
        <form className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px 0 14px', marginTop: 10 }} onSubmit={async (e) => {
          e.preventDefault()
          if (!codigo.trim()) return
          try {
            const n = await S.pedirAmistad(codigo)
            setMsg(`Solicitud enviada a ${n}. Cuando la acepte, os veréis.`); setCodigo(''); recargar()
          } catch (er) { setMsg((er as Error).message) }
        }}>
          <IcBuscar />
          <input placeholder="Código de un amigo (ABC-123)" value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} style={{ flex: 1, minHeight: 54, background: 'none', border: 0, fontSize: 17 }} />
          {codigo.trim() && <button className="boton violeta" type="submit" style={{ minHeight: 42 }}>Añadir</button>}
        </form>
        {piden.length > 0 && <>
          <h3 style={{ margin: '18px 8px 8px', fontSize: 18 }}>Quieren ser tus amigos</h3>
          <div className="tarjeta" style={{ padding: '2px 14px' }}>
            {piden.map((x) => fila(x, <button className="boton violeta" style={{ minHeight: 44 }} onClick={async () => { try { await S.aceptar(x.otro.id); recargar() } catch (e) { fallo(e) } }}>Aceptar</button>))}
          </div>
        </>}
        <h3 style={{ margin: '18px 8px 8px', fontSize: 18 }}>Tus amigos</h3>
        {amigos.length ? (
          <div className="tarjeta" style={{ padding: '2px 14px' }}>
            {amigos.map((x) => fila(x, <button className="boton" style={{ minHeight: 44, background: T.tarjeta2 }} onClick={() => ir({ p: 'crearReto', a: x.otro.id })}>Retar</button>))}
          </div>
        ) : <p className="flojo" style={{ margin: '0 8px', fontSize: 15 }}>Pásales tu código o pide el suyo y escríbelo arriba.</p>}
        {esperando.length > 0 && <>
          <h3 style={{ margin: '18px 8px 8px', fontSize: 18 }}>Esperando respuesta</h3>
          <div className="tarjeta" style={{ padding: '2px 14px' }}>
            {esperando.map((x) => fila(x, <button className="boton" style={{ minHeight: 44, background: T.tarjeta2 }} onClick={async () => { try { await S.quitarAmigo(x.otro.id); recargar() } catch (e) { fallo(e) } }}>Anular</button>))}
          </div>
        </>}
      </div>
    </div>
  )
}

// ---------- Notificaciones (F7) ----------
export function PantallaAvisos() {
  const sesiones = useSesiones()
  const { datos, error, recargar } = useCarga(async () => {
    const l = await S.avisos()
    void S.marcarLeidos()
    return l
  }, [])
  const { ir } = useNav()
  if (!datos) return <div className="pantalla"><Cabecera titulo="Notificaciones" /><Cargando error={error} onReintentar={recargar} /></div>
  const solicitudes = datos.filter((a) => a.tipo === 'solicitud')
  const retos = datos.filter((a) => ['reto', 'adelanta', 'pica'].includes(a.tipo))
  const resto = datos.filter((a) => !['solicitud', 'reto', 'adelanta', 'pica'].includes(a.tipo))
  // Aviso de racha, calculado en el móvil
  const hoy = fechaDe(Date.now())
  const fechas = sesiones.map((s) => fechaDe(s.inicio))
  const ultima = [...fechas].sort().pop()
  const sinEntrenar = ultima ? Math.round((Date.parse(hoy) - Date.parse(ultima)) / 864e5) : 0
  const rachaAviso = sinEntrenar === 2 && racha(fechas, hoy) > 0
  const linea = (a: S.Aviso, boton?: ReactNode) => (
    <div key={a.id} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
      <Avatar rango={a.perfil?.rango} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16, fontWeight: a.leido ? 400 : 600 }}>{a.texto}</div>
        <div className="flojo" style={{ fontSize: 14 }}>{S.hace(a.creado)}</div>
      </div>
      {boton}
    </div>
  )
  const vacio = !datos.length && !rachaAviso
  return (
    <div className="pantalla">
      <Cabecera titulo="Notificaciones" />
      <div className="scroll" style={{ padding: '6px 12px 12px' }}>
        {vacio && <p className="flojo" style={{ textAlign: 'center', marginTop: 30 }}>No tienes notificaciones.</p>}
        {solicitudes.length > 0 && <>
          <h3 style={{ margin: '10px 8px 8px', fontSize: 18 }}>Solicitudes</h3>
          {solicitudes.map((a) => (
            <div key={a.id} className="tarjeta" style={{ padding: '6px 14px 14px', marginBottom: 8 }}>
              {linea(a)}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="boton violeta" style={{ flex: 1 }} onClick={async () => { try { await S.aceptar(a.de!); recargar() } catch (e) { fallo(e) } }}>Aceptar</button>
                <button className="boton" style={{ flex: 1, background: T.tarjeta2 }} onClick={async () => { try { await S.quitarAmigo(a.de!); await S.sb.from('avisos').delete().eq('id', a.id); recargar() } catch (e) { fallo(e) } }}>Rechazar</button>
              </div>
            </div>
          ))}
        </>}
        {retos.length > 0 && <>
          <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>Retos</h3>
          <div className="tarjeta" style={{ padding: '0 14px' }}>
            {retos.map((a) => linea(a, a.ref && (
              <button className="boton" style={{ minHeight: 44, background: a.tipo === 'adelanta' ? T.violeta : T.tarjeta2, fontSize: 15 }} onClick={() => ir({ p: 'reto', id: a.ref! })}>
                {a.tipo === 'adelanta' ? 'Vengarme' : 'Ver reto'}
              </button>
            )))}
          </div>
        </>}
        {(resto.length > 0 || rachaAviso) && <>
          <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>Lo demás</h3>
          <div className="tarjeta" style={{ padding: '0 14px' }}>
            {resto.map((a) => (
              <button key={a.id} style={{ display: 'block', width: '100%', textAlign: 'left' }} onClick={() => a.ref ? ir({ p: 'post', id: a.ref }) : a.de && ir({ p: 'perfil', id: a.de })}>{linea(a)}</button>
            ))}
            {rachaAviso && (
              <div className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
                <span style={{ width: 48, display: 'flex', justifyContent: 'center' }}><IcFuego color={T.gris} /></span>
                <div style={{ fontSize: 16 }}>Llevas 2 días sin entrenar. Mañana pierdes la racha</div>
              </div>
            )}
          </div>
        </>}
      </div>
    </div>
  )
}
