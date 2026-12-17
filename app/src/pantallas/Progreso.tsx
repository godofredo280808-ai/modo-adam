import { useState } from 'react'
import type { Serie } from '../db'
import { EJERCICIOS, ej } from '../logica/catalogo'
import { cuenta, nombreRango, rangoEjercicio, type Rango } from '../logica/progreso'
import { RANGOS, rangoSerie } from '../logica/rangos'
import { pide, salto, siguiente, textoPide, tipoDe, umbral, valorSerie } from '../logica/requisitos'
import { useNav } from '../nav'
import { COLOR_RANGO, T } from '../tema'
import { Cabecera, Cara, useActivo, useAjustes, useSesiones } from '../ui/comun'
import { IcFlecha } from '../ui/Iconos'

// ---------- Tu muñeco (D5) ----------
const MUNECOS = [
  { fondo: '#26273D', sub: 'Palillo' }, { fondo: '#1C3049', sub: 'Le baila la camiseta' }, { fondo: '#1A2E75', sub: 'Normal, flojillo' },
  { fondo: '#0A3D82', sub: 'Se nota algo' }, { fondo: '#2A1C8C', sub: 'Ya llena la manga' }, { fondo: '#40189A', sub: 'Se le marca todo' },
  { fondo: '#560F8A', sub: 'No cabe en el marco' }, { fondo: '#5A1BE0', sub: 'La puerta se quita' },
]

