import { useState } from 'react'
import PASOS from '../datos/pasos.json'
import type { Serie, Sesion } from '../db'
import { anadirEjercicio } from '../logica/activo'
import { EJERCICIOS, ej, GRUPOS, MUSCULOS } from '../logica/catalogo'
import { cuenta, faltaParaSubir, nombreRango, rangoEjercicio, rangoGeneral, rangoGrupo, rangosMusculos, type Rango } from '../logica/progreso'
import { RANGOS } from '../logica/rangos'
import { useNav } from '../nav'
import { COLOR_RANGO, T } from '../tema'
import { BarraPestanas, Cabecera, Cara, Titulo, useActivo, useAjustes, useSesiones } from '../ui/comun'
import { IcFlecha, IcGirar } from '../ui/Iconos'
import { MapaCuerpo } from '../ui/Mapa'
import { resumenSeries } from './Progreso'
import { pide, siguiente, textoPide, tipoDe } from '../logica/requisitos'

/** Mejor serie (más valor) de unas sesiones */
function mejorSerie(ss: Sesion[], id: string): Serie | undefined {
  let m: Serie | undefined, mv = -1
  for (const s of ss) for (const x of s.ejercicios) if (x.id === id) for (const q of x.series) {
    if (!cuenta(q)) continue
    const v = (q.segundos ?? 0) + (q.minutos ?? 0) + (q.kg ?? 0) * (1 + Math.min(q.repes ?? 0, 15) / 30) + (q.repes ?? 0) / 100
    if (v > mv) { mv = v; m = q }
  }
  return m
}
const fmtSerie = (q: Serie | undefined, medida: string) => !q ? '—'
  : medida === 'tiempo' ? `${q.segundos ?? 0} s` : medida === 'cardio' ? `${q.minutos ?? 0} min`
    : q.kg ? `${String(q.kg).replace('.', ',')} × ${q.repes ?? 0}` : `${q.repes ?? 0} repes`

const colorDe = (r: Rango | null) => (r ? COLOR_RANGO[r.rango].base : '#3A3770')

