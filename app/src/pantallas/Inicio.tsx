import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState, type ReactNode } from 'react'
import { NOMBRE_APP } from '../config'
import { db, exportarCopia, guardarAjustes, importarCopia, pedirPersistencia } from '../db'
import { fechaDe, racha } from '../logica/progreso'
import { momentoAhora, sumar } from '../logica/comida'
import { entrenoHoy, NOMBRES_DIA, diaSemana } from '../logica/semana'
import { useNav } from '../nav'
import { T } from '../tema'
import { BarraPestanas, Cabecera, fmtNum, Hoja, Titulo, useAjustes, useSesiones } from '../ui/comun'
import { IcAjustes, IcBuscar, IcCodigo, IcFuego, IcReceta } from '../ui/Iconos'
import { importarSH, TarjetaHoyToca } from './Entreno'
import { Interruptor } from './Rutina'

const KCAL_POR_PASO = 0.04

export function PantallaInicio() {
  const sesiones = useSesiones()
  const ajustes = useAjustes()
  const { ir } = useNav()
  const hoy = fechaDe(Date.now())
  const pasos = useLiveQuery(() => db.pasos.get(hoy), [hoy])?.pasos ?? 0
  const [hoja, setHoja] = useState<'pasos' | 'racha'>()
  const comidas = sumar(useLiveQuery(() => db.registros.where('fecha').equals(hoy).toArray(), [hoy]) ?? [])
  const r = racha(sesiones.map((s) => fechaDe(s.inicio)), hoy)
  const hecho = entrenoHoy(sesiones)
  const comido = comidas.kcal
  const quemadas = Math.round(pasos * KCAL_POR_PASO)
  const quedan = ajustes.objetivoKcal - comido + (ajustes.sumarQuemadas ? quemadas : 0)
  const d = new Date()

  return (
    <div className="pantalla">
      <Titulo derecha={
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setHoja('racha')} style={{ minHeight: 46, padding: '0 14px', borderRadius: 16, background: T.tarjeta, display: 'flex', alignItems: 'center', gap: 6 }}>
            <IcFuego color={hecho ? '#3D8BFF' : T.gris} /><span className="tit" style={{ fontSize: 20, fontWeight: 700 }}>{r}</span>
          </button>
          <button className="boton-cuadro" aria-label="Ajustes" onClick={() => ir({ p: 'ajustes' })}><IcAjustes /></button>
        </div>
      }>{NOMBRES_DIA[diaSemana()]} {d.getDate()}</Titulo>
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <Anillos comida={comido / ajustes.objetivoKcal} pasos={pasos / ajustes.objetivoPasos} centro={fmtNum(quedan)} />
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 8px 12px', fontSize: 15 }}>
          <button onClick={() => ir({ p: 'comidasHoy' })}><span style={{ color: '#BE97FF' }}>●</span> <b>Comida</b> <span className="flojo">{fmtNum(comido)} / {fmtNum(ajustes.objetivoKcal)}</span></button>
          <button onClick={() => setHoja('pasos')}><span style={{ color: '#3D8BFF' }}>●</span> <b>Pasos</b> <span className="flojo">{fmtNum(pasos)} / {fmtNum(ajustes.objetivoPasos)}</span></button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          {([['Código', <IcCodigo key="c" />, () => ir({ p: 'escaner', momento: momentoAhora() })], ['Buscar', <IcBuscar key="b" />, () => ir({ p: 'buscarComida', momento: momentoAhora() })],
            ['Recetas', <IcReceta key="r" />, () => ir({ p: 'buscarComida', momento: momentoAhora(), filtro: 2 })]] as [string, ReactNode, () => void][]).map(([n, ic, f]) => (
            <button key={n} onClick={f} className="tarjeta" style={{ flex: 1, minHeight: 64, borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontWeight: 700, color: '#BE97FF' }}>
              {ic}<span style={{ color: T.texto, fontSize: 15 }}>{n}</span>
            </button>
          ))}
        </div>
        <TarjetaHoyToca />
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button onClick={() => setHoja('pasos')} className="tarjeta" style={{ flex: 1, padding: '12px 16px', borderRadius: 20, textAlign: 'left' }}>
            <div className="flojo" style={{ fontSize: 15 }}>Quemadas</div>
            <div className="tit" style={{ fontSize: 26, fontWeight: 700 }}>≈ {quemadas}</div>
            <div className="flojo" style={{ fontSize: 14 }}>andando, por ahora</div>
          </button>
          <button onClick={() => ir({ p: 'comidasHoy' })} className="tarjeta" style={{ flex: 1, padding: '12px 16px', borderRadius: 20, textAlign: 'left' }}>
            <div className="flojo" style={{ fontSize: 15 }}>Proteína</div>
            <div className="tit" style={{ fontSize: 26, fontWeight: 700 }}>{Math.round(comidas.prot)} <span className="flojo" style={{ fontSize: 15 }}>/ {ajustes.objetivoProt} g</span></div>
            <div style={{ height: 8, borderRadius: 4, background: T.tarjeta2, marginTop: 8, overflow: 'hidden' }}><div style={{ height: '100%', width: `${Math.min(100, (comidas.prot / ajustes.objetivoProt) * 100)}%`, background: '#BE97FF' }} /></div>
          </button>
        </div>
      </div>
      <BarraPestanas />
      {hoja === 'pasos' && <HojaPasos hoy={hoy} actual={pasos} onCerrar={() => setHoja(undefined)} />}
      {hoja === 'racha' && (
        <Hoja onCerrar={() => setHoja(undefined)}>
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <IcFuego color={hecho ? '#3D8BFF' : T.gris} />
            <div className="tit" style={{ fontSize: 56, fontWeight: 800 }}>{r}</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{r === 1 ? 'día de racha' : 'días de racha'}</div>
            <p className="flojo" style={{ fontSize: 15, margin: '10px 12px' }}>
              {hecho ? 'Hoy ya has entrenado.' : 'Hoy aún no has entrenado.'} Puedes descansar dos días seguidos; al tercero sin entrenar, la racha se pierde.
            </p>
          </div>
        </Hoja>
      )}
    </div>
  )
}