export function Muneco({ rango, alto = 112 }: { rango: number; alto?: number }) {
  return (
    <div style={{ background: MUNECOS[rango].fondo, position: 'relative', height: alto, overflow: 'hidden' }}>
      <img src={`./dibujos/munecos/fondo-${rango}.svg`} alt="" style={{ position: 'absolute', left: 0, top: -alto * 0.32, width: '100%' }} />
      <img src={`./dibujos/munecos/${rango}.svg`} alt={RANGOS[rango]} style={{ position: 'relative', display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  )
}

export function PantallaMuneco({ tuyo }: { tuyo: number | null }) {
  return (
    <div className="pantalla">
      <Cabecera titulo="Tu muñeco" />
      <div className="scroll" style={{ padding: '6px 12px 12px' }}>
        <div className="tit" style={{ fontSize: 21, fontWeight: 800, margin: '0 8px 10px', whiteSpace: 'nowrap' }}>Cuanto más mueves, más se hincha</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {RANGOS.map((n, i) => (
            <div key={n} style={{ borderRadius: 20, overflow: 'hidden', background: tuyo === i ? T.violeta : T.tarjeta }}>
              <Muneco rango={i} />
              <div style={{ padding: '6px 12px 8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span className="tit" style={{ fontSize: 18, fontWeight: 700 }}>{n}</span>
                  {tuyo === i && <b style={{ fontSize: 14 }}>Tú</b>}
                </div>
                <div style={{ fontSize: 14, color: tuyo === i ? '#fff' : T.flojo }}>{MUNECOS[i].sub}</div>
              </div>
            </div>
          ))}
        </div>
        {tuyo === null && <p className="flojo" style={{ fontSize: 14, margin: '12px 8px' }}>Entrena y verás cuál eres.</p>}
      </div>
    </div>
  )
}

// ---------- Progreso en un ejercicio (B11) ----------
const fechaLarga = (t: number) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
const fechaCorta = (t: number) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '')
const coma = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
const mismoDia = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

/** Texto corto de las series de un día: "20 kg: 5, 5" o "Sin peso: 13, 11" */
export function resumenSeries(series: Serie[], medida: string) {
  const s = series.filter(cuenta)
  if (!s.length) return 'Sin series hechas'
  if (medida === 'tiempo') return s.map((x) => `${x.segundos ?? 0} s`).join(', ')
  if (medida === 'cardio') return s.map((x) => `${x.minutos ?? 0} min`).join(', ')
  const kgs = [...new Set(s.map((x) => x.kg ?? 0))]
  if (kgs.length === 1) return `${kgs[0] ? `${coma(kgs[0])} kg` : 'Sin peso'}: ${s.map((x) => x.repes ?? 0).join(', ')}`
  return s.map((x) => `${coma(x.kg ?? 0)}×${x.repes ?? 0}`).join(', ')
}

/** Mejor valor de un día, en la escala del rango (o segundos/minutos si no da rango) */
function mejorValor(id: string, series: Serie[], pc: number) {
  const e = ej(id)
  let m = 0
  for (const s of series.filter(cuenta)) {
    const v = e.medida === 'tiempo' ? s.segundos ?? 0 : e.medida === 'cardio' ? s.minutos ?? 0
      : tipoDe(id) ? valorSerie(id, s.kg ?? 0, s.repes ?? 0, pc) : (s.kg ?? 0) * (1 + Math.min(s.repes ?? 0, 15) / 30)
    m = Math.max(m, v)
  }
  return m
}

/** Lo que dice la cabecera: "A una repe de Chad" o "Para Chad: 20 kg × 6" */
function cuantoFalta(id: string, r: Rango, mejor: Serie | undefined, pc: number) {
  const sig = r.rango < 7 ? { rango: r.rango + 1, nivel: 0 } : siguiente(r.puntos)
  if (!sig) return { sig, texto: 'Ya estás arriba del todo' }
  const t = tipoDe(id)
  const nombre = sig.nivel === 0 ? RANGOS[sig.rango] : nombreRango(sig)
  if (mejor && t) {
    for (let n = (mejor.repes ?? 0) + 1; n <= (mejor.repes ?? 0) + 3; n++) {
      const x = rangoSerie(id, mejor.kg ?? 0, n, pc)
      if (x && x.rango * 3 + x.nivel >= sig.rango * 3 + sig.nivel) {
        const d = n - (mejor.repes ?? 0)
        return { sig, texto: `A ${d === 1 ? 'una repe' : `${d} repes`} de ${nombre}` }
      }
    }
  }
  const p = pide(id, sig.rango, sig.nivel, pc, mejor?.repes || 10)
  return { sig, texto: p ? `Para ${nombre}: ${textoPide(p, t)}` : '' }
}

export function PantallaProgreso({ id }: { id: string }) {
  const sesiones = useSesiones()
  const activo = useActivo()
  const ajustes = useAjustes()
  const { ir } = useNav()
  const e = ej(id)
  const t = tipoDe(id)
  const r = rangoEjercicio(id, sesiones)
  const pc = ajustes.pesoCorporal || 80
  const dias = sesiones.filter((s) => s.ejercicios.some((x) => x.id === id)).sort((a, b) => a.inicio - b.inicio)

  // Mejor serie histórica (para "a una repe de...")
  let mejor: Serie | undefined, mejorP = -1
  for (const s of dias) for (const x of s.ejercicios) if (x.id === id) for (const q of x.series) {
    if (!cuenta(q)) continue
    const z = rangoSerie(id, q.kg ?? 0, q.repes ?? 0, s.pesoCorporal)
    const p = z ? z.rango * 3 + z.nivel + valorSerie(id, q.kg ?? 0, q.repes ?? 0, s.pesoCorporal) / 1e4 : -1
    if (p > mejorP) { mejorP = p; mejor = q }
  }
  const falta = r ? cuantoFalta(id, r, mejor, pc) : null

  // Barra: cuánto llevas del rango actual al siguiente
  let barra = 0
  if (r && falta?.sig) {
    const lo = umbral(id, r.rango, 0, pc) ?? 0, hi = umbral(id, falta.sig.rango, falta.sig.nivel, pc) ?? 1
    const v = mejor ? valorSerie(id, mejor.kg ?? 0, mejor.repes ?? 0, pc) : lo
    barra = Math.max(0.04, Math.min(1, (v - lo) / (hi - lo || 1)))
  } else if (r) barra = 1

  // Gráfica
  const puntos = dias.map((s) => ({ t: s.inicio, v: mejorValor(id, s.ejercicios.filter((x) => x.id === id).flatMap((x) => x.series), s.pesoCorporal) })).filter((p) => p.v > 0)
  const meta = falta?.sig && t ? umbral(id, falta.sig.rango, 0, pc) : null
  const meses = puntos.length > 1 ? Math.max(1, Math.round((puntos[puntos.length - 1].t - puntos[0].t) / (30 * 864e5))) : 0

  // Lista: cada día, y si subió de rango
  let antes = -1
  const filas = dias.map((s) => {
    const series = s.ejercicios.filter((x) => x.id === id).flatMap((x) => x.series)
    let mx = -1, mr: { rango: number; nivel: number } | null = null
    for (const q of series.filter(cuenta)) {
      const z = rangoSerie(id, q.kg ?? 0, q.repes ?? 0, s.pesoCorporal)
      if (z && z.rango * 3 + z.nivel > mx) { mx = z.rango * 3 + z.nivel; mr = z }
    }
    const sube = t && mr && mx > antes ? mr : null
    antes = Math.max(antes, mx)
    return { s, series, sube }
  }).reverse()
  const ahora = activo?.sesion.ejercicios.filter((x) => x.id === id).flatMap((x) => x.series)
  const pideSig = falta?.sig ? pide(id, falta.sig.rango, falta.sig.nivel, pc, mejor?.repes || 10) : null

  return (
    <div className="pantalla">
      <Cabecera titulo={e.nombre} />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        {r && (
          <section style={{ borderRadius: 26, background: COLOR_RANGO[r.rango].fondo, display: 'flex', alignItems: 'center', gap: 14, overflow: 'hidden' }}>
            <Cara rango={r.rango} t={136} radio={0} />
            <div style={{ flex: 1, paddingRight: 14 }}>
              <div className="tit" style={{ fontSize: 30, lineHeight: '34px', fontWeight: 800 }}>{nombreRango(r)}</div>
              <div style={{ margin: '10px 0 6px', height: 8, borderRadius: 4, background: '#0E2A52', overflow: 'hidden' }}>
                <div style={{ width: `${barra * 100}%`, height: '100%', background: '#fff' }} />
              </div>
              <div style={{ fontSize: 15, color: '#E8E0FF' }}>{falta?.texto}</div>
            </div>
          </section>
        )}
        <section className="tarjeta" style={{ marginTop: 8, padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <b style={{ fontSize: 17 }}>Tu mejor serie</b>
            {meses > 0 && <span className="flojo" style={{ fontSize: 14 }}>{meses === 1 ? '1 mes' : `${meses} meses`}</span>}
          </div>
          {puntos.length > 1 ? (
            <Grafica puntos={puntos.map((p) => p.v)} meta={meta} nombreMeta={falta?.sig ? RANGOS[falta.sig.rango] : ''} />
          ) : <div className="flojo" style={{ textAlign: 'center', padding: '36px 0', fontSize: 15 }}>Hazlo un par de veces y verás la línea</div>}
          {puntos.length > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: T.flojo }}>
              <span>{fechaCorta(puntos[0].t)}</span><span>{fechaCorta(puntos[puntos.length - 1].t)}</span>
            </div>
          )}
        </section>
        {(filas.length > 0 || ahora?.length) && (
          <>
            <h3 style={{ margin: '16px 8px 8px', fontSize: 18 }}>Lo que has hecho</h3>
            <div className="tarjeta" style={{ padding: '2px 16px' }}>
              {ahora && ahora.length > 0 && (
                <Fila titulo="Hoy" texto={resumenSeries(ahora, e.medida)} derecha="Entrenando" />
              )}
              {filas.slice(0, 12).map(({ s, series, sube }) => (
                <Fila key={s.id} titulo={mismoDia(s.inicio, Date.now()) ? 'Hoy' : fechaLarga(s.inicio)} texto={resumenSeries(series, e.medida)}
                  derecha={sube ? `Sube a ${nombreRango(sube)}` : ''} />
              ))}
            </div>
          </>
        )}
        {t && falta?.sig && pideSig && (
          <button className="tarjeta" onClick={() => ir({ p: 'quePide', id })} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginTop: 10, textAlign: 'left' }}>
            <Cara rango={falta.sig.rango} t={48} radio={12} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>Para ser {falta.sig.nivel === 0 ? RANGOS[falta.sig.rango] : nombreRango(falta.sig)}: {textoPide(pideSig, t)}</div>
              <div className="flojo" style={{ fontSize: 14 }}>Ver qué pide cada rango</div>
            </div>
            <span style={{ color: T.gris }}><IcFlecha /></span>
          </button>
        )}
      </div>
    </div>
  )
}

