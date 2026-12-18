import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { db, type FotoProgreso, type MedidasDia } from '../db'
import { cambio, fmtMedida, guardarMedidas, infoMedida, serie, ultimas, type Clave } from '../logica/medidas'
import { fechaDe } from '../logica/progreso'
import { useNav } from '../nav'
import { T } from '../tema'
import { BarraPestanas, Cabecera, Titulo, useAjustes } from '../ui/comun'
import { CuerpoMedidas } from '../ui/CuerpoMedidas'
import { IcCandado, IcFlecha, IcFoto } from '../ui/Iconos'
import { reducirFoto } from './Entreno'

const useMedidas = () => useLiveQuery(() => db.medidas.toArray(), [], [] as MedidasDia[])
const textoImc = (v: number) => (v < 18.5 ? 'bajo' : v < 25 ? 'normal' : v < 30 ? 'alto (con mucho músculo es normal)' : 'muy alto')
const fechaLarga = (f: string) => new Date(`${f}T12:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
const fechaCorta = (f: string) => new Date(`${f}T12:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '')
const signo = (v?: number) => (v === undefined ? '' : v === 0 ? 'igual' : `${v > 0 ? '+' : '−'}${fmtMedida(Math.abs(v))}`)

/** Medidas actuales, con altura y peso de Ajustes si aún no se han apuntado */
function useActuales() {
  const lista = useMedidas()
  const a = useAjustes()
  const u = ultimas(lista)
  const base = Object.fromEntries(Object.entries({ al: a.altura, pe: a.pesoCorporal }).filter(([, v]) => v))
  return { lista, u: { ...base, ...u } as Partial<Record<Clave, number>> }
}

// ---------- Cuerpo (E1) ----------
export function PantallaCuerpo() {
  const { ir } = useNav()
  const { lista, u } = useActuales()
  const ESC = 372 / 362
  const yDe = (y: number) => (y + 8) * ESC
  const etiqueta = (k: Clave, y: number, lado: 'izq' | 'der') => {
    const c = cambio(lista, k)
    return (
      <button key={k} onClick={() => ir({ p: 'medida', k })} style={{
        position: 'absolute', top: yDe(y) - 22, [lado === 'izq' ? 'left' : 'right']: 14, textAlign: lado === 'izq' ? 'right' : 'left', width: 70,
      }}>
        <div style={{ fontSize: 14, color: T.flojo }}>{infoMedida(k).nombre}</div>
        <div className="tit" style={{ fontSize: 22, fontWeight: 800, lineHeight: '24px' }}>{fmtMedida(u[k])}</div>
        <div style={{ fontSize: 12, color: '#E04DFF', minHeight: 16 }}>{u[k] === undefined ? '' : c === undefined ? '' : signo(c)}</div>
      </button>
    )
  }
  const a = useAjustes()
  const imc = u.pe && u.al ? Math.round((u.pe / (u.al / 100) ** 2) * 10) / 10 : undefined
  // Grasa aproximada con la fórmula de masa grasa relativa: solo necesita altura y cintura
  const grasa = (ci: number) => (u.al ? Math.round(64 + (a.sexo === 'mujer' ? 12 : 0) - (20 * u.al) / ci) : undefined)
  const grasaHoy = u.ci ? grasa(u.ci) : undefined
  const grasas = serie(lista, 'ci').filter((x) => Date.parse(x.fecha) > Date.now() - 183 * 864e5).map((x) => grasa(x.v)!).filter((x) => x !== undefined)
  return (
    <div className="pantalla">
      <Titulo derecha={<button className="boton-cuadro" aria-label="Fotos de progreso" onClick={() => ir({ p: 'fotos' })}><IcFoto /></button>}>Cuerpo</Titulo>
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <div style={{ position: 'relative', height: 372, overflow: 'hidden' }}>
          <CuerpoMedidas medidas={u} alto={372} guias />
          {etiqueta('ho', 62, 'izq')}{etiqueta('br', 120, 'izq')}{etiqueta('ca', 183, 'izq')}{etiqueta('ge', 288, 'izq')}
          {etiqueta('pc', 92, 'der')}{etiqueta('ci', 151, 'der')}{etiqueta('mu', 226, 'der')}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          {([['al', 'Altura', fmtMedida(u.al), 'cm'], ['pe', 'Peso', fmtMedida(u.pe), 'kg'], ['pe', 'IMC', imc === undefined ? '—' : fmtMedida(imc), '']] as const).map(([k, n, v, un]) => (
            <button key={n} onClick={() => ir({ p: 'medida', k })} className="tarjeta" style={{ flex: 1, padding: '10px 14px', borderRadius: 18, textAlign: 'left' }}>
              <div className="flojo" style={{ fontSize: 14 }}>{n}</div>
              <div><span className="tit" style={{ fontSize: 22, fontWeight: 700 }}>{v}</span>{v !== '—' && un && <span className="flojo" style={{ fontSize: 14, marginLeft: 4 }}>{un}</span>}</div>
            </button>
          ))}
        </div>
        <button onClick={() => ir({ p: u.ci ? 'medida' : 'apuntarMedidas', k: 'ci' })} className="tarjeta" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', marginTop: 8, textAlign: 'left' }}>
          <div style={{ flex: 'none' }}>
            <div className="flojo" style={{ fontSize: 14 }}>Grasa aproximada</div>
            <div className="tit" style={{ fontSize: 24, fontWeight: 800 }}>{grasaHoy === undefined ? 'Apunta tu cintura' : `${grasaHoy} %`}</div>
            {imc !== undefined && <div className="flojo" style={{ fontSize: 13 }}>IMC: {textoImc(imc)}</div>}
          </div>
          <div style={{ flex: 1 }}><Linea puntos={grasas} alto={44} /></div>
          <span style={{ color: T.gris }}><IcFlecha /></span>
        </button>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button className="boton violeta" style={{ flex: 1.3 }} onClick={() => ir({ p: 'apuntarMedidas' })}>Apuntar medidas</button>
          <button className="boton" style={{ flex: 1 }} onClick={() => ir({ p: 'tuCuerpo' })}>Ver cambios</button>
        </div>
      </div>
      <BarraPestanas />
    </div>
  )
}

