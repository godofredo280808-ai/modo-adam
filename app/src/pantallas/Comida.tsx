import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { db, uid, type Momento } from '../db'
import {
  anotar, aporte, buscar, buscarEnInternet, calcularReceta, copiarAyer, MOMENTOS, momentoAhora, aMomento, porCodigo, racion, sumar, type Alimento,
  marcarVisto,
} from '../logica/comida'
import { fechaDe } from '../logica/progreso'
import { useNav } from '../nav'
import { T } from '../tema'
import { Cabecera, fmtNum, useAjustes } from '../ui/comun'
import { IcBuscar, IcCheck, IcCodigo, IcMas } from '../ui/Iconos'

const n1 = (v: number) => String(Math.round(v))

// ---------- Receta a medias (se rellena desde el buscador) ----------
interface Borrador { nombre: string; ings: { a: Alimento; g: number }[]; porciones: number }
export const useReceta = create<Borrador & { set: (b: Partial<Borrador>) => void; poner: (a: Alimento) => void; limpiar: () => void }>((set) => ({
  nombre: '', ings: [], porciones: 2,
  set: (b) => set(b),
  poner: (a) => set((s) => ({ ings: [...s.ings, { a, g: racion(a).g }] })),
  limpiar: () => set({ nombre: '', ings: [], porciones: 2 }),
}))

// ---------- Comidas de hoy (A7) ----------
export function PantallaComidasHoy() {
  const ajustes = useAjustes()
  const { ir } = useNav()
  const hoy = fechaDe(Date.now())
  const rs = useLiveQuery(() => db.registros.where('fecha').equals(hoy).toArray(), [hoy], [])
  const t = sumar(rs)
  const [aviso, setAviso] = useState('')
  const barra = (nombre: string, v: number, obj: number, color: string) => (
    <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr 34px', alignItems: 'center', gap: 8, fontSize: 14 }}>
      <span className="flojo">{nombre}</span>
      <div style={{ height: 7, borderRadius: 4, background: T.tarjeta2, overflow: 'hidden' }}><div style={{ width: `${Math.min(100, (v / obj) * 100)}%`, height: '100%', background: color }} /></div>
      <span style={{ textAlign: 'right' }}>{n1(v)}</span>
    </div>
  )
  const siguiente = momentoAhora()
  return (
    <div className="pantalla">
      <Cabecera titulo="Comidas de hoy" />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 8px 12px' }}>
          <div>
            <div className="tit" style={{ fontSize: 48, lineHeight: '52px', fontWeight: 800 }}>{fmtNum(t.kcal)}</div>
            <div className="flojo" style={{ fontSize: 14 }}>de {fmtNum(ajustes.objetivoKcal)} kcal</div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {barra('Proteína', t.prot, ajustes.objetivoProt, '#BE97FF')}
            {barra('Hidratos', t.carb, ajustes.objetivoCarb, '#3D8BFF')}
            {barra('Grasa', t.grasa, ajustes.objetivoGrasa, '#B0AFCB')}
          </div>
        </div>
        {MOMENTOS.map((m) => {
          const delMomento = rs.filter((r) => r.momento === m.id)
          const k = sumar(delMomento).kcal
          return (
            <div key={m.id} className="tarjeta" style={{ padding: '12px 16px', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <b style={{ flex: 1, fontSize: 18 }}>{m.nombre}</b>
                {k > 0 && <span style={{ fontSize: 16 }}>{k}</span>}
                <button className="boton-cuadro" aria-label={`Añadir a ${m.nombre}`} style={{ background: m.id === siguiente ? T.violeta : T.tarjeta2 }}
                  onClick={() => ir({ p: 'buscarComida', momento: m.id })}><IcMas t={22} /></button>
              </div>
              {delMomento.map((r) => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 30, fontSize: 16 }}>
                  <span style={{ flex: 1 }}>{r.nombre}</span>
                  <span className="flojo">{r.kcal}</span>
                  <button aria-label="Quitar" onClick={() => db.registros.delete(r.id!)} style={{ color: T.gris, width: 26, fontSize: 18 }}>×</button>
                </div>
              ))}
              {!delMomento.length && m.id === siguiente && (
                <div className="flojo" style={{ fontSize: 14, marginTop: 4 }}>
                  Te quedan {fmtNum(Math.max(0, ajustes.objetivoKcal - t.kcal))} kcal y {n1(Math.max(0, ajustes.objetivoProt - t.prot))} g de proteína.
                </div>
              )}
            </div>
          )
        })}
        <button className="boton" style={{ width: '100%', background: T.tarjeta }} onClick={async () => {
          const n = await copiarAyer()
          setAviso(n ? `Copiadas ${n} cosas de ayer` : 'Ayer no apuntaste nada')
        }}>Copiar las comidas de ayer</button>
        {aviso && <p style={{ textAlign: 'center', color: T.violetaClaro, fontSize: 15 }}>{aviso}</p>}
      </div>
    </div>
  )
}