export function PantallaRangos() {
  const sesiones = useSesiones()
  const ajustes = useAjustes()
  const { ir } = useNav()
  const [lado, setLado] = useState<'frente' | 'espalda'>('frente')
  const todos = rangosMusculos(sesiones)
  const general = rangoGeneral(todos)
  const colores = Object.fromEntries(Object.entries(todos).map(([m, r]) => [m, colorDe(r)]))
  const c = COLOR_RANGO[general?.rango ?? 0]

  return (
    <div className="pantalla">
      <Titulo derecha={<button className="boton" style={{ minHeight: 46, fontSize: 15, background: T.tarjeta }} onClick={() => ir({ p: 'todosRangos' })}>Ver todos</button>}>Rangos</Titulo>
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        {ajustes.sexo === 'mujer' && (
          <div className="tarjeta" style={{ padding: '12px 16px', marginBottom: 10, color: '#FFD45C', fontSize: 15 }}>
            Aún no hay tabla de rangos para mujeres. Lo que ves sale de la tabla de hombres y no vale para ti; llegará pronto.
          </div>
        )}
        <section style={{ borderRadius: 26, background: c.fondo, display: 'flex', alignItems: 'center', gap: 14, overflow: 'hidden' }}>
          <Cara rango={general?.rango ?? 0} t={150} radio={0} />
          <div style={{ flex: 1, paddingRight: 14 }}>
            <div style={{ fontSize: 15, color: '#D5E7FF' }}>Tu rango general</div>
            <div className="tit" style={{ fontSize: 27, lineHeight: '32px', marginTop: 4, fontWeight: 800 }}>{general ? nombreRango(general) : 'Sin rango'}</div>
            {general ? (
              <>
                <div style={{ margin: '10px 0 6px', height: 8, borderRadius: 4, background: '#0E2A52', overflow: 'hidden' }}>
                  <div style={{ width: `${100 - faltaParaSubir(general.puntos)}%`, height: '100%', background: '#fff' }} />
                </div>
                <div style={{ fontSize: 15, color: '#D5E7FF' }}>A {faltaParaSubir(general.puntos)} puntos de subir</div>
              </>
            ) : <div style={{ fontSize: 15, color: '#D5E7FF', marginTop: 6 }}>Entrena y aparecerá aquí</div>}
          </div>
        </section>
        <section className="tarjeta" style={{ marginTop: 10, padding: '12px 14px 12px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MapaCuerpo lado={lado} colores={colores} alto={330} rango={general?.rango} piel={general ? COLOR_RANGO[general.rango].base : undefined} />
            <div style={{ flex: 1 }}>
              {GRUPOS[lado].map((g) => {
                const r = rangoGrupo(g.musculos, todos)
                return (
                  <button key={g.nombre} className="fila-sep" onClick={() => ir({ p: 'musculo', grupo: g.nombre })}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 60, width: '100%', textAlign: 'left' }}>
                    {r ? <Cara rango={r.rango} t={40} radio={10} /> : <span style={{ width: 40, height: 40, borderRadius: 10, background: T.tarjeta2 }} />}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{g.nombre}</div>
                      <div className="flojo" style={{ fontSize: 14 }}>{r ? nombreRango(r) : 'Sin rango'}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 10, paddingLeft: 6 }}>
            <button className="boton violeta" style={{ flex: 1.2 }} onClick={() => setLado(lado === 'frente' ? 'espalda' : 'frente')}><IcGirar /> Girar</button>
            <button className="boton" style={{ flex: 1, background: T.tarjeta2 }} onClick={() => ir({ p: 'muneco' })}>Tu muñeco</button>
          </div>
        </section>
      </div>
      <BarraPestanas />
    </div>
  )
}

// ---------- Rango de un grupo de músculos (D3) ----------
export function PantallaMusculo({ grupo }: { grupo: string }) {
  const sesiones = useSesiones()
  const { ir } = useNav()
  const g = [...GRUPOS.frente, ...GRUPOS.espalda].find((x) => x.nombre === grupo)!
  const todos = rangosMusculos(sesiones)
  const r = rangoGrupo(g.musculos, todos)
  const ejs = EJERCICIOS.filter((e) => e.principal.some((m) => g.musculos.includes(m)))
  const colores = Object.fromEntries(g.musculos.map((m) => [m, T.trabaja]))
  const lado = GRUPOS.frente.includes(g) ? 'frente' : 'espalda'
  return (
    <div className="pantalla">
      <Cabecera titulo={grupo} />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <section style={{ borderRadius: 26, background: COLOR_RANGO[r?.rango ?? 0].fondo, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px' }}>
          <MapaCuerpo lado={lado} colores={colores} alto={170} />
          <div>
            <div style={{ fontSize: 15, color: '#D5E7FF' }}>Tu {grupo.toLowerCase()}</div>
            <div className="tit" style={{ fontSize: 30, fontWeight: 800 }}>{r ? nombreRango(r) : 'Sin rango'}</div>
            <div style={{ fontSize: 14, color: '#D5E7FF' }}>{g.musculos.map((m) => MUSCULOS[m]).join(', ')}</div>
          </div>
        </section>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>Ejercicios que lo trabajan</h3>
        <div className="tarjeta" style={{ padding: '2px 14px' }}>
          {ejs.map((e) => {
            const re = rangoEjercicio(e.id, sesiones)
            return (
              <button key={e.id} className="fila-sep" onClick={() => ir({ p: 'fichaEjercicio', id: e.id })} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 66, width: '100%', textAlign: 'left' }}>
                <img src={`./${e.dibujo}`} alt="" style={{ width: 50, height: 50, borderRadius: 15, background: '#2B2170' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{e.nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>{re ? nombreRango(re) : e.rango === 'sin_tabla' || e.medida === 'tiempo' ? 'Aún no da rango' : 'Sin hacer'}</div>
                </div>
                {re && <Cara rango={re.rango} t={36} radio={10} />}
                <span style={{ color: T.gris }}><IcFlecha /></span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---------- Todos los rangos y qué pide cada uno (D4/D6) ----------
export function PantallaTodosRangos() {
  const sesiones = useSesiones()
  const general = rangoGeneral(rangosMusculos(sesiones))
  return (
    <div className="pantalla">
      <Cabecera titulo="Todos los rangos" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        {RANGOS.map((n, i) => {
          const c = COLOR_RANGO[i]
          const tuyo = general?.rango === i
          return (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 10, borderRadius: 20, marginBottom: 8, background: c.fondo, outline: tuyo ? '3px solid #fff' : 'none', outlineOffset: -3 }}>
              <Cara rango={i} t={64} radio={16} />
              <div style={{ flex: 1 }}>
                <div className="tit" style={{ fontSize: 22, fontWeight: 800 }}>{n}</div>
                <div style={{ fontSize: 14, color: c.luz }}>{tuyo ? 'Aquí estás tú' : `Niveles I, II y III`}</div>
              </div>
            </div>
          )
        })}
        <p className="flojo" style={{ fontSize: 14, margin: '8px' }}>
          Cada ejercicio da rango según tu mejor serie y tu peso de ese día. Un rango ganado no baja. Las tablas son de hombres y aproximadas.
        </p>
      </div>
    </div>
  )
}

// ---------- Ficha de ejercicio (B6/B11) ----------
export function PantallaFicha({ id }: { id: string }) {
  const sesiones = useSesiones()
  const activo = useActivo()
  const ajustes = useAjustes()
  const { atras, ir } = useNav()
  const e = ej(id)
  const r = rangoEjercicio(id, sesiones)
  const veces = sesiones.filter((s) => s.ejercicios.some((x) => x.id === id)).length
  const colores = Object.fromEntries([...e.principal.map((m) => [m, T.trabaja]), ...e.ayuda.map((m) => [m, T.ayuda])])
  const espalda = e.principal.some((m) => ['lat', 'tra', 'lum', 'delP', 'glu', 'ham', 'tri'].includes(m))
  const sig = r ? siguiente(r.puntos) : null
  const ultima = sesiones.filter((s) => s.ejercicios.some((x) => x.id === id)).sort((a, b) => b.inicio - a.inicio)[0]
  const repesHab = ultima?.ejercicios.find((x) => x.id === id)?.series.filter(cuenta).reduce((m, q) => Math.max(m, q.repes ?? 0), 0) || 10
  const pideSig = sig ? pide(id, sig.rango, sig.nivel, ajustes.pesoCorporal || 80, repesHab) : null
  return (
    <div className="pantalla">
      <Cabecera titulo="Ejercicio" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <section style={{ borderRadius: 26, background: '#2B2170', display: 'flex', overflow: 'hidden', height: 236 }}>
          <img src={`./${e.dibujo}`} alt="" style={{ height: '100%', flex: 1, objectFit: 'contain' }} />
          <div style={{ background: '#211A5C', display: 'flex', alignItems: 'center', padding: '0 6px' }}>
            <MapaCuerpo lado={espalda ? 'espalda' : 'frente'} colores={colores} alto={210} />
          </div>
        </section>
        <h1 className="tit" style={{ margin: '12px 8px 10px', fontSize: 32, fontWeight: 800 }}>{e.nombre}</h1>
        <div className="tarjeta" style={{ display: 'flex', gap: 12, padding: '12px 16px' }}>
          <div style={{ flex: 1 }}><b style={{ fontSize: 15 }}><span style={{ color: T.trabaja }}>●</span> Trabaja</b><div className="flojo" style={{ fontSize: 15 }}>{e.principal.map((m) => MUSCULOS[m]).join(', ')}</div></div>
          <div style={{ flex: 1 }}><b style={{ fontSize: 15 }}><span style={{ color: T.ayuda }}>●</span> Ayuda</b><div className="flojo" style={{ fontSize: 15 }}>{e.ayuda.map((m) => MUSCULOS[m]).join(', ') || '—'}</div></div>
        </div>
        <button className="tarjeta" onClick={() => ir({ p: 'progreso', id })} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginTop: 8, textAlign: 'left' }}>
          {r ? <Cara rango={r.rango} t={60} radio={14} /> : <span style={{ width: 60, height: 60, borderRadius: 14, background: T.tarjeta2, flex: 'none' }} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{r ? nombreRango(r) : e.medida === 'cardio' ? 'El cardio no da rango' : e.rango === 'sin_tabla' || e.medida === 'tiempo' ? 'Aún no da rango' : 'Sin rango todavía'}</div>
            {r && sig && pideSig ? (
              <>
                <div style={{ margin: '6px 0 4px', height: 8, borderRadius: 4, background: T.tarjeta2, overflow: 'hidden' }}>
                  <div style={{ width: `${((r.puntos % 3) + 1) / 3 * 100 - 12}%`, height: '100%', background: T.violeta }} />
                </div>
                <div className="flojo" style={{ fontSize: 14 }}>Con {textoPide(pideSig, tipoDe(id)).replace('+', '')} subes a {nombreRango(sig)}</div>
              </>
            ) : <div className="flojo" style={{ fontSize: 14 }}>{veces ? 'Ver tu progreso' : 'Hazlo y lo verás aquí'}</div>}
          </div>
          <span style={{ color: T.gris }}><IcFlecha /></span>
        </button>
        {e.medida !== 'cardio' && (
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {[['Mejor serie', fmtSerie(mejorSerie(sesiones.filter((s) => s.ejercicios.some((x) => x.id === id)), id), e.medida)], ['Última', fmtSerie(mejorSerie(ultima ? [ultima] : [], id), e.medida)], ['Veces', String(veces)]].map(([a, b]) => (
              <div key={a} className="tarjeta" style={{ flex: 1, padding: '10px 14px', borderRadius: 18 }}>
                <div className="flojo" style={{ fontSize: 14 }}>{a}</div><div className="tit" style={{ fontSize: 20, fontWeight: 700 }}>{b}</div>
              </div>
            ))}
          </div>
        )}
        {(PASOS as Record<string, string[]>)[id] && (
          <ol style={{ listStyle: 'none', margin: '14px 8px 0', padding: 0 }}>
            {(PASOS as Record<string, string[]>)[id].map((t, i) => (
              <li key={i} style={{ display: 'flex', gap: 14, fontSize: 16, lineHeight: '22px', marginBottom: 8 }}>
                <span className="tit" style={{ color: T.violetaClaro, fontWeight: 800, fontSize: 18 }}>{i + 1}</span><span>{t}</span>
              </li>
            ))}
          </ol>
        )}
        <Historial id={id} />
      </div>
      {activo && !activo.sesion.ejercicios.some((x) => x.id === id) && (
        <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
          <button className="boton violeta" style={{ width: '100%' }} onClick={async () => { await anadirEjercicio(id); atras() }}>Añadir al entreno de hoy</button>
        </div>
      )}
    </div>
  )
}

function Historial({ id }: { id: string }) {
  const sesiones = useSesiones()
  const filas = sesiones.filter((s) => s.ejercicios.some((x) => x.id === id)).slice(-8).reverse()
  if (!filas.length) return null
  const m = ej(id).medida
  return (
    <>
      <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>Últimas veces</h3>
      <div className="tarjeta" style={{ padding: '2px 16px' }}>
        {filas.map((s) => {
          const x = s.ejercicios.find((q) => q.id === id)!
          const txt = resumenSeries(x.series, m)
          return (
            <div key={s.id} className="fila-sep" style={{ padding: '10px 0' }}>
              <div className="flojo" style={{ fontSize: 13 }}>{new Date(s.inicio).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</div>
              <div className="tit" style={{ fontSize: 16, fontWeight: 600 }}>{txt}</div>
            </div>
          )
        })}
      </div>
    </>
  )
}
