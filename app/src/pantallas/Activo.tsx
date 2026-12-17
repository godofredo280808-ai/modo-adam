import { useEffect, useRef, useState } from 'react'
import type { EjSesion, Serie } from '../db'
import * as A from '../logica/activo'
import { prepararSonido, avisar } from '../logica/aviso'
import { ej, mmss, objetivoTexto } from '../logica/catalogo'
import { KILOS } from '../logica/rangos'
import { discos, nombreRango, rangoDeSerie, rangoEjercicio, records, sugerencia, ultimaVez } from '../logica/progreso'
import { useNav } from '../nav'
import { T } from '../tema'
import { Cara, Dibujo, Hoja, Insignia, Opcion, useActivo, useAhora, useSesiones } from '../ui/comun'
import { IcArrastrar, IcAtras, IcCambiar, IcCheck, IcFlecha, IcMas, IcPuntos } from '../ui/Iconos'

const fmt = (n?: number) => (n === undefined || n === null || Number.isNaN(n) ? '' : String(n).replace('.', ','))
const num = (t: string) => {
  const v = parseFloat(t.replace(',', '.'))
  return Number.isFinite(v) ? v : undefined
}
const LETRA_TIPO: Record<Serie['tipo'], string> = { normal: '', calentamiento: 'C', fallo: 'F', drop: 'D' }
const anterior = (s: Serie | undefined, medida: string) => {
  if (!s) return '—'
  if (medida === 'tiempo') return `${s.segundos ?? 0} s`
  if (medida === 'cardio') return `${s.minutos ?? 0} min`
  if (medida === 'repes') return s.kg ? `+${fmt(s.kg)} × ${s.repes}` : `${s.repes ?? 0} repes`
  return `${fmt(s.kg ?? 0)} × ${s.repes ?? 0}`
}