// ---------- Buscar comida (A3) ----------
const FILTROS = ['Todo', 'Recientes', 'Mis recetas', 'Favoritos']

export function PantallaBuscarComida({ momento, receta, filtro: f0 }: { momento: Momento; receta?: boolean; filtro?: number }) {
  const { ir, atras } = useNav()
  const poner = useReceta((s) => s.poner)
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState(f0 ?? 0)
  const [fuera, setFuera] = useState<Alimento[] | 'cargando' | 'sin-red' | 'error'>()
  const guardados = useLiveQuery(() => db.alimentos.toArray(), [], [] as Alimento[])
  const entrada = useRef<HTMLInputElement>(null)
  useEffect(() => { entrada.current?.focus() }, [])

  // Lo último que abriste o apuntaste (para lo de antes de «visto», la hora del último registro)
  const ultHora = useLiveQuery(async () => {
    const m = new Map<string, number>()
    for (const r of await db.registros.orderBy('id').reverse().limit(400).toArray()) if (!m.has(r.alimentoId)) m.set(r.alimentoId, r.hora)
    return m
  }, [], new Map<string, number>())
  const cuando = (a: Alimento) => Math.max(a.visto ?? 0, ultHora.get(a.id) ?? 0)
  const recientes = guardados.filter((a) => cuando(a) > 0).sort((a, b) => cuando(b) - cuando(a))
  let lista: Alimento[]
  if (filtro === 1) lista = recientes
  else if (filtro === 2) lista = guardados.filter((a) => a.tipo === 'receta')
  else if (filtro === 3) lista = guardados.filter((a) => a.fav)
  else lista = q ? buscar(q, guardados) : recientes.slice(0, 30)
  if (filtro > 0 && q) lista = buscar(q, lista)
  if (Array.isArray(fuera)) lista = [...lista, ...fuera.filter((x) => !lista.some((y) => y.id === x.id))]

  const elegir = (a: Alimento) => {
    void marcarVisto(a)
    if (receta) { poner(a); atras(); return }
    ir({ p: 'fichaComida', alimento: a, momento })
  }
  const anadirRapido = async (a: Alimento) => {
    if (receta) { void marcarVisto(a); poner(a); atras(); return }
    await anotar(a, racion(a).g, momento)
    atras()
  }

  return (
    <div className="pantalla">
      <Cabecera titulo={receta ? 'Añadir ingrediente' : `Añadir ${aMomento(momento)}`} />
      <div style={{ padding: '12px 12px 0', display: 'flex', gap: 8, flex: 'none' }}>
        <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, background: T.tarjeta, borderRadius: 16, padding: '0 14px', minHeight: 54 }}>
          <span style={{ color: T.flojo }}><IcBuscar /></span>
          <input ref={entrada} value={q} onChange={(e) => { setQ(e.target.value); setFuera(undefined) }} placeholder="Busca un alimento o un plato"
            style={{ flex: 1, background: 'none', border: 0, fontSize: 18, minHeight: 50, outline: 'none' }} />
        </label>
        <button className="boton-cuadro" aria-label="Escanear código" style={{ width: 54, height: 54, background: T.violeta }} onClick={() => ir({ p: 'escaner', momento, receta })}><IcCodigo /></button>
      </div>
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {FILTROS.map((f, i) => (
            <button key={f} onClick={() => setFiltro(i)} style={{
              padding: '0 14px', minHeight: 44, borderRadius: 14, fontSize: 15, fontWeight: 600, flex: 'none',
              background: filtro === i ? T.texto : T.tarjeta, color: filtro === i ? T.fondo : T.texto,
            }}>{f}</button>
          ))}
        </div>
        <div className="flojo" style={{ margin: '12px 8px 4px', fontSize: 14 }}>
          {q ? `${lista.length} resultados con «${q}»` : filtro === 0 ? (lista.length ? 'Recientes' : 'Aquí saldrá lo último que busques o apuntes') : ''}
        </div>
        {lista.map((a) => {
          const r = racion(a)
          return (
            <div key={a.id} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 64, padding: '0 8px' }}>
              <button onClick={() => elegir(a)} style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                <div style={{ fontSize: 17, fontWeight: 600 }}>{a.nombre}</div>
                <div className="flojo" style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.marca ? `${a.marca}, ` : ''}{r.nombre}</div>
              </button>
              <span><b className="tit" style={{ fontSize: 20 }}>{aporte(a, r.g).kcal}</b> <span className="flojo" style={{ fontSize: 14 }}>kcal</span></span>
              <button className="boton-cuadro" aria-label="Añadir" style={{ background: T.tarjeta2 }} onClick={() => anadirRapido(a)}><IcMas t={20} /></button>
            </div>
          )
        })}
        {q.trim().length > 2 && filtro === 0 && fuera === undefined && (
          <button className="boton" style={{ width: '100%', marginTop: 12, background: T.tarjeta }} onClick={async () => {
            setFuera('cargando')
            setFuera(await buscarEnInternet(q))
          }}><IcBuscar /> Buscar «{q}» en internet</button>
        )}
        {fuera === 'cargando' && <p className="flojo" style={{ textAlign: 'center' }}>Buscando…</p>}
        {fuera === 'sin-red' && <p style={{ textAlign: 'center', color: '#FF6B8B' }}>Sin conexión. Prueba luego.</p>}
        {fuera === 'error' && <p style={{ textAlign: 'center', color: '#FF6B8B' }}>La búsqueda de internet no responde ahora. Prueba en un rato o con el código de barras.</p>}
        {Array.isArray(fuera) && !fuera.length && <p className="flojo" style={{ textAlign: 'center' }}>Tampoco hay nada en internet.</p>}
        {Array.isArray(fuera) && <p className="flojo" style={{ fontSize: 12, textAlign: 'center', marginTop: 14 }}>Productos de Open Food Facts (licencia ODbL)</p>}
        {!receta && (
          <button className="boton" style={{ width: '100%', marginTop: 12, background: T.tarjeta }} onClick={() => ir({ p: 'receta', momento })}><IcMas t={20} /> Crear una receta</button>
        )}
      </div>
    </div>
  )
}

