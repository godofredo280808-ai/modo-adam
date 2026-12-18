import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { db, type Sesion } from '../db'
import { finalizar, descartar, hayAlgoHecho } from '../logica/activo'
import { ej, MUSCULOS } from '../logica/catalogo'
import { cuenta, kilosSesion, nombreRango, rangoDeSerie, rangoEjercicio, rangoMusculo, seriesHechas } from '../logica/progreso'
import { NOMBRES_DIA, diaSemana } from '../logica/semana'
import { useNav } from '../nav'
import { COLOR_RANGO, T } from '../tema'
import { Cabecera, Cara, Dibujo, Estrellas, fmtNum, useActivo, useAhora } from '../ui/comun'
import { IcFoto } from '../ui/Iconos'
import { reducirFoto } from './Entreno'
import { sincronizar } from '../social/social'

// ---------- Finalizar sesión (B10) ----------
export function PantallaFinalizar() {
  const activo = useActivo()
  const ahora = useAhora(1000)
  const { reemplazar, limpiar } = useNav()
  const [titulo, setTitulo] = useState<string>()
  const [texto, setTexto] = useState('')
  const [foto, setFoto] = useState<string>()
  const [publico, setPublico] = useState(false)
  const fichero = useRef<HTMLInputElement>(null)
  if (!activo) return <div className="pantalla" />
  const s = activo.sesion
  const t = titulo ?? `${s.nombre} de ${NOMBRES_DIA[diaSemana()].toLowerCase()}`
  const algo = hayAlgoHecho(activo)

  const terminar = async () => {
    const id = await finalizar({ titulo: t, texto, foto, publico })
    void sincronizar(true)
    if (id) reemplazar({ p: 'resumen', sesion: id })
  }

  return (
    <div className="pantalla">
      <Cabecera titulo="Finalizar sesión" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {[['Tiempo', `${Math.round((ahora - s.inicio) / 60000)} min`], ['Series', String(seriesHechas(s))], ['Kilos', fmtNum(kilosSesion(s))]].map(([a, b]) => (
            <div key={a} className="tarjeta" style={{ flex: 1, padding: '12px 14px', borderRadius: 18 }}>
              <div className="flojo" style={{ fontSize: 14 }}>{a}</div>
              <div className="tit" style={{ fontSize: 22, fontWeight: 700 }}>{b}</div>
            </div>
          ))}
        </div>
        <button onClick={() => fichero.current?.click()} style={{
          width: '100%', marginTop: 10, minHeight: 186, borderRadius: 22, border: `2px dashed ${T.gris}`, overflow: 'hidden',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          {foto ? <img src={foto} alt="" style={{ width: '100%', maxHeight: 260, objectFit: 'cover' }} /> : (
            <>
              <span style={{ width: 60, height: 60, borderRadius: 18, background: T.violeta, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IcFoto /></span>
              <b style={{ fontSize: 18 }}>Añadir foto</b>
              <span className="flojo" style={{ fontSize: 14 }}>Del pump, del gym o de quien te aguantaba la barra</span>
            </>
          )}
        </button>
        <input ref={fichero} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && reducirFoto(e.target.files[0], 1080).then(setFoto)} />
        <div className="tarjeta" style={{ marginTop: 10, padding: '12px 16px' }}>
          <div className="flojo" style={{ fontSize: 14 }}>Título</div>
          <input value={t} onChange={(e) => setTitulo(e.target.value)} style={{ width: '100%', background: 'none', border: 0, fontSize: 19, fontWeight: 700, padding: '4px 0 10px', borderBottom: `1px solid ${T.tarjeta2}` }} />
          <div className="flojo" style={{ fontSize: 14, marginTop: 10 }}>Cuenta algo</div>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="¿Qué tal ha ido?" style={{ width: '100%', background: 'none', border: 0, fontSize: 17, padding: '4px 0' }} />
        </div>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>¿Quién lo ve?</h3>
        {[[true, 'Publicar', 'Lo ven tus amigos en Social, con ejercicios y kilos'], [false, 'Solo para mí', 'Cuenta para la racha y los rangos, pero no se ve']].map(([v, a, b]) => (
          <button key={String(v)} onClick={() => setPublico(v as boolean)} style={{
            width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: 18, marginBottom: 8,
            background: publico === v ? T.texto : T.tarjeta, color: publico === v ? T.fondo : T.texto,
          }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{a as string}</div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>{b as string}</div>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton" style={{ background: T.tarjeta2 }} onClick={async () => {
          if (!confirm('¿Descartar este entreno? No se guarda nada.')) return
          await descartar()
          limpiar()
        }}>Descartar</button>
        <button className="boton violeta" style={{ flex: 1 }} disabled={!algo} onClick={terminar}>
          {algo ? 'Terminar y ver rangos' : 'Marca alguna serie'}
        </button>
      </div>
    </div>
  )
}

// ---------- Al acabar: qué ha subido (C1–C4) ----------
interface Subida { titulo: string; antes: string; despues: string; rango: number; nivel: number; id?: string; antesR?: string }

function calcularSubidas(s: Sesion, previas: Sesion[]) {
  const ejercicios: Subida[] = []
  for (const e of s.ejercicios) {
    const antes = rangoEjercicio(e.id, previas)
    const ahora = rangoEjercicio(e.id, [...previas, s])
    if (!ahora || (antes && ahora.puntos <= antes.puntos)) continue
    const mejor = e.series.filter(cuenta).map((x) => ({ x, r: rangoDeSerie(e.id, x, s.pesoCorporal) })).filter((q) => q.r)
      .sort((a, b) => b.r!.rango * 3 + b.r!.nivel - (a.r!.rango * 3 + a.r!.nivel))[0]
    ejercicios.push({
      titulo: `Tus ${ej(e.id).nombre.toLowerCase()} ya son`, id: e.id, rango: ahora.rango, nivel: ahora.nivel,
      antesR: antes ? nombreRango(antes) : 'Sin rango', antes: '',
      despues: !mejor ? '' : ej(e.id).medida === 'repes' ? (mejor.x.kg ? `+${mejor.x.kg} kg × ${mejor.x.repes}` : `${mejor.x.repes} repes`) : `${mejor.x.kg ?? 0} kg × ${mejor.x.repes ?? 0}`,
    })
  }
  const musculos: Subida[] = []
  for (const m of Object.keys(MUSCULOS)) {
    const a = rangoMusculo(m, previas), b = rangoMusculo(m, [...previas, s])
    if (b && (!a || Math.floor(b.puntos) > Math.floor(a.puntos)))
      musculos.push({ titulo: `Tu ${MUSCULOS[m].toLowerCase()} sube a`, rango: b.rango, nivel: b.nivel, antesR: a ? nombreRango(a) : 'Sin rango', antes: '', despues: '' })
  }
  return { ejercicios, musculos }
}

export function PantallaResumen({ sesion }: { sesion: number }) {
  const datos = useLiveQuery(async () => {
    const s = await db.sesiones.get(sesion)
    if (!s) return null
    const previas = (await db.sesiones.orderBy('inicio').toArray()).filter((x) => x.id !== sesion && x.fin && x.inicio < s.inicio)
    return { s, ...calcularSubidas(s, previas) }
  }, [sesion])
  const [paso, setPaso] = useState(0)
  const { limpiar } = useNav()
  if (!datos) return <div className="pantalla" />
  const { s, ejercicios, musculos } = datos
  const pasos: (Subida | 'resumen')[] = [...ejercicios, ...musculos, 'resumen']
  const p = pasos[Math.min(paso, pasos.length - 1)]

  if (p === 'resumen') return <ResumenCompartir s={s} onListo={limpiar} />
  const color = COLOR_RANGO[p.rango]
  return (
    <div className="pantalla" style={{ background: T.fondo }}>
      <div style={{ position: 'relative', height: '52%', background: `repeating-conic-gradient(from 0deg at 50% 45%, ${color.fondo} 0 10deg, ${color.sombra} 10deg 20deg)`, overflow: 'hidden', flex: 'none' }}>
        <div style={{ display: 'flex', gap: 6, padding: '14px 20px', position: 'relative', zIndex: 2 }}>
          {pasos.map((_, i) => <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: i <= paso ? '#fff' : '#ffffff40' }} />)}
        </div>
        <div style={{ position: 'absolute', left: '50%', top: '45%', width: 250, height: 250, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: '#ffffff22' }} />
        {p.id
          ? <img src={`./${ej(p.id).dibujo}`} alt="" style={{ position: 'absolute', left: '50%', bottom: 0, height: '88%', transform: 'translateX(-50%)' }} />
          : <img src={`./dibujos/caras/${['0-sub3', '1-sub5', '2-ltn', '3-mtn', '4-htn', '5-chadlite', '6-chad', '7-trueadam'][p.rango]}.svg`} alt="" style={{ position: 'absolute', left: '50%', top: '45%', height: '70%', transform: 'translate(-50%,-50%)' }} />}
        {p.id && <div style={{ position: 'absolute', right: 14, bottom: 14, border: '3px solid #0D0C1D', borderRadius: 26 }}><Cara rango={p.rango} t={120} radio={24} /></div>}
      </div>
      <div style={{ padding: '20px 20px 0', flex: 1, position: 'relative' }}>
        <Estrellas />
        <div style={{ fontSize: 17, color: T.flojo }}>{p.titulo}</div>
        <div className="tit" style={{ fontSize: 56, lineHeight: '62px', fontWeight: 800 }}>{nombreRango(p)}</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 14 }}>
          <div className="tarjeta" style={{ flex: 1, padding: '12px 16px', borderRadius: 18 }}>
            <div className="flojo" style={{ fontSize: 14 }}>Antes</div><div className="tit" style={{ fontSize: 19, fontWeight: 700 }}>{p.antesR}</div>
          </div>
          <span style={{ color: T.violetaClaro }}>›</span>
          <div style={{ flex: 1, padding: '12px 16px', borderRadius: 18, background: T.violeta }}>
            <div style={{ fontSize: 14 }}>Hoy</div><div className="tit" style={{ fontSize: 19, fontWeight: 700 }}>{p.despues || nombreRango(p)}</div>
          </div>
        </div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} onClick={() => setPaso(paso + 1)}>Siguiente</button>
      </div>
    </div>
  )
}