export function PantallaActivo() {
  const activo = useActivo()
  const sesiones = useSesiones()
  const ahora = useAhora(250)
  const { ir, atras } = useNav()
  const [menuEj, setMenuEj] = useState<number>()
  const [menuSerie, setMenuSerie] = useState<{ e: number; s: number }>()
  const [mover, setMover] = useState(false)
  const avisado = useRef<number | undefined>(undefined)

  // Avisos: fin del descanso y fin de una serie por tiempo (se calcula con la hora, sigue bien con el móvil bloqueado)
  useEffect(() => {
    if (!activo) return
    if (activo.descansoFin && ahora >= activo.descansoFin && avisado.current !== activo.descansoFin) {
      avisado.current = activo.descansoFin
      void avisar()
      void A.saltarDescanso()
    }
    if (activo.cuenta && ahora >= activo.cuenta.fin && avisado.current !== activo.cuenta.fin) {
      avisado.current = activo.cuenta.fin
      void avisar()
      void A.terminarCuenta()
    }
  }, [ahora, activo])

  if (!activo) return <div className="pantalla" />
  const { sesion, actual } = activo
  const x = sesion.ejercicios[actual]
  const toque = (f: () => unknown) => () => { prepararSonido(); void f() }

  return (
    <div className="pantalla">
      <header style={{ margin: '20px 14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 'none' }}>
        <button className="boton-cuadro" aria-label="Minimizar" onClick={atras}><IcAtras /></button>
        <div style={{ textAlign: 'center' }}>
          <div className="tit" style={{ fontSize: 24, lineHeight: '26px', fontWeight: 700 }}>{mmss((ahora - sesion.inicio) / 1000)}</div>
          <div className="flojo" style={{ fontSize: 14 }}>{sesion.nombre}</div>
        </div>
        <button className="boton violeta" style={{ minHeight: 46, borderRadius: 16, fontSize: 16 }} onClick={() => ir({ p: 'finalizar' })}>Finalizar</button>
      </header>
      <section style={{ margin: '12px 14px 0', display: 'flex', gap: 5, flex: 'none' }}>
        {sesion.ejercicios.map((e) => {
          const p = e.series.filter((s) => s.hecha).length / e.series.length
          return (
            <div key={e.uid} style={{ flex: 1, height: 7, borderRadius: 3, background: T.tarjeta2, overflow: 'hidden' }}>
              <div style={{ width: `${p * 100}%`, height: '100%', background: T.violetaClaro }} />
            </div>
          )
        })}
      </section>

      <section className="scroll" style={{ marginTop: 10, padding: '0 12px 8px' }}>
        {x ? (
          <TarjetaEjercicio key={x.uid} x={x} e={actual} sesiones={sesiones} pesoCorporal={sesion.pesoCorporal}
            onMenu={() => setMenuEj(actual)} onMenuSerie={(s) => setMenuSerie({ e: actual, s })}
            onSustituir={() => ir({ p: 'buscarEjercicio', modo: 'sustituir', indice: actual })}
            onFicha={() => ir({ p: 'fichaEjercicio', id: x.id })} toque={toque} />
        ) : (
          <div className="tarjeta flojo" style={{ padding: 24, textAlign: 'center' }}>Añade tu primer ejercicio</div>
        )}

        <div className="tarjeta" style={{ padding: '2px 14px', marginTop: 8 }}>
          {sesion.ejercicios.map((e, i) => i === actual ? null : (
            <div key={e.uid} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 66 }}>
              <button aria-label="Mover" onClick={() => setMover(true)} style={{ color: T.gris }}><IcArrastrar /></button>
              <button onClick={() => A.irA(i)} style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, textAlign: 'left' }}>
                <Dibujo id={e.id} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 600, opacity: e.series.every((s) => s.hecha) ? 0.5 : 1 }}>{ej(e.id).nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>
                    {e.series.every((s) => s.hecha) ? 'Hecho' : resumenEj(e)}{e.superserie ? ' · superserie' : ''}
                  </div>
                </div>
                <span style={{ color: T.gris }}>{e.series.every((s) => s.hecha) ? <IcCheck /> : <IcFlecha />}</span>
              </button>
            </div>
          ))}
          <button onClick={() => ir({ p: 'buscarEjercicio', modo: 'activo' })} className="fila-sep"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 58, width: '100%', fontWeight: 700 }}>
            <IcMas t={20} /> Añadir ejercicio
          </button>
        </div>
        <div style={{ height: activo.descansoFin ? 90 : 10 }} />
      </section>

      {activo.descansoFin && activo.descansoFin > ahora && (
        <BarraDescanso fin={activo.descansoFin} total={activo.descansoTotal ?? 90} ahora={ahora} />
      )}
      {activo.cuenta && <CuentaAtras fin={activo.cuenta.fin} total={(sesion.ejercicios[activo.cuenta.ej]?.series[activo.cuenta.serie]?.segundos ?? 60)} ahora={ahora} />}

      {menuEj !== undefined && sesion.ejercicios[menuEj] && (
        <MenuEjercicio i={menuEj} x={sesion.ejercicios[menuEj]} hayOtro={menuEj < sesion.ejercicios.length - 1}
          onCerrar={() => setMenuEj(undefined)} onMover={() => { setMenuEj(undefined); setMover(true) }} />
      )}
      {menuSerie && (
        <Hoja onCerrar={() => setMenuSerie(undefined)}>
          <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px' }}>Serie {menuSerie.s + 1}</div>
          {([['normal', 'Normal', 'Cuenta para rangos y kilos'], ['calentamiento', 'Calentamiento', 'No cuenta para rangos ni kilos'],
            ['fallo', 'Al fallo', 'Hasta no poder más'], ['drop', 'Drop set', 'Bajas el peso sin descansar']] as const).map(([t, n, s]) => (
            <Opcion key={t} titulo={n} sub={s} activa={sesion.ejercicios[menuSerie.e].series[menuSerie.s].tipo === t}
              onClick={() => { void A.tipoSerie(menuSerie.e, menuSerie.s, t); setMenuSerie(undefined) }} />
          ))}
        </Hoja>
      )}
      {mover && <Mover onCerrar={() => setMover(false)} lista={sesion.ejercicios} />}
    </div>
  )
}

const resumenEj = (e: EjSesion) => {
  const m = ej(e.id).medida
  const base = m === 'cardio' ? `${e.objetivo.minutos ?? e.series[0]?.minutos ?? 0} minutos` : objetivoTexto(m, { series: e.series.length, ...e.objetivo })
  return m === 'cardio' ? base : `${base}, descanso ${mmss(e.descanso)}`
}