// ---------- Ficha de comida (A4) ----------
/** Formas de medir un alimento: sus raciones, "1 loncha" si la ración es "3 lonchas", 100 g y gramos */
function unidadesDe(a: Alimento) {
  const l: { nombre: string; g: number }[] = []
  for (const r of a.raciones) {
    l.push(r)
    const m = r.nombre.match(/^(\d+)\s+(.+)$/)
    if (m && +m[1] > 1) {
      const w = m[2].split(' ')
      w[0] = /[dlnr]es$/.test(w[0]) ? w[0].slice(0, -2) : w[0].replace(/s$/, '')
      l.push({ nombre: `1 ${w.join(' ')}`, g: Math.round((r.g / +m[1]) * 10) / 10 })
    }
  }
  if (!l.some((x) => x.g === 100)) l.push({ nombre: '100 g', g: 100 })
  l.push({ nombre: 'Gramos', g: 1 })
  return l
}

export function PantallaFichaComida({ alimento: a, momento: m0 }: { alimento: Alimento; momento: Momento }) {
  const ajustes = useAjustes()
  const { atras } = useNav()
  const hoy = fechaDe(Date.now())
  const comido = useLiveQuery(async () => sumar(await db.registros.where('fecha').equals(hoy).toArray()).kcal, [hoy], 0)
  const fav = useLiveQuery(async () => !!(await db.alimentos.get(a.id))?.fav, [a.id], false)
  const unidades = unidadesDe(a)
  const [u, setU] = useState(0)
  const unidad = unidades[u]
  const [n, setN] = useState(1)
  const [texto, setTexto] = useState('1')
  const [momento, setMomento] = useState(m0)
  const gramos = Math.round(unidad.g * n)
  const paso = unidad.g === 1 ? 10 : unidad.g === 100 ? 0.25 : 0.5
  const poner = (v: number) => { const x = Math.max(0, Math.round(v * 100) / 100); setN(x); setTexto(String(x).replace('.', ',')) }
  const cambiarUnidad = (i: number) => {
    const g = gramos || unidades[i].g
    setU(i)
    // Mantén la misma cantidad comida al cambiar de unidad
    const nuevo = unidades[i].g === 1 ? g : Math.round((g / unidades[i].g) * 4) / 4 || 1
    poner(nuevo)
  }
  const ap = aporte(a, gramos)
  const quedarian = ajustes.objetivoKcal - comido - ap.kcal
  const caja = (nombre: string, v: number, color: string) => (
    <div className="tarjeta" style={{ flex: 1, padding: '10px 14px', borderRadius: 18 }}>
      <div className="flojo" style={{ fontSize: 14 }}>{nombre}</div>
      <div><b className="tit" style={{ fontSize: 22 }}>{n1(v)}</b> <span className="flojo">g</span></div>
      <div style={{ height: 5, borderRadius: 3, background: color, marginTop: 6 }} />
    </div>
  )
  const guardarFav = async () => {
    const viejo = await db.alimentos.get(a.id)
    await db.alimentos.put({ ...a, ...viejo, fav: !viejo?.fav })
  }
  const seg = (on: boolean) => ({ flex: 1, minHeight: 46, borderRadius: 14, fontSize: 15, fontWeight: on ? 700 : 500, background: on ? T.texto : 'transparent', color: on ? T.fondo : T.flojo })
  return (
    <div className="pantalla">
      <Cabecera titulo="Comida" derecha={<button className="boton-cuadro" aria-label="Favorito" onClick={guardarFav} style={{ fontSize: 22, color: fav ? '#FFD45C' : T.texto }}>{fav ? '★' : '☆'}</button>} />
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <h1 className="tit" style={{ margin: '14px 8px 4px', fontSize: 34, lineHeight: '40px', fontWeight: 800 }}>{a.nombre}</h1>
        {a.marca && <div className="flojo" style={{ margin: '0 8px 8px' }}>{a.marca}</div>}
        <section style={{ borderRadius: 26, background: T.violeta, padding: '16px 20px', display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 8 }}>
          <span className="tit" style={{ fontSize: 76, lineHeight: '78px', fontWeight: 800 }}>{ap.kcal}</span>
          <span style={{ fontSize: 17, marginBottom: 10, flex: 1 }}>kcal</span>
          <span style={{ fontSize: 15, textAlign: 'right', marginBottom: 10 }}>Te quedarían<br />{fmtNum(Math.max(0, quedarian))} para hoy</span>
        </section>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {caja('Proteína', ap.prot, '#BE97FF')}{caja('Hidratos', ap.carb, '#3D8BFF')}{caja('Grasa', ap.grasa, '#8A89A6')}
        </div>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>¿Cuánto has comido?</h3>
        <div className="tarjeta" style={{ padding: '4px 14px' }}>
          <div className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 58 }}>
            <span style={{ flex: 1, fontSize: 17 }}>Tamaño de ración</span>
            <select className="entrada" value={u} onChange={(e) => cambiarUnidad(+e.target.value)} style={{ width: 'auto', maxWidth: 190, minHeight: 44, fontWeight: 700 }}>
              {unidades.map((x, i) => <option key={i} value={i}>{x.nombre}{x.g !== 1 && x.g !== 100 ? ` (${x.g} g)` : ''}</option>)}
            </select>
          </div>
          <div className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 64 }}>
            <span style={{ flex: 1, fontSize: 17 }}>{unidad.g === 1 ? 'Gramos' : 'Número de raciones'}</span>
            <button className="boton-cuadro" aria-label="Menos" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => poner(Math.max(paso, n - paso))}>−</button>
            <input className="tit" inputMode="decimal" value={texto} aria-label="Cantidad"
              onChange={(e) => { const t = e.target.value.replace(/[^0-9.,]/g, ''); setTexto(t); setN(+t.replace(',', '.') || 0) }}
              onBlur={() => poner(n)}
              style={{ width: 70, background: 'none', border: 0, textAlign: 'center', fontSize: 24, fontWeight: 700 }} />
            <button className="boton-cuadro" aria-label="Más" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => poner(n + paso)}>+</button>
          </div>
        </div>
        {unidad.g !== 1 && (
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {[0.5, 1, 1.5, 2, 3, 4].map((x) => (
              <button key={x} onClick={() => poner(x)} style={{ minHeight: 40, padding: '0 14px', borderRadius: 13, fontSize: 15, fontWeight: 700, background: n === x ? T.texto : T.tarjeta, color: n === x ? T.fondo : T.texto }}>
                ×{String(x).replace('.', ',')}
              </button>
            ))}
          </div>
        )}
        <p className="flojo" style={{ margin: '8px 8px 0', fontSize: 15 }}>Son {fmtNum(gramos)} g en total.</p>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>¿Cuándo?</h3>
        <div className="tarjeta" style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 18 }}>
          {MOMENTOS.map((x) => <button key={x.id} style={seg(momento === x.id)} onClick={() => setMomento(x.id)}>{x.nombre}</button>)}
        </div>
        {a.fuente === 'off' && <p className="flojo" style={{ fontSize: 12, margin: '12px 8px' }}>Datos de Open Food Facts (licencia ODbL)</p>}
        {a.fuente === 'base' && <p className="flojo" style={{ fontSize: 12, margin: '12px 8px' }}>
          {a.tipo === 'plato' ? 'Calculado con una receta tipo a partir de datos de USDA FoodData Central. Es aproximado.' : 'Datos de USDA FoodData Central (dominio público)'}
        </p>}
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} disabled={!gramos} onClick={async () => {
          await anotar(a, gramos, momento)
          atras(); atras()
        }}>Añadir {aMomento(momento)}</button>
      </div>
    </div>
  )
}