function Fila({ titulo, texto, derecha }: { titulo: string; texto: string; derecha: string }) {
  return (
    <div className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 64, padding: '8px 0' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{titulo}</div>
        <div className="flojo" style={{ fontSize: 14 }}>{texto}</div>
      </div>
      <span style={{ fontSize: 15, fontWeight: 600, color: T.violetaClaro, textAlign: 'right' }}>{derecha}</span>
    </div>
  )
}

function Grafica({ puntos, meta, nombreMeta }: { puntos: number[]; meta: number | null; nombreMeta: string }) {
  const W = 300, H = 120
  const vs = meta ? [...puntos, meta] : puntos
  const min = Math.min(...vs) * 0.97, max = Math.max(...vs) * 1.01, r = max - min || 1
  const y = (v: number) => H - 8 - ((v - min) / r) * (H - 26)
  const xy = puntos.map((v, i) => [(i / (puntos.length - 1)) * (W - 16) + 6, y(v)])
  const u = xy[xy.length - 1]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', margin: '8px 0', overflow: 'visible' }}>
      {meta && (
        <>
          <line x1="0" x2={W} y1={y(meta)} y2={y(meta)} stroke={T.violetaClaro} strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="2" y={y(meta) - 6} fill={T.texto} fontSize="12" fontFamily="Figtree">{nombreMeta}</text>
        </>
      )}
      <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke={T.violetaClaro} strokeWidth="3" strokeLinejoin="round" />
      <circle cx={u[0]} cy={u[1]} r="6" fill={T.violetaClaro} />
    </svg>
  )
}