function TarjetaEjercicio({ x, e, sesiones, pesoCorporal, onMenu, onMenuSerie, onSustituir, onFicha, toque }: {
  x: EjSesion; e: number; sesiones: ReturnType<typeof useSesiones>; pesoCorporal: number
  onMenu: () => void; onMenuSerie: (s: number) => void; onSustituir: () => void; onFicha: () => void; toque: (f: () => unknown) => () => void
}) {
  const info = ej(x.id)
  const m = info.medida
  const rango = rangoEjercicio(x.id, sesiones)
  const previa = ultimaVez(x.id, sesiones)?.series.filter((s) => s.tipo !== 'calentamiento')
  const rec = records(x.id, sesiones)
  const sube = sugerencia(x.id, sesiones)
  const col2 = m === 'kilos_repes' ? 'Kilos' : m === 'cardio' ? 'Minutos' : 'Lastre'
  const col3 = m === 'tiempo' ? 'Segundos' : m === 'cardio' ? 'Km' : 'Repes'

  // Mejor rango que darían las series de hoy
  const hoy = x.series.filter((s) => s.hecha && s.tipo !== 'calentamiento').map((s) => rangoDeSerie(x.id, s, pesoCorporal)).filter(Boolean) as { rango: number; nivel: number }[]
  const mejorHoy = hoy.sort((a, b) => b.rango * 3 + b.nivel - (a.rango * 3 + a.nivel))[0]
  const subeRango = mejorHoy && (!rango || mejorHoy.rango * 3 + mejorHoy.nivel > rango.puntos)

  return (
    <div className="tarjeta" style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onFicha} aria-label="Ver cómo se hace"><Dibujo id={x.id} t={112} radio={18} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tit" style={{ fontSize: 24, lineHeight: '28px', fontWeight: 700 }}>{info.nombre}</div>
          <button onClick={onFicha} style={{ marginTop: 6 }}>
            {info.rango === 'cardio' || m === 'tiempo' || info.rango === 'sin_tabla'
              ? <Insignia r={null} sin={m === 'cardio' ? 'Cardio' : 'Sin rango aún'} />
              : <Insignia r={rango} />}
          </button>
        </div>
        <div style={{ alignSelf: 'flex-start', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button className="boton-cuadro" style={{ background: T.tarjeta2 }} aria-label="Sustituir ejercicio" onClick={onSustituir}><IcCambiar /></button>
          <button className="boton-cuadro" style={{ background: T.tarjeta2 }} aria-label="Más opciones" onClick={onMenu}><IcPuntos /></button>
        </div>
      </div>
      {x.nota && <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 12, background: T.tarjeta2, fontSize: 14 }}>📝 {x.nota}</div>}
      {sube && <div style={{ marginTop: 8, fontSize: 14, color: T.violetaClaro, fontWeight: 600 }}>La última vez lo completaste: prueba con {fmt(sube)} kg</div>}
      {subeRango && <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: '#9AE3FF' }}><Cara rango={mejorHoy.rango} t={24} radio={7} />¡Hoy subes a {nombreRango(mejorHoy)}!</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '30px 1fr 72px 72px 46px', gap: 8, alignItems: 'center', fontSize: 14, color: T.flojo, margin: '10px 0 6px' }}>
        <span>Serie</span><span style={{ paddingLeft: 6 }}>Anterior</span>
        <span style={{ textAlign: 'center' }}>{col2}</span><span style={{ textAlign: 'center' }}>{col3}</span><span />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {x.series.map((s, i) => {
          const fondo = s.hecha ? T.tarjeta2 : '#F1F0FF'
          const color = s.hecha ? T.texto : T.fondo
          const v2 = m === 'cardio' ? s.minutos : s.kg
          const v3 = m === 'tiempo' ? s.segundos : m === 'cardio' ? s.km : s.repes
          const esRecord = s.hecha && s.tipo !== 'calentamiento' && (
            (m === 'kilos_repes' && (s.kg ?? 0) > rec.kg && rec.kg > 0) ||
            (m === 'tiempo' && (s.segundos ?? 0) > rec.segundos && rec.segundos > 0) ||
            (m === 'repes' && (s.repes ?? 0) > rec.repes && rec.repes > 0))
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '30px 1fr 72px 72px 46px', gap: 8, alignItems: 'center' }}>
              <button onClick={() => onMenuSerie(i)} className="tit" style={{ fontSize: 20, fontWeight: 700, textAlign: 'center', color: s.tipo === 'normal' ? T.texto : T.violetaClaro }}>
                {LETRA_TIPO[s.tipo] || i + 1}
              </button>
              <span style={{ fontSize: 15, color: T.flojo, paddingLeft: 6, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                {esRecord ? <b style={{ color: '#FFD45C' }}>★ Récord</b> : anterior(previa?.[i], m)}
              </span>
              <CampoNum etiqueta={col2} valor={v2} vacio={m === 'kilos_repes' ? '0' : '—'} fondo={fondo} color={color}
                onCambio={(v) => A.editarSerie(e, i, m === 'cardio' ? { minutos: v } : { kg: v })} />
              <CampoNum etiqueta={col3} valor={v3} vacio="0" fondo={fondo} color={color}
                onCambio={(v) => A.editarSerie(e, i, m === 'tiempo' ? { segundos: v } : m === 'cardio' ? { km: v } : { repes: v })} />
              <button aria-label={m === 'tiempo' && !s.hecha ? 'Empezar' : 'Serie hecha'} onClick={toque(() => A.marcar(e, i))} style={{
                width: 46, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: s.hecha ? T.violeta : T.tarjeta2, color: s.hecha ? '#fff' : T.flojo,
              }}>{m === 'tiempo' && !s.hecha ? <span style={{ fontSize: 18 }}>▶</span> : <IcCheck />}</button>
            </div>
          )
        })}
      </div>
      {m !== 'cardio' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button className="boton" style={{ flex: 1, minHeight: 44, borderRadius: 14, fontSize: 15 }} onClick={() => A.quitarSerie(e)}>− Serie</button>
          <button className="boton" style={{ flex: 1, minHeight: 44, borderRadius: 14, fontSize: 15 }} onClick={() => A.ponerSerie(e)}>+ Serie</button>
          <button className="boton" style={{ flex: 1.3, minHeight: 44, borderRadius: 14, fontSize: 15 }} onClick={() => A.ciclarDescanso(e)}><span style={{ whiteSpace: 'nowrap', fontSize: 14 }}>Descanso {mmss(x.descanso)}</span></button>
        </div>
      )}
    </div>
  )
}