// ---------- Receta nueva (A6) ----------
export function PantallaReceta({ momento }: { momento: Momento }) {
  const { nombre, ings, porciones, set, limpiar } = useReceta()
  const { ir, atras } = useNav()
  const c = calcularReceta(ings, porciones)
  const guardar = async () => {
    const r: Alimento = {
      id: `receta:${uid()}`, nombre: nombre.trim() || 'Mi receta', tipo: 'receta', fuente: 'propia',
      kcal: c.por100.kcal, prot: c.por100.prot, carb: c.por100.carb, grasa: c.por100.grasa,
      raciones: [{ nombre: '1 ración', g: c.racionG }], porciones,
      ingredientes: ings.map((i) => ({ id: i.a.id, nombre: i.a.nombre, g: i.g })),
    }
    await db.alimentos.put(r)
    return r
  }
  const salir = () => { limpiar(); atras() }
  return (
    <div className="pantalla">
      <Cabecera titulo="Receta nueva" onAtras={salir} />
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <input value={nombre} onChange={(e) => set({ nombre: e.target.value })} placeholder="Nombre de la receta" className="tit"
          style={{ margin: '14px 8px 10px', background: 'none', border: 0, fontSize: 32, fontWeight: 800, width: 'calc(100% - 16px)', padding: 0 }} />
        <div className="tarjeta" style={{ padding: '4px 16px 14px' }}>
          {ings.map((i, n) => (
            <div key={n} className="fila-sep" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 56 }}>
              <span style={{ flex: 1, fontSize: 17 }}>{i.a.nombre}</span>
              <span style={{ display: 'flex', alignItems: 'center', background: T.tarjeta2, borderRadius: 12, padding: '0 10px', minHeight: 42 }}>
                <input inputMode="numeric" value={i.g} onChange={(e) => set({ ings: ings.map((x, j) => (j === n ? { ...x, g: +e.target.value.replace(/\D/g, '') || 0 } : x)) })}
                  style={{ width: 44, background: 'none', border: 0, textAlign: 'right', fontSize: 16 }} /> g
              </span>
              <b className="tit" style={{ width: 48, textAlign: 'right', fontSize: 18 }}>{aporte(i.a, i.g).kcal}</b>
              <button aria-label="Quitar" style={{ color: T.gris, fontSize: 20 }} onClick={() => set({ ings: ings.filter((_, j) => j !== n) })}>×</button>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="boton" style={{ flex: 1, minHeight: 48, fontSize: 16 }} onClick={() => ir({ p: 'buscarComida', momento, receta: true })}><IcBuscar /> Ingrediente</button>
            <button className="boton" style={{ flex: 1, minHeight: 48, fontSize: 16 }} onClick={() => ir({ p: 'escaner', momento, receta: true })}><IcCodigo /> Código</button>
          </div>
        </div>
        <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 17 }}>Raciones</b>
            <div className="flojo" style={{ fontSize: 14 }}>{fmtNum(c.total.kcal)} kcal en total</div>
          </div>
          <button className="boton-cuadro" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => set({ porciones: Math.max(1, porciones - 1) })}>−</button>
          <b className="tit" style={{ fontSize: 28, width: 40, textAlign: 'center' }}>{porciones}</b>
          <button className="boton-cuadro" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => set({ porciones: porciones + 1 })}>+</button>
        </div>
        <section style={{ borderRadius: 24, background: T.violeta, padding: '14px 18px', marginTop: 8, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15 }}>Cada ración</div>
            <span className="tit" style={{ fontSize: 60, lineHeight: '64px', fontWeight: 800 }}>{c.racion.kcal}</span> <span style={{ fontSize: 17 }}>kcal</span>
          </div>
          <div style={{ textAlign: 'right', fontSize: 16, marginBottom: 8 }}>{c.racion.prot} g<br />de proteína</div>
        </section>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton" style={{ flex: 1 }} disabled={!ings.length} onClick={async () => { await guardar(); salir() }}>Guardar receta</button>
        <button className="boton violeta" style={{ flex: 1 }} disabled={!ings.length} onClick={async () => {
          const r = await guardar()
          await anotar(r, c.racionG, momento)
          salir()
        }}>Añadir {aMomento(momento)}</button>
      </div>
    </div>
  )
}