function ResumenCompartir({ s, onListo }: { s: Sesion; onListo: () => void }) {
  const tarjeta = useRef<HTMLDivElement>(null)
  const min = Math.round(((s.fin ?? Date.now()) - s.inicio) / 60000)
  const compartir = async () => {
    const texto = `${s.titulo ?? s.nombre}: ${min} min, ${seriesHechas(s)} series, ${fmtNum(kilosSesion(s))} kg`
    const img = await tarjetaComoImagen(s, min)
    const file = img && new File([img], 'entreno.png', { type: 'image/png' })
    if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: texto }).catch(() => {})
    else if (navigator.share) await navigator.share({ text: texto }).catch(() => {})
    else if (img) { const a = document.createElement('a'); a.href = URL.createObjectURL(img); a.download = 'entreno.png'; a.click() }
  }
  return (
    <div className="pantalla">
      <div className="scroll" style={{ padding: '24px 12px 12px' }}>
        <h1 className="tit" style={{ margin: '0 8px 14px', fontSize: 30 }}>¡Hecho!</h1>
        <div ref={tarjeta} className="tarjeta" style={{ padding: 18, background: `linear-gradient(160deg, ${T.violeta}, #2B2170)` }}>
          <div className="tit" style={{ fontSize: 26, fontWeight: 800 }}>{s.titulo ?? s.nombre}</div>
          {s.foto && <img src={s.foto} alt="" style={{ width: '100%', borderRadius: 16, marginTop: 10, maxHeight: 240, objectFit: 'cover' }} />}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {[['Tiempo', `${min} min`], ['Series', String(seriesHechas(s))], ['Kilos', fmtNum(kilosSesion(s))]].map(([a, b]) => (
              <div key={a} style={{ flex: 1, background: '#0D0C1D55', borderRadius: 14, padding: '8px 12px' }}>
                <div style={{ fontSize: 13, opacity: 0.8 }}>{a}</div><div className="tit" style={{ fontSize: 20, fontWeight: 700 }}>{b}</div>
              </div>
            ))}
          </div>
          {s.ejercicios.map((e) => (
            <div key={e.uid} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <Dibujo id={e.id} t={40} radio={11} />
              <div style={{ flex: 1, fontWeight: 600 }}>{ej(e.id).nombre}</div>
              <div className="flojo" style={{ fontSize: 14 }}>{e.series.filter(cuenta).length === 1 ? '1 serie' : `${e.series.filter(cuenta).length} series`}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton" onClick={compartir}>Compartir</button>
        <button className="boton violeta" style={{ flex: 1 }} onClick={onListo}>Listo</button>
      </div>
    </div>
  )
}

/** Dibuja el resumen en una imagen para compartir */
async function tarjetaComoImagen(s: Sesion, min: number): Promise<Blob | null> {
  const cv = document.createElement('canvas')
  cv.width = 1080; cv.height = 1350
  const c = cv.getContext('2d')!
  const g = c.createLinearGradient(0, 0, 1080, 1350)
  g.addColorStop(0, '#7C3BFF'); g.addColorStop(1, '#0D0C1D')
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1350)
  await document.fonts.ready
  c.fillStyle = '#fff'
  c.font = '800 88px Oxanium'; c.fillText(s.titulo ?? s.nombre, 80, 180)
  c.font = '700 56px Oxanium'
  ;[[`${min} min`, 'Tiempo'], [String(seriesHechas(s)), 'Series'], [fmtNum(kilosSesion(s)), 'Kilos']].forEach(([v, n], i) => {
    c.fillText(v, 80 + i * 330, 320)
    c.font = '500 34px Figtree'; c.fillText(n, 80 + i * 330, 370); c.font = '700 56px Oxanium'
  })
  c.font = '600 44px Figtree'
  s.ejercicios.slice(0, 12).forEach((e, i) => c.fillText(`${ej(e.id).nombre}  ·  ${e.series.filter(cuenta).length} series`, 80, 500 + i * 66))
  return new Promise((ok) => cv.toBlob(ok, 'image/png'))
}