function BarraDescanso({ fin, total, ahora }: { fin: number; total: number; ahora: number }) {
  const queda = (fin - ahora) / 1000
  return (
    <div style={{ position: 'absolute', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom))', borderRadius: 22, background: T.violeta, overflow: 'hidden', zIndex: 5 }}>
      <div style={{ height: 4, background: '#ffffff40' }}><div style={{ height: '100%', width: `${Math.max(0, 100 - (queda / total) * 100)}%`, background: '#fff' }} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px 12px 16px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15 }}>Descansa</div>
          <div className="tit" style={{ fontSize: 26, lineHeight: '28px', fontWeight: 800 }}>{mmss(Math.ceil(queda))}</div>
        </div>
        <button className="boton" style={{ minHeight: 46, background: '#5A22D6', fontSize: 16 }} onClick={() => A.sumarDescanso(-15)}>−15</button>
        <button className="boton" style={{ minHeight: 46, background: '#5A22D6', fontSize: 16 }} onClick={() => A.sumarDescanso(15)}>+15</button>
        <button className="boton blanco" style={{ minHeight: 46, fontSize: 16 }} onClick={() => A.saltarDescanso()}>Saltar</button>
      </div>
    </div>
  )
}

function CuentaAtras({ fin, total, ahora }: { fin: number; total: number; ahora: number }) {
  const queda = Math.max(0, (fin - ahora) / 1000)
  const hecho = total - queda
  return (
    <div className="capa" style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontSize: 18, color: T.flojo }}>Aguanta</div>
      <div style={{ position: 'relative', width: 230, height: 230 }}>
        <svg width="230" height="230" viewBox="0 0 230 230">
          <circle cx="115" cy="115" r="100" stroke={T.tarjeta2} strokeWidth="14" fill="none" />
          <circle cx="115" cy="115" r="100" stroke={T.violetaClaro} strokeWidth="14" fill="none" strokeLinecap="round"
            strokeDasharray={628} strokeDashoffset={628 * (queda / total)} transform="rotate(-90 115 115)" />
        </svg>
        <div className="tit" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 800 }}>
          {mmss(Math.ceil(queda))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="boton" style={{ minWidth: 120 }} onClick={() => A.cancelarCuenta()}>Cancelar</button>
        <button className="boton blanco" style={{ minWidth: 160 }} onClick={() => A.terminarCuenta(hecho)}>Parar ({Math.round(hecho)} s)</button>
      </div>
    </div>
  )
}

