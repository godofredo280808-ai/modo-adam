import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db, uid, type Carpeta, type EjPlan } from '../db'
import { anadirEjercicio, sustituir } from '../logica/activo'
import { EJERCICIOS, ej, MUSCULOS, mmss, normaliza, objetivoTexto } from '../logica/catalogo'
import { minutosDia, rangoEjercicio } from '../logica/progreso'
import { LETRAS, NOMBRES_DIA } from '../logica/semana'
import { useNav } from '../nav'
import { T } from '../tema'
import { Cabecera, Dibujo, useActivo, useSesiones } from '../ui/comun'
import { IcAjustes, IcBorrar, IcBuscar, IcCambiar, IcEnlace, IcMas } from '../ui/Iconos'
import { musculosDia } from './Entreno'

function Contador({ titulo, valor, menos, mas }: { titulo: string; valor: string; menos: () => void; mas: () => void }) {
  return (
    <div style={{ flex: 1 }}>
      <div className="flojo" style={{ fontSize: 14, textAlign: 'center', marginBottom: 6 }}>{titulo}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button className="boton-cuadro" style={{ background: T.tarjeta2, width: 42, height: 42, fontSize: 22 }} onClick={menos}>−</button>
        <span className="tit" style={{ flex: 1, textAlign: 'center', fontSize: 22, fontWeight: 700 }}>{valor}</span>
        <button className="boton-cuadro" style={{ background: T.tarjeta2, width: 42, height: 42, fontSize: 22 }} onClick={mas}>+</button>
      </div>
    </div>
  )
}

export const planTexto = (p: EjPlan) => {
  const m = ej(p.id).medida
  return m === 'cardio' ? `${p.minutos ?? 0} minutos` : `${objetivoTexto(m, p)}, descanso ${mmss(p.descanso)}`
}