// ---------- Código de barras (A5) ----------
export function PantallaEscaner({ momento, receta }: { momento: Momento; receta?: boolean }) {
  const { atras, reemplazar } = useNav()
  const poner = useReceta((s) => s.poner)
  const video = useRef<HTMLVideoElement>(null)
  const [estado, setEstado] = useState<'mirando' | 'buscando' | 'no-esta' | 'sin-red' | 'sin-camara'>('mirando')
  const [producto, setProducto] = useState<Alimento>()
  const [codigo, setCodigo] = useState('')
  const [unidades, setUnidades] = useState(1)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let parar = () => {}
    let vivo = true
    const encontrado = async (c: string) => {
      if (!vivo) return
      vivo = false
      parar()
      navigator.vibrate?.(80)
      setCodigo(c)
      setEstado('buscando')
      const r = await porCodigo(c)
      if (r === 'sin-red') setEstado('sin-red')
      else if (!r) setEstado('no-esta')
      else { setProducto(r); setEstado('mirando') }
    }
    ;(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (!video.current) { stream.getTracks().forEach((t) => t.stop()); return }
        video.current.srcObject = stream
        await video.current.play()
        parar = () => stream.getTracks().forEach((t) => t.stop())
        const Detector = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector
        if (Detector) {
          const d = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
          const bucle = async () => {
            if (!vivo || !video.current) return
            const r = await d.detect(video.current).catch(() => [])
            if (r[0]) void encontrado(r[0].rawValue)
            else setTimeout(bucle, 200)
          }
          void bucle()
        } else {
          // Safari: librería de reserva
          const { BrowserMultiFormatReader } = await import('@zxing/browser')
          const lector = new BrowserMultiFormatReader()
          const ctl = await lector.decodeFromVideoElement(video.current, (res) => { if (res) void encontrado(res.getText()) })
          const p0 = parar
          parar = () => { ctl.stop(); p0() }
        }
      } catch {
        setEstado('sin-camara')
      }
    })()
    return () => { vivo = false; parar() }
  }, [intento])

  const g = producto ? racion(producto).g * unidades : 0
  const otraVez = () => { setProducto(undefined); setEstado('mirando'); setUnidades(1); setIntento(intento + 1) }

  return (
    <div className="pantalla">
      <Cabecera titulo="Código de barras" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <div style={{ position: 'relative', borderRadius: 26, overflow: 'hidden', background: '#2B2170', height: producto ? 300 : 420 }}>
          <video ref={video} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: estado === 'sin-camara' ? 'none' : 'block' }} />
          <div style={{ position: 'absolute', left: '15%', right: '15%', top: '35%', height: '30%', border: '3px solid #fff', borderRadius: 16, boxShadow: '0 0 0 999px #0D0C1D66' }}>
            <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 3, background: T.violetaClaro }} />
          </div>
          {estado === 'sin-camara' && <p style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30, textAlign: 'center' }}>No se puede usar la cámara. Revisa el permiso en los ajustes del navegador.</p>}
        </div>
        {estado === 'buscando' && <p className="flojo" style={{ textAlign: 'center' }}>Buscando {codigo}…</p>}
        {estado === 'no-esta' && <div className="tarjeta" style={{ padding: 16, marginTop: -30, position: 'relative' }}><b>No lo encuentro</b><div className="flojo" style={{ fontSize: 15 }}>El código {codigo} no está en Open Food Facts. Búscalo por el nombre.</div></div>}
        {estado === 'sin-red' && <div className="tarjeta" style={{ padding: 16, marginTop: -30, position: 'relative' }}><b>Sin conexión</b><div className="flojo" style={{ fontSize: 15 }}>Hace falta internet para un producto nuevo. Los que ya escaneaste funcionan sin red.</div></div>}
        {producto && (
          <div className="tarjeta" style={{ padding: '16px 18px', marginTop: -30, position: 'relative' }}>
            <div style={{ color: T.violetaClaro, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}><IcCheck t={18} /> Encontrado</div>
            <div className="tit" style={{ fontSize: 24, fontWeight: 700 }}>{producto.nombre}</div>
            {producto.marca && <div className="flojo" style={{ fontSize: 14 }}>{producto.marca}</div>}
            <div style={{ margin: '6px 0' }}><b className="tit" style={{ fontSize: 44 }}>{aporte(producto, g).kcal}</b> <span className="flojo">kcal, {n1(aporte(producto, g).prot)} g de proteína</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ flex: 1, fontSize: 16 }}>{racion(producto).g === 100 ? 'Raciones de 100 g' : `Unidades de ${racion(producto).g} g`}</span>
              <button className="boton-cuadro" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => setUnidades(Math.max(0.5, unidades - 0.5))}>−</button>
              <b className="tit" style={{ fontSize: 24, width: 44, textAlign: 'center' }}>{String(unidades).replace('.', ',')}</b>
              <button className="boton-cuadro" style={{ background: T.tarjeta2, fontSize: 22 }} onClick={() => setUnidades(unidades + 0.5)}>+</button>
            </div>
            <p className="flojo" style={{ fontSize: 12, margin: '8px 0 0' }}>Datos de Open Food Facts (licencia ODbL)</p>
          </div>
        )}
        <p className="flojo" style={{ fontSize: 15, margin: '14px 8px' }}>
          ¿No lo lee? <button style={{ textDecoration: 'underline', fontWeight: 700, color: T.texto }} onClick={() => reemplazar({ p: 'buscarComida', momento, receta })}>Búscalo por el nombre</button>
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton" onClick={otraVez}>Escanear otro</button>
        <button className="boton violeta" style={{ flex: 1 }} disabled={!producto} onClick={async () => {
          if (!producto) return
          if (receta) { poner(producto); atras(); return }
          await anotar(producto, g, momento)
          atras()
        }}>Añadir</button>
      </div>
    </div>
  )
}