function MenuEjercicio({ i, x, hayOtro, onCerrar, onMover }: { i: number; x: EjSesion; hayOtro: boolean; onCerrar: () => void; onMover: () => void }) {
  const [nota, setNota] = useState(x.nota ?? '')
  const [verDiscos, setVerDiscos] = useState(false)
  const barra = KILOS[x.id] && !KILOS[x.id].porMano && ej(x.id).medida === 'kilos_repes'
  const kg = Math.max(0, ...x.series.map((s) => s.kg ?? 0))
  const d = discos(kg)
  return (
    <Hoja onCerrar={() => { void A.notaEjercicio(i, nota); onCerrar() }}>
      <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px 6px' }}>{ej(x.id).nombre}</div>
      <input className="entrada" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Nota: asiento, agarre…" />
      {hayOtro && <Opcion titulo={x.superserie ? 'Separar de la superserie' : 'Superserie con el siguiente'} sub="El descanso salta tras el segundo" onClick={() => { void A.superserie(i); onCerrar() }} />}
      <Opcion titulo="Mover ejercicios" onClick={onMover} />
      {barra && <Opcion titulo="Calculadora de discos" sub={`Para ${fmt(kg)} kg con barra de 20`} onClick={() => setVerDiscos(!verDiscos)} />}
      {verDiscos && (
        <div style={{ padding: '12px 16px', background: T.tarjeta2, borderRadius: 16, marginTop: 8 }}>
          {d.out.length ? <>Por lado: <b className="tit" style={{ fontSize: 18 }}>{d.out.map(fmt).join(' + ')}</b></> : 'Solo la barra'}
          {d.sobra > 0 && <div className="flojo" style={{ fontSize: 14 }}>Sobran {fmt(d.sobra)} kg que no salen con discos</div>}
        </div>
      )}
      <Opcion titulo="Quitar de hoy" peligro onClick={() => { void A.quitarEjercicio(i); onCerrar() }} />
    </Hoja>
  )
}

function Mover({ lista, onCerrar }: { lista: EjSesion[]; onCerrar: () => void }) {
  return (
    <Hoja onCerrar={onCerrar}>
      <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px 8px' }}>Mover ejercicios</div>
      {lista.map((e, i) => (
        <div key={e.uid} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 60 }}>
          <Dibujo id={e.id} t={44} radio={12} />
          <div style={{ flex: 1, fontWeight: 600 }}>{ej(e.id).nombre}</div>
          <button className="boton-cuadro" style={{ background: T.tarjeta2 }} disabled={i === 0} onClick={() => A.mover(i, i - 1)}>↑</button>
          <button className="boton-cuadro" style={{ background: T.tarjeta2 }} disabled={i === lista.length - 1} onClick={() => A.mover(i, i + 1)}>↓</button>
        </div>
      ))}
      <button className="boton violeta" style={{ width: '100%', marginTop: 12 }} onClick={onCerrar}>Listo</button>
    </Hoja>
  )
}

/** Casilla de número que deja escribir decimales con coma */
function CampoNum({ etiqueta, valor, vacio, fondo, color, onCambio }: { etiqueta: string; valor?: number; vacio: string; fondo: string; color: string; onCambio: (v?: number) => void }) {
  const [texto, setTexto] = useState(fmt(valor))
  const [foco, setFoco] = useState(false)
  const mostrado = foco ? texto : fmt(valor)
  return (
    <input className="campo" inputMode="decimal" aria-label={etiqueta} value={mostrado} placeholder={vacio}
      onFocus={(ev) => { setFoco(true); setTexto(fmt(valor)); ev.target.select() }} onBlur={() => setFoco(false)}
      onChange={(ev) => { const t = ev.target.value.replace(/[^0-9.,]/g, ''); setTexto(t); onCambio(num(t)) }}
      style={{ background: fondo, color }} />
  )
}