// ---------- Editar un día (B4) ----------
export function PantallaEditarDia({ carpeta, dia }: { carpeta: number; dia: string }) {
  const c = useLiveQuery(() => db.carpetas.get(carpeta), [carpeta])
  const { ir, atras } = useNav()
  const [abierto, setAbierto] = useState<string>()
  if (!c) return <div className="pantalla" />
  const d = c.dias.find((x) => x.uid === dia)
  if (!d) return <div className="pantalla" />

  const guardar = (f: (c: Carpeta) => void) => {
    f(c)
    return db.carpetas.put(c)
  }
  const cambiarEj = (u: string, cambio: Partial<EjPlan>) =>
    guardar(() => { Object.assign(d.ejercicios.find((e) => e.uid === u)!, cambio) })
  const moverEj = (i: number, a: number) =>
    guardar(() => {
      if (a < 0 || a >= d.ejercicios.length) return
      const [x] = d.ejercicios.splice(i, 1)
      d.ejercicios.splice(a, 0, x)
    })
  const series = d.ejercicios.reduce((a, e) => a + (ej(e.id).medida === 'cardio' ? 0 : e.series), 0)

  return (
    <div className="pantalla">
      <Cabecera titulo={d.diaSemana !== undefined ? NOMBRES_DIA[d.diaSemana] : 'Día'} />
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <input value={d.nombre} onChange={(e) => guardar(() => { d.nombre = e.target.value })} maxLength={20} aria-label="Nombre del día"
          className="tit" style={{ margin: '14px 8px 0', background: 'none', border: 0, fontSize: 36, fontWeight: 800, width: 'calc(100% - 16px)', padding: 0 }} />
        <div className="flojo" style={{ margin: '2px 8px 10px', fontSize: 15 }}>
          {musculosDia(d)}, {series} series, unos {minutosDia(d)} min
        </div>
        <div style={{ display: 'flex', gap: 5, margin: '0 0 12px' }}>
          {LETRAS.map((l, i) => {
            const otro = c.dias.some((x) => x.uid !== d.uid && x.diaSemana === i)
            return (
              <button key={l} disabled={otro} onClick={() => guardar(() => { d.diaSemana = d.diaSemana === i ? undefined : i })} style={{
                flex: 1, height: 36, borderRadius: 11, fontWeight: 700, fontSize: 14,
                background: d.diaSemana === i ? T.violeta : T.tarjeta, opacity: otro ? 0.35 : 1,
              }}>{l}</button>
            )
          })}
        </div>

        {d.ejercicios.map((p, i) => {
          const e = ej(p.id)
          const open = abierto === p.uid
          const unido = p.superserie && d.ejercicios[i + 1]?.superserie === p.superserie
          return (
            <div key={p.uid} className="tarjeta" style={{
              padding: '4px 14px', marginBottom: unido ? 2 : 8,
              outline: open ? `2px solid ${T.violeta}` : 'none', outlineOffset: -2,
              borderBottomLeftRadius: unido ? 6 : 22, borderBottomRightRadius: unido ? 6 : 22,
            }}>
              <button onClick={() => setAbierto(open ? undefined : p.uid)} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 68, width: '100%', textAlign: 'left' }}>
                <Dibujo id={p.id} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{e.nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>{planTexto(p)}{p.superserie ? ' · superserie' : ''}</div>
                </div>
                <span style={{ color: T.flojo }}><IcAjustes /></span>
              </button>
              {open && (
                <div style={{ paddingBottom: 12 }}>
                  {e.medida === 'cardio' ? (
                    <div style={{ display: 'flex', gap: 12 }}>
                      <Contador titulo="Minutos" valor={String(p.minutos ?? 0)} menos={() => cambiarEj(p.uid, { minutos: Math.max(1, (p.minutos ?? 0) - 5) })} mas={() => cambiarEj(p.uid, { minutos: (p.minutos ?? 0) + 5 })} />
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <Contador titulo="Series" valor={String(p.series)} menos={() => cambiarEj(p.uid, { series: Math.max(1, p.series - 1) })} mas={() => cambiarEj(p.uid, { series: p.series + 1 })} />
                        {e.medida === 'tiempo'
                          ? <Contador titulo="Segundos" valor={String(p.segundos ?? 0)} menos={() => cambiarEj(p.uid, { segundos: Math.max(5, (p.segundos ?? 0) - 5) })} mas={() => cambiarEj(p.uid, { segundos: (p.segundos ?? 0) + 5 })} />
                          : <Contador titulo="Repes" valor={String(p.repes ?? 0)} menos={() => cambiarEj(p.uid, { repes: Math.max(1, (p.repes ?? 0) - 1) })} mas={() => cambiarEj(p.uid, { repes: (p.repes ?? 0) + 1 })} />}
                      </div>
                      <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                        <Contador titulo="Descanso" valor={mmss(p.descanso)} menos={() => cambiarEj(p.uid, { descanso: Math.max(0, p.descanso - 15) })} mas={() => cambiarEj(p.uid, { descanso: p.descanso + 15 })} />
                      </div>
                    </>
                  )}
                  <input value={p.nota ?? ''} onChange={(ev) => cambiarEj(p.uid, { nota: ev.target.value })} placeholder="Nota: asiento, agarre…" className="entrada" style={{ marginTop: 10, fontSize: 15 }} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button className="boton" style={{ flex: 1, minHeight: 46, fontSize: 15 }} onClick={() => moverEj(i, i - 1)} disabled={i === 0}>↑ Subir</button>
                    <button className="boton" style={{ flex: 1, minHeight: 46, fontSize: 15 }} onClick={() => moverEj(i, i + 1)} disabled={i === d.ejercicios.length - 1}>↓ Bajar</button>
                    <button className="boton" style={{ flex: 1.3, minHeight: 46, fontSize: 15, background: p.superserie ? T.violeta : T.tarjeta2 }} disabled={i === d.ejercicios.length - 1}
                      onClick={() => guardar(() => {
                        const sig = d.ejercicios[i + 1]
                        if (unido) { sig.superserie = undefined; if (!d.ejercicios[i - 1] || d.ejercicios[i - 1].superserie !== p.superserie) p.superserie = undefined; return }
                        const g = p.superserie ?? uid()
                        p.superserie = g
                        sig.superserie = g
                      })}><IcEnlace /> {unido ? 'Separar' : 'Superserie'}</button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button className="boton" style={{ flex: 1, minHeight: 46, fontSize: 15 }}
                      onClick={() => ir({ p: 'buscarEjercicio', modo: 'dia', carpeta, dia, indice: i })}><IcCambiar /> Sustituir</button>
                    <button className="boton" style={{ flex: 1, minHeight: 46, fontSize: 15 }}
                      onClick={() => guardar(() => { d.ejercicios.splice(i, 1) })}><IcBorrar /> Quitar</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
        <button className="boton" style={{ width: '100%', background: T.tarjeta, marginTop: 4 }} onClick={() => ir({ p: 'buscarEjercicio', modo: 'dia', carpeta, dia })}>
          <IcMas t={20} /> Añadir ejercicio
        </button>
        <button style={{ width: '100%', marginTop: 14, color: '#FF6B8B', fontWeight: 600, minHeight: 44 }} onClick={async () => {
          if (!confirm(`¿Quitar el día ${d.nombre} de la carpeta?`)) return
          await guardar(() => { c.dias = c.dias.filter((x) => x.uid !== d.uid) })
          atras()
        }}>Quitar este día</button>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} onClick={atras}>Guardar</button>
      </div>
    </div>
  )
}

// ---------- Buscar ejercicio (B5) y sustituir (B9) ----------
const FILTROS: { nombre: string; f: (id: string) => boolean }[] = [
  { nombre: 'Todos', f: () => true },
  ...[['Espalda', ['lat', 'tra', 'lum']], ['Pecho', ['pecA', 'pecB']], ['Hombro', ['delA', 'delL', 'delP']], ['Bíceps', ['bic']], ['Tríceps', ['tri']],
    ['Antebrazo', ['ant']], ['Abdomen', ['abd']], ['Glúteo', ['glu']], ['Cuádriceps', ['qua']], ['Femoral', ['ham']], ['Gemelo', ['gem']]]
    .map(([n, ms]) => ({ nombre: n as string, f: (id: string) => ej(id).principal.some((m) => (ms as string[]).includes(m)) })),
  { nombre: 'Por tiempo', f: (id) => ej(id).medida === 'tiempo' },
  { nombre: 'Cardio', f: (id) => ej(id).medida === 'cardio' },
  { nombre: 'Con poco material', f: (id) => ej(id).material.includes('poco material') },
  { nombre: 'Sin material', f: (id) => ej(id).material.includes('sin material') },
]

export function PantallaBuscarEjercicio({ modo, carpeta, dia, indice }: { modo: 'dia' | 'activo' | 'sustituir'; carpeta?: number; dia?: string; indice?: number }) {
  const { atras } = useNav()
  const sesiones = useSesiones()
  const activo = useActivo()
  const c = useLiveQuery(() => (carpeta ? db.carpetas.get(carpeta) : undefined), [carpeta])
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState(0)
  const [soloHoy, setSoloHoy] = useState(true)
  const [buscarOtro, setBuscarOtro] = useState(false)

  // Ejercicio que se va a cambiar (en una rutina o en el entreno en marcha)
  const diaObj = c?.dias.find((x) => x.uid === dia)
  const viejoId = modo === 'sustituir' ? activo?.sesion.ejercicios[indice ?? 0]?.id : indice !== undefined ? diaObj?.ejercicios[indice]?.id : undefined

  const elegir = async (id: string) => {
    if (modo === 'activo') await anadirEjercicio(id)
    else if (modo === 'sustituir') await sustituir(indice ?? 0, id, !soloHoy)
    else if (c && diaObj) {
      const m = ej(id).medida
      if (indice !== undefined) {
        const p = diaObj.ejercicios[indice]
        p.id = id
        if (m === 'tiempo') p.segundos ??= 60
        if (m === 'cardio') p.minutos ??= 15
        if (m === 'kilos_repes' || m === 'repes') p.repes ??= 10
      } else
        diaObj.ejercicios.push({
          uid: uid(), id, series: m === 'cardio' ? 1 : 3, descanso: m === 'cardio' ? 0 : 90,
          repes: m === 'kilos_repes' || m === 'repes' ? 10 : undefined,
          segundos: m === 'tiempo' ? 60 : undefined, minutos: m === 'cardio' ? 15 : undefined,
        })
      await db.carpetas.put(c)
    }
    atras()
  }

  const nq = normaliza(q)
  const lista = EJERCICIOS.filter((e) => e.id !== viejoId && FILTROS[filtro].f(e.id) &&
    (!nq || normaliza(`${e.nombre} ${e.grupo} ${e.principal.map((m) => MUSCULOS[m]).join(' ')}`).includes(nq)))

  // Sustituir: primero los que trabajan lo mismo
  if (viejoId && !buscarOtro) {
    const v = ej(viejoId)
    const parecidos = EJERCICIOS.filter((e) => e.id !== viejoId && e.principal.some((m) => v.principal.includes(m)))
      .sort((a, b) => (rangoEjercicio(b.id, sesiones)?.puntos ?? -1) - (rangoEjercicio(a.id, sesiones)?.puntos ?? -1))
      .slice(0, 6)
    return (
      <div className="pantalla">
        <Cabecera titulo="Sustituir" />
        <div className="scroll" style={{ padding: '12px 12px' }}>
          <section style={{ borderRadius: 26, background: '#2B2170', display: 'flex', alignItems: 'center', gap: 14, overflow: 'hidden', minHeight: 130 }}>
            <img src={`./${v.dibujo}`} alt="" style={{ height: 130 }} />
            <div><div style={{ fontSize: 15, color: T.flojo }}>En vez de</div><div className="tit" style={{ fontSize: 27, fontWeight: 800, lineHeight: '32px' }}>{v.nombre}</div></div>
          </section>
          <h3 style={{ margin: '16px 8px 0', fontSize: 19 }}>Trabajan lo mismo</h3>
          <div className="flojo" style={{ margin: '0 8px 10px', fontSize: 14 }}>Primero en los que tienes más rango</div>
          <div className="tarjeta" style={{ padding: '2px 14px' }}>
            {parecidos.map((e) => (
              <div key={e.id} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 82 }}>
                <Dibujo id={e.id} t={58} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{e.nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>{e.grupo}</div>
                </div>
                <button className="boton" style={{ minHeight: 46, fontSize: 16 }} onClick={() => elegir(e.id)}>Poner</button>
              </div>
            ))}
          </div>
          <button className="boton" style={{ width: '100%', marginTop: 10, background: T.tarjeta }} onClick={() => setBuscarOtro(true)}><IcBuscar /> Buscar otro</button>
          {modo === 'sustituir' && activo?.sesion.carpetaId && (
            <label className="tarjeta" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', marginTop: 10, fontSize: 17 }}>
              Cambiarlo solo por hoy
              <Interruptor on={soloHoy} onChange={setSoloHoy} />
            </label>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="pantalla">
      <Cabecera titulo="Ejercicios" onAtras={viejoId ? () => setBuscarOtro(false) : undefined} />
      <div style={{ padding: '12px 12px 0', flex: 'none' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.tarjeta, borderRadius: 16, padding: '0 14px', minHeight: 52 }}>
          <span style={{ color: T.flojo }}><IcBuscar /></span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca un ejercicio o un músculo"
            style={{ flex: 1, background: 'none', border: 0, fontSize: 17, minHeight: 50, outline: 'none' }} />
        </label>
      </div>
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {FILTROS.map((f, i) => (
            <button key={f.nombre} onClick={() => setFiltro(i)} style={{
              padding: '0 12px', minHeight: 42, borderRadius: 14, fontSize: 15, fontWeight: 600,
              background: filtro === i ? T.texto : T.tarjeta, color: filtro === i ? T.fondo : T.texto,
            }}>{f.nombre}</button>
          ))}
        </div>
        <div className="flojo" style={{ margin: '12px 8px 4px', fontSize: 14 }}>{lista.length} ejercicios</div>
        {lista.map((e) => (
          <button key={e.id} className="fila-sep" onClick={() => elegir(e.id)} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 78, width: '100%', textAlign: 'left', padding: '0 8px' }}>
            <Dibujo id={e.id} t={62} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{e.nombre}</div>
              <div className="flojo" style={{ fontSize: 14 }}>{e.grupo}{e.medida === 'tiempo' ? ' · por tiempo' : ''}</div>
            </div>
            <span className="boton-cuadro" style={{ background: T.tarjeta2 }}><IcMas t={20} /></span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Interruptor({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} style={{
      width: 58, height: 34, borderRadius: 17, background: on ? T.violeta : T.tarjeta2, position: 'relative', flex: 'none',
    }}>
      <span style={{ position: 'absolute', top: 4, left: on ? 28 : 4, width: 26, height: 26, borderRadius: 13, background: '#fff', transition: 'left .15s' }} />
    </button>
  )
}