function Anillos({ comida, pasos, centro }: { comida: number; pasos: number; centro: string }) {
  const arco = (r: number, p: number, color: string, ancho: number) => {
    const L = 2 * Math.PI * r
    const v = Math.min(1, Math.max(0, p))
    return <circle cx="140" cy="140" r={r} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - v)} transform="rotate(-90 140 140)" />
  }
  return (
    <div style={{ position: 'relative', width: 280, height: 280, margin: '6px auto 8px' }}>
      <svg width="280" height="280" viewBox="0 0 280 280">
        <circle cx="140" cy="140" r="128" fill="none" stroke="#2A2650" strokeWidth="3" />
        <circle cx="140" cy="140" r="104" fill="none" stroke="#1E2A55" strokeWidth="3" />
        {arco(128, comida, '#BE97FF', 8)}
        {arco(104, pasos, '#3D8BFF', 8)}
        <circle cx="140" cy="140" r="86" fill={T.tarjeta} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="tit" style={{ fontSize: 56, fontWeight: 800, lineHeight: '60px' }}>{centro}</div>
        <div className="flojo" style={{ fontSize: 15 }}>kcal te quedan</div>
      </div>
    </div>
  )
}

function HojaPasos({ hoy, actual, onCerrar }: { hoy: string; actual: number; onCerrar: () => void }) {
  const [v, setV] = useState(actual ? String(actual) : '')
  const [error, setError] = useState('')
  const guardar = async (n: number) => {
    await db.pasos.put({ fecha: hoy, pasos: Math.max(0, Math.round(n)) })
    onCerrar()
  }
  const pegar = async () => {
    try {
      const t = await navigator.clipboard.readText()
      const n = parseInt(t.replace(/[^0-9]/g, ''), 10)
      if (!Number.isFinite(n)) throw new Error()
      await guardar(n)
    } catch {
      setError('No he encontrado un número copiado. Ejecuta antes el Atajo o escríbelos a mano.')
    }
  }
  return (
    <Hoja onCerrar={onCerrar}>
      <div className="tit" style={{ fontSize: 22, fontWeight: 700 }}>Pasos de hoy</div>
      <button className="boton violeta" style={{ width: '100%', marginTop: 12 }} onClick={pegar}>Pegar pasos</button>
      <p className="flojo" style={{ fontSize: 14, margin: '8px 4px' }}>
        En iPhone: crea un Atajo con «Buscar muestras de salud» (pasos de hoy, suma) y «Copiar al portapapeles». Ejecútalo y pulsa aquí.
      </p>
      {error && <p style={{ color: '#FF6B8B', fontSize: 14, margin: '4px' }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input className="entrada" inputMode="numeric" placeholder="O escríbelos" value={v} onChange={(e) => setV(e.target.value.replace(/[^0-9]/g, ''))} />
        <button className="boton" onClick={() => guardar(parseInt(v || '0', 10))}>Guardar</button>
      </div>
    </Hoja>
  )
}

// ---------- Bienvenida (primera vez) ----------
export function PantallaBienvenida() {
  const [sexo, setSexo] = useState<'hombre' | 'mujer'>()
  const [peso, setPeso] = useState('')
  const [altura, setAltura] = useState('')
  const [rutina, setRutina] = useState<'vacia' | 'sh'>('vacia')
  const listo = sexo && +peso > 30
  const empezar = async () => {
    pedirPersistencia()
    await guardarAjustes({ sexo, pesoCorporal: +peso.replace(',', '.'), altura: +altura || undefined, listo: true })
    await db.pesos.put({ fecha: fechaDe(Date.now()), kg: +peso.replace(',', '.') })
    if (rutina === 'sh') await importarSH()
  }
  const opcion = (on: boolean, txt: string, f: () => void) => (
    <button onClick={f} style={{ flex: 1, minHeight: 54, borderRadius: 16, fontWeight: 700, fontSize: 17, background: on ? T.texto : T.tarjeta, color: on ? T.fondo : T.texto }}>{txt}</button>
  )
  return (
    <div className="pantalla">
      <div className="scroll" style={{ padding: '40px 20px 20px' }}>
        <h1 className="tit" style={{ fontSize: 40, lineHeight: '44px', margin: 0, fontWeight: 800 }}>{NOMBRE_APP}</h1>
        <p className="flojo" style={{ fontSize: 17, marginTop: 6 }}>Comida, entreno y rangos. Todo se guarda en tu móvil.</p>
        <h3 style={{ fontSize: 17, margin: '26px 0 8px' }}>Eres…</h3>
        <div style={{ display: 'flex', gap: 8 }}>{opcion(sexo === 'hombre', 'Hombre', () => setSexo('hombre'))}{opcion(sexo === 'mujer', 'Mujer', () => setSexo('mujer'))}</div>
        {sexo === 'mujer' && <p style={{ fontSize: 14, color: '#FFD45C', margin: '8px 2px' }}>Todavía no hay tabla de rangos para mujeres. Verás tus kilos y récords; los rangos llegarán cuando la haya.</p>}
        <h3 style={{ fontSize: 17, margin: '20px 0 8px' }}>Tu peso y altura</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="entrada" inputMode="decimal" placeholder="Peso, kg" value={peso} onChange={(e) => setPeso(e.target.value)} />
          <input className="entrada" inputMode="numeric" placeholder="Altura, cm" value={altura} onChange={(e) => setAltura(e.target.value)} />
        </div>
        <p className="flojo" style={{ fontSize: 14, margin: '6px 2px' }}>El peso se usa para calcular tus rangos.</p>
        <h3 style={{ fontSize: 17, margin: '20px 0 8px' }}>Para empezar</h3>
        <div style={{ display: 'flex', gap: 8 }}>{opcion(rutina === 'vacia', 'Sin rutina', () => setRutina('vacia'))}{opcion(rutina === 'sh', 'Rutina SH', () => setRutina('sh'))}</div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%', opacity: listo ? 1 : 0.5 }} disabled={!listo} onClick={empezar}>Empezar</button>
      </div>
    </div>
  )
}

// ---------- Ajustes (A8, lo de esta parte) ----------
export function PantallaAjustes() {
  const a = useAjustes()
  const fichero = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [conFotos, setConFotos] = useState(false)
  const num = (t: string) => +t.replace(',', '.') || 0
  const fila = (titulo: string, control: ReactNode) => (
    <div className="fila-sep" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 60 }}>
      <span style={{ fontSize: 17 }}>{titulo}</span>{control}
    </div>
  )
  const caja = (valor: number, f: (v: number) => void) => (
    <input className="entrada" inputMode="decimal" defaultValue={valor} onBlur={(e) => f(num(e.target.value))} style={{ width: 110, textAlign: 'right' }} />
  )
  const exportar = async () => {
    const b = await exportarCopia(conFotos)
    const nombre = `copia-${NOMBRE_APP.toLowerCase().replace(/ /g, '-')}-${fechaDe(Date.now())}.json`
    const f = new File([b], nombre, { type: 'application/json' })
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }).catch(() => {})
    else { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = nombre; l.click() }
    setMsg('Copia creada. Guárdala en Archivos o en la nube.')
  }
  const importar = async (f?: File) => {
    if (!f) return
    if (!confirm('Esto cambia todo lo que tienes ahora por lo de la copia. ¿Seguir?')) return
    try { await importarCopia(await f.text()); setMsg('Copia recuperada.') } catch (e) { setMsg((e as Error).message || 'No se ha podido leer la copia') }
  }
  return (
    <div className="pantalla">
      <Cabecera titulo="Ajustes" />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <div className="tarjeta" style={{ padding: '2px 16px' }}>
          {fila('Peso corporal, kg', caja(a.pesoCorporal, (v) => { if (v > 30) { void guardarAjustes({ pesoCorporal: v }); void db.pesos.put({ fecha: fechaDe(Date.now()), kg: v }) } }))}
          {fila('Objetivo de kcal', caja(a.objetivoKcal, (v) => guardarAjustes({ objetivoKcal: v || 2000 })))}
          {fila('Proteína, g', caja(a.objetivoProt, (v) => guardarAjustes({ objetivoProt: v || 150 })))}
          {fila('Hidratos, g', caja(a.objetivoCarb, (v) => guardarAjustes({ objetivoCarb: v || 250 })))}
          {fila('Grasa, g', caja(a.objetivoGrasa, (v) => guardarAjustes({ objetivoGrasa: v || 70 })))}
          {fila('Objetivo de pasos', caja(a.objetivoPasos, (v) => guardarAjustes({ objetivoPasos: v || 8000 })))}
          {fila('Sumar kcal quemadas', <Interruptor on={a.sumarQuemadas} onChange={(v) => guardarAjustes({ sumarQuemadas: v })} />)}
          {fila('Sonido del descanso', <Interruptor on={a.sonido} onChange={(v) => guardarAjustes({ sonido: v })} />)}
          {fila('Vibración', <Interruptor on={a.vibracion} onChange={(v) => guardarAjustes({ vibracion: v })} />)}
        </div>
        <h3 style={{ margin: '18px 8px 8px', fontSize: 17 }}>Copia de seguridad</h3>
        <p className="flojo" style={{ fontSize: 14, margin: '0 8px 10px' }}>Todo se guarda solo en este móvil. Si borras la app, se pierde. Haz copia de vez en cuando.</p>
        <label className="tarjeta" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 16px', marginBottom: 8 }}>
          <span style={{ fontSize: 16 }}>Incluir fotos de progreso<br /><span className="flojo" style={{ fontSize: 13 }}>Solo si guardas la copia en un sitio tuyo</span></span>
          <Interruptor on={conFotos} onChange={setConFotos} />
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="boton violeta" style={{ flex: 1 }} onClick={exportar}>Hacer copia</button>
          <button className="boton" style={{ flex: 1 }} onClick={() => fichero.current?.click()}>Recuperar copia</button>
          <input ref={fichero} type="file" accept="application/json,.json" hidden onChange={(e) => importar(e.target.files?.[0])} />
        </div>
        {msg && <p style={{ fontSize: 15, margin: '10px 8px', color: T.violetaClaro }}>{msg}</p>}
        <p className="flojo" style={{ fontSize: 12, margin: '24px 8px' }}>
          Datos de alimentos: USDA FoodData Central (dominio público) y Open Food Facts (licencia ODbL, openfoodfacts.org).
        </p>
      </div>
    </div>
  )
}

export function PantallaProximamente({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="pantalla">
      <Titulo>{titulo}</Titulo>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 30, textAlign: 'center' }}>
        <div className="tit" style={{ fontSize: 26, fontWeight: 800 }}>Próximamente</div>
        <p className="flojo" style={{ fontSize: 16 }}>{texto}</p>
      </div>
      <BarraPestanas />
    </div>
  )
}