/** Línea sencilla para gráficas */
function Linea({ puntos, alto, ancho = 200, marcas }: { puntos: number[]; alto: number; ancho?: number; marcas?: boolean }) {
  if (puntos.length < 2) return <div style={{ height: alto }} />
  const min = Math.min(...puntos), max = Math.max(...puntos), r = max - min || 1
  const xy = puntos.map((v, i) => [(i / (puntos.length - 1)) * (ancho - 10) + 5, alto - 6 - ((v - min) / r) * (alto - 12)])
  const ult = xy[xy.length - 1]
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" height={alto} preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
      {marcas && [0, 0.33, 0.66, 1].map((t) => <line key={t} x1="0" x2={ancho} y1={6 + t * (alto - 12)} y2={6 + t * (alto - 12)} stroke={T.tarjeta2} strokeWidth="1" />)}
      <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke={T.violetaClaro} strokeWidth={marcas ? 3 : 2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={ult[0]} cy={ult[1]} r={marcas ? 7 : 5} fill={T.violetaClaro} />
    </svg>
  )
}

// ---------- Apuntar medidas (E2) ----------
export function PantallaApuntarMedidas({ k: k0 }: { k?: string }) {
  const { atras } = useNav()
  const { u } = useActuales()
  const [sel, setSel] = useState<Clave>((k0 as Clave) ?? 'ci')
  const [vals, setVals] = useState<Partial<Record<Clave, string>>>({})
  const info = infoMedida(sel)
  const orden: Clave[] = ['pe', 'ci', 'pc', 'ho', 'br', 'ca', 'mu', 'ge', 'al']
  const guardar = async () => {
    const n = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, parseFloat((v ?? '').replace(',', '.'))]).filter(([, v]) => Number.isFinite(v)))
    await guardarMedidas(n)
    atras()
  }
  // Trozo del cuerpo que se enseña para cada medida (centrado en su cinta)
  const centro: Partial<Record<Clave, [number, number]>> = { al: [100, 170], pc: [100, 92], ho: [100, 75], ci: [100, 151], ca: [100, 183], br: [62, 120], mu: [80, 226], ge: [80, 288] }
  const c = centro[sel]
  const recorte = sel === 'al' || sel === 'pe' ? undefined : c ? `${c[0] - 58} ${c[1] - 80} 116 160` : undefined
  return (
    <div className="pantalla">
      <Cabecera titulo="Apuntar medidas" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <section className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderRadius: 24, minHeight: 200 }}>
          <div style={{ width: 130, flex: 'none' }}><CuerpoMedidas medidas={u} resaltada={sel} alto={180} recorte={recorte} /></div>
          <div>
            <div className="tit" style={{ fontSize: 26, fontWeight: 800 }}>{info.nombre}</div>
            <div className="flojo" style={{ fontSize: 15 }}>{info.como}</div>
          </div>
        </section>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
          {orden.map((k) => {
            const on = k === sel
            return (
              <label key={k} onClick={() => setSel(k)} style={{ borderRadius: 18, padding: '10px 14px', background: on ? T.texto : T.tarjeta, color: on ? T.fondo : T.texto }}>
                <div style={{ fontSize: 14, opacity: 0.75 }}>{infoMedida(k).nombre}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <input inputMode="decimal" value={vals[k] ?? ''} placeholder={fmtMedida(u[k])} onFocus={() => setSel(k)}
                    onChange={(e) => setVals({ ...vals, [k]: e.target.value.replace(/[^0-9.,]/g, '') })}
                    className="tit" style={{ width: `${Math.max(2, (vals[k] || fmtMedida(u[k])).length) * 0.72 + 0.3}em`, background: 'none', border: 0, fontSize: 26, fontWeight: 800, padding: 0, outline: 'none' }} />
                  <span style={{ fontSize: 15, opacity: 0.75 }}>{infoMedida(k).unidad}</span>
                </div>
              </label>
            )
          })}
        </div>
        <p className="flojo" style={{ fontSize: 14, margin: '12px 8px' }}>Rellena solo lo que te midas hoy. Solo lo ves tú.</p>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} disabled={!Object.values(vals).some((v) => v)} onClick={guardar}>Guardar</button>
      </div>
    </div>
  )
}