// ---------- Qué pide cada rango (D6) ----------
const CON_TABLA = EJERCICIOS.filter((e) => tipoDe(e.id))

export function PantallaQuePide({ id: id0 }: { id?: string }) {
  const ajustes = useAjustes()
  const [id, setId] = useState(id0 && tipoDe(id0) ? id0 : CON_TABLA[0].id)
  const t = tipoDe(id)
  const [pc, setPc] = useState(Math.round(ajustes.pesoCorporal || 80))
  const [kg, setKg] = useState(t === 'kilos' ? 40 : 0)
  const [repes, setRepes] = useState(t === 'repes' ? 10 : 6)
  const r = rangoSerie(id, kg, repes, pc)
  const paso = t === 'kilos' ? salto(id) : 2.5
  const cambiar = (nuevo: string) => {
    setId(nuevo)
    const tt = tipoDe(nuevo)
    setKg(tt === 'kilos' ? 40 : 0); setRepes(tt === 'repes' ? 10 : 6)
  }
  const caja = (titulo: string, valor: string, menos: () => void, mas: () => void) => (
    <div className="tarjeta" style={{ flex: 1, padding: '8px 6px', borderRadius: 18, textAlign: 'center' }}>
      <div className="flojo" style={{ fontSize: 14 }}>{titulo}</div>
      <div className="tit" style={{ fontSize: 22, fontWeight: 800 }}>{valor}</div>
      <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
        <button className="boton" style={{ flex: 1, minHeight: 40, background: T.tarjeta2, fontSize: 20 }} onClick={menos} aria-label={`Menos ${titulo}`}>−</button>
        <button className="boton" style={{ flex: 1, minHeight: 40, background: T.tarjeta2, fontSize: 20 }} onClick={mas} aria-label={`Más ${titulo}`}>+</button>
      </div>
    </div>
  )
  return (
    <div className="pantalla">
      <Cabecera titulo="Qué pide cada rango" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <select className="entrada" value={id} onChange={(e) => cambiar(e.target.value)} style={{ width: '100%', fontSize: 17, fontWeight: 700 }}>
          {CON_TABLA.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          {caja('Tu peso', String(pc), () => setPc(Math.max(40, pc - 1)), () => setPc(Math.min(160, pc + 1)))}
          {t !== 'repes' && caja(t === 'kilos' ? 'Kilos' : 'Lastre', coma(kg), () => setKg(Math.max(0, kg - paso)), () => setKg(kg + paso))}
          {caja('Repes', String(repes), () => setRepes(Math.max(1, repes - 1)), () => setRepes(Math.min(50, repes + 1)))}
        </div>
        <section style={{ borderRadius: 24, background: r ? T.violeta : T.tarjeta, display: 'flex', alignItems: 'center', gap: 14, padding: 10, marginTop: 8 }}>
          {r ? <Cara rango={r.rango} t={84} radio={18} /> : <span style={{ width: 84, height: 84, borderRadius: 18, background: T.tarjeta2 }} />}
          <div>
            <div style={{ fontSize: 15 }}>Eso es</div>
            <div className="tit" style={{ fontSize: 32, fontWeight: 800 }}>{r ? nombreRango(r) : 'Sin rango'}</div>
          </div>
        </section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '14px 8px 6px' }}>
          <b style={{ fontSize: 17 }}>Dónde empieza</b>
          <span className="flojo" style={{ fontSize: 13 }}>{t === 'lastre' ? 'Peso solo en los dos de arriba' : t === 'kilos' ? `A ${repes} repes` : ''}</span>
        </div>
        {[...RANGOS.keys()].reverse().map((i) => {
          const p = pide(id, i, 0, pc, repes)
          const mio = r?.rango === i
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 8px', minHeight: 46, borderRadius: 14, marginBottom: 4, background: mio ? T.violeta : T.tarjeta }}>
              <Cara rango={i} t={36} radio={9} />
              <span style={{ flex: 1, fontSize: 17, fontWeight: 700 }}>{RANGOS[i]}</span>
              <b className="tit" style={{ fontSize: 17 }}>{i === 0 && t === 'kilos' ? 'Empiezas aquí' : p ? textoPide(p, t) : '—'}</b>
            </div>
          )
        })}
        <p className="flojo" style={{ fontSize: 13, margin: '10px 8px' }}>Tablas de hombres y aproximadas.</p>
      </div>
    </div>
  )
}