// ---------- Historial de una medida (E3) ----------
const PERIODOS = [{ n: '1 mes', d: 31 }, { n: '2 meses', d: 62 }, { n: '6 meses', d: 183 }, { n: 'Todo', d: 1e5 }]

export function PantallaMedida({ k }: { k: Clave }) {
  const { ir } = useNav()
  const { lista, u } = useActuales()
  const [p, setP] = useState(1)
  const info = infoMedida(k)
  const todo = serie(lista, k)
  const datos = todo.filter((x) => Date.parse(x.fecha) > Date.now() - PERIODOS[p].d * 864e5)
  const ultimo = todo[todo.length - 1]
  const primero = datos[0]
  const dif = ultimo && primero && datos.length > 1 ? Math.round((ultimo.v - primero.v) * 10) / 10 : undefined
  const mes = primero ? new Date(`${primero.fecha}T12:00`).toLocaleDateString('es-ES', { month: 'long' }) : ''
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 14, fontSize: 15, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  const filas = [...todo].reverse().slice(0, 8)
  return (
    <div className="pantalla">
      <Cabecera titulo={info.nombre} />
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <div style={{ margin: '12px 8px 0' }}>
          <span className="tit" style={{ fontSize: 80, lineHeight: '84px', fontWeight: 800 }}>{fmtMedida(ultimo?.v ?? u[k])}</span>
          <span className="flojo" style={{ fontSize: 20, marginLeft: 10 }}>{info.unidad}</span>
        </div>
        <div style={{ margin: '4px 8px 12px', fontSize: 17 }}>
          {dif === undefined ? 'Apunta varias veces para ver cómo cambia.' : dif === 0 ? `Igual que en ${mes}` : `${fmtMedida(Math.abs(dif))} ${info.unidad} ${dif < 0 ? 'menos' : 'más'} que en ${mes}`}
        </div>
        <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 18 }}>
          {PERIODOS.map((x, i) => <button key={x.n} style={seg(p === i)} onClick={() => setP(i)}>{x.n}</button>)}
        </div>
        <div className="tarjeta" style={{ marginTop: 8, padding: '16px 18px' }}>
          {datos.length > 1 ? (
            <>
              <div style={{ position: 'relative' }}>
                <Linea puntos={datos.map((x) => x.v)} alto={190} marcas />
                {(() => {
                  const vs = datos.map((x) => x.v), min = Math.min(...vs), max = Math.max(...vs)
                  return [0, 0.33, 0.66, 1].map((t, i) => (
                    <span key={t} style={{ position: 'absolute', top: 6 + t * 178 - 20, [i < 2 ? 'right' : 'left']: 0, fontSize: 13, color: T.flojo }}>
                      {fmtMedida(max - t * (max - min))} {info.unidad}
                    </span>
                  ))
                })()}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: T.flojo, marginTop: 8 }}>
                <span>{fechaCorta(datos[0].fecha)}</span><span>{fechaCorta(datos[datos.length - 1].fecha)}</span>
              </div>
            </>
          ) : <div className="flojo" style={{ textAlign: 'center', padding: '40px 0' }}>Aún no hay suficientes datos</div>}
        </div>
        {filas.length > 0 && (
          <div className="tarjeta" style={{ marginTop: 8, padding: '2px 16px' }}>
            {filas.map((x, i) => {
              const ant = filas[i + 1]
              const d = ant ? Math.round((x.v - ant.v) * 10) / 10 : undefined
              return (
                <div key={x.fecha} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 52, fontSize: 16 }}>
                  <span style={{ flex: 1 }}>{x.fecha === fechaDe(Date.now()) ? 'Hoy' : fechaLarga(x.fecha)}</span>
                  <b className="tit" style={{ fontSize: 20 }}>{fmtMedida(x.v)}</b>
                  <span style={{ width: 50, textAlign: 'right', color: T.violetaClaro, fontSize: 15 }}>{d === undefined ? '' : d === 0 ? '=' : `${d > 0 ? '+' : '−'}${fmtMedida(Math.abs(d))}`}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} onClick={() => ir({ p: 'apuntarMedidas', k })}>Apuntar {info.nombre.toLowerCase()}</button>
      </div>
    </div>
  )
}

// ---------- Fotos de progreso (E4) ----------
const LADOS: { k: FotoProgreso['lado']; n: string }[] = [{ k: 'frente', n: 'Frente' }, { k: 'lado', n: 'Lado' }, { k: 'espalda', n: 'Espalda' }]

export function PantallaFotos() {
  const [lado, setLado] = useState<FotoProgreso['lado']>('frente')
  const [verAviso, setVerAviso] = useState(false)
  const fotos = useLiveQuery(() => db.fotos.where('lado').equals(lado).sortBy('fecha'), [lado], [] as FotoProgreso[])
  const pesos = useLiveQuery(() => db.pesos.toArray(), [], [])
  const fichero = useRef<HTMLInputElement>(null)
  const hoy = fechaDe(Date.now())
  const primera = fotos[0]
  const ultima = fotos.length > 1 ? fotos[fotos.length - 1] : undefined
  const pesoDe = (f: string) => [...pesos].filter((p) => p.fecha <= f).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]?.kg
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 14, fontSize: 15, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  const hacer = async (f?: File) => {
    if (!f) return
    const dato = await reducirFoto(f, 1080)
    const ya = await db.fotos.where('lado').equals(lado).filter((x) => x.fecha === hoy).first()
    if (ya) await db.fotos.update(ya.id!, { dato })
    else await db.fotos.add({ fecha: hoy, lado, dato })
  }
  const hueco = (f: FotoProgreso | undefined, titulo: string, morado: boolean) => (
    <div style={{ flex: 1 }}>
      <div style={{ height: 400, borderRadius: 22, background: morado ? '#2B2170' : T.tarjeta, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.flojo }}>
        {f ? <img src={f.dato} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: verAviso ? 'blur(24px)' : undefined }} /> : 'Tu foto'}
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, marginTop: 8 }}>{f ? (f.fecha === hoy ? 'Hoy' : fechaLarga(f.fecha)) : titulo}</div>
      {f && pesoDe(f.fecha) && <div className="flojo" style={{ fontSize: 14 }}>{fmtMedida(pesoDe(f.fecha))} kg</div>}
    </div>
  )
  return (
    <div className="pantalla">
      <Cabecera titulo="Fotos de progreso" derecha={<button className="boton-cuadro" aria-label={verAviso ? 'Enseñar fotos' : 'Tapar fotos'} style={{ color: verAviso ? T.violetaClaro : undefined }} onClick={() => setVerAviso(!verAviso)}><IcCandado /></button>} />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 18 }}>
          {LADOS.map((x) => <button key={x.k} style={seg(lado === x.k)} onClick={() => setLado(x.k)}>{x.n}</button>)}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          {hueco(primera, 'La primera', false)}
          {hueco(ultima, 'La última', true)}
        </div>
        {fotos.length > 2 && <p className="flojo" style={{ fontSize: 14, margin: '10px 8px 0' }}>Tienes {fotos.length} fotos de {LADOS.find((x) => x.k === lado)!.n.toLowerCase()}. Se compara la primera con la última.</p>}
        <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', marginTop: 12 }}>
          <span style={{ color: T.violetaClaro, display: 'flex' }}><IcCandado /></span>
          <span style={{ fontSize: 15 }}>Estas fotos no salen en Social. Se quedan en tu móvil.</span>
        </div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} onClick={() => fichero.current?.click()}><IcFoto /> Hacer la de hoy</button>
        <input ref={fichero} type="file" accept="image/*" capture="user" hidden onChange={(e) => { void hacer(e.target.files?.[0]); e.target.value = '' }} />
      </div>
    </div>
  )
}

// ---------- Tu cuerpo, con deslizadores (E5) ----------
export function PantallaTuCuerpo() {
  const { atras } = useNav()
  const { u } = useActuales()
  const [m, setM] = useState<Partial<Record<Clave, number>>>({})
  const [sel, setSel] = useState<Clave>('ci')
  const v = { al: 178, pe: 77, pc: 99, ci: 83, ca: 96, br: 35, mu: 56, ge: 37, ...u, ...m }
  const orden: Clave[] = ['al', 'pe', 'pc', 'ci', 'ca', 'br', 'mu', 'ge']
  return (
    <div className="pantalla">
      <Cabecera titulo="Tu cuerpo" />
      <div className="scroll" style={{ padding: '6px 12px 12px' }}>
        <CuerpoMedidas medidas={v} resaltada={sel} alto={330} />
        <p className="flojo" style={{ textAlign: 'center', fontSize: 15, margin: '6px 0 10px' }}>Cambia una medida y tu cuerpo cambia contigo</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {orden.map((k) => {
            const info = infoMedida(k)
            return (
              <label key={k} className="tarjeta" style={{ padding: '10px 14px', borderRadius: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span className="flojo" style={{ fontSize: 14 }}>{info.nombre}</span>
                  <span><b className="tit" style={{ fontSize: 20 }}>{Math.round(v[k] ?? 0)}</b> <span style={{ fontSize: 13 }}>{info.unidad}</span></span>
                </div>
                <input type="range" min={info.rango[0]} max={info.rango[1]} step={1} value={v[k] ?? info.rango[0]}
                  onChange={(e) => { setM({ ...m, [k]: +e.target.value }); setSel(k) }} style={{ width: '100%', accentColor: '#E04DFF' }} />
              </label>
            )
          })}
        </div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} disabled={!Object.keys(m).length} onClick={async () => { await guardarMedidas(m); atras() }}>Guardar mis medidas</button>
      </div>
    </div>
  )
}
