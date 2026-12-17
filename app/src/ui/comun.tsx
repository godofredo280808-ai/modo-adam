import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { AJUSTES_BASE, db, type Activo, type Ajustes, type Carpeta, type Sesion } from '../db'
import { dibujo } from '../logica/catalogo'
import { nombreRango } from '../logica/progreso'
import { useNav, type Pestana } from '../nav'
import { CARAS, COLOR_RANGO, T } from '../tema'
import { IcAtras, TabCuerpo, TabEntreno, TabInicio, TabRangos, TabSocial } from './Iconos'

// ---------- Datos ----------
export const useSesiones = () =>
  useLiveQuery(() => db.sesiones.orderBy('inicio').filter((s) => !!s.fin).toArray(), [], [] as Sesion[])
export const useAjustes = () =>
  useLiveQuery(async () => ({ ...AJUSTES_BASE, ...((await db.estado.get('ajustes')) as Ajustes | undefined) }), [], AJUSTES_BASE)
export const useActivo = () =>
  useLiveQuery(async () => (await db.estado.get('activo')) as Activo | undefined, [], undefined)
export const useCarpetas = () => useLiveQuery(() => db.carpetas.toArray(), [], [] as Carpeta[])

/** Hora actual que se refresca cada `ms` */
export function useAhora(ms = 250) {
  const [t, setT] = useState(Date.now())
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), ms)
    return () => clearInterval(i)
  }, [ms])
  return t
}

// ---------- Piezas ----------
export function Cabecera({ titulo, derecha, onAtras }: { titulo?: ReactNode; derecha?: ReactNode; onAtras?: () => void }) {
  const atras = useNav((s) => s.atras)
  return (
    <header style={{ margin: '20px 14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flex: 'none' }}>
      <button className="boton-cuadro" aria-label="Atrás" onClick={onAtras ?? atras}><IcAtras /></button>
      <div style={{ fontSize: 17, fontWeight: 700, textAlign: 'center', flex: 1 }}>{titulo}</div>
      <div style={{ minWidth: 46, display: 'flex', justifyContent: 'flex-end' }}>{derecha}</div>
    </header>
  )
}

export function Titulo({ children, derecha }: { children: ReactNode; derecha?: ReactNode }) {
  return (
    <header style={{ margin: '24px 20px 0', minHeight: 46, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flex: 'none' }}>
      <h1 className="tit" style={{ margin: 0, fontSize: 32, lineHeight: '38px', fontWeight: 700 }}>{children}</h1>
      {derecha}
    </header>
  )
}

export function Dibujo({ id, t = 50, fondo = '#2B2170', radio = 15, style }: { id: string; t?: number; fondo?: string; radio?: number; style?: CSSProperties }) {
  return (
    <span style={{ width: t, height: t, borderRadius: radio, background: fondo, flex: 'none', overflow: 'hidden', display: 'block', ...style }}>
      <img src={dibujo(id)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} draggable={false} />
    </span>
  )
}

export function Cara({ rango, t = 40, radio = 12 }: { rango: number; t?: number; radio?: number }) {
  return (
    <span style={{ width: t, height: t, borderRadius: radio, background: COLOR_RANGO[rango].fondo, overflow: 'hidden', flex: 'none', display: 'block' }}>
      <img src={CARAS[rango]} alt="" style={{ width: '100%', height: '100%', display: 'block' }} draggable={false} />
    </span>
  )
}

export function Insignia({ r, sin = 'Sin rango' }: { r: { rango: number; nivel: number } | null; sin?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 12px 0 5px', borderRadius: 15, background: T.tarjeta2, fontSize: 15, fontWeight: 600 }}>
      {r ? <Cara rango={r.rango} t={34} radio={10} /> : <span style={{ width: 34 }} />}
      {r ? nombreRango(r) : sin}
    </span>
  )
}

export function Hoja({ children, onCerrar }: { children: ReactNode; onCerrar: () => void }) {
  return (
    <div className="capa" onClick={onCerrar}>
      <div className="hoja" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}

export function Opcion({ titulo, sub, onClick, activa, peligro }: { titulo: string; sub?: string; onClick: () => void; activa?: boolean; peligro?: boolean }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: 16, marginTop: 8,
      background: activa ? T.texto : T.tarjeta2, color: activa ? T.fondo : peligro ? '#FF6B8B' : T.texto,
    }}>
      <div style={{ fontSize: 17, fontWeight: 700 }}>{titulo}</div>
      {sub && <div style={{ fontSize: 14, opacity: 0.8 }}>{sub}</div>}
    </button>
  )
}

const TABS: { id: Pestana; nombre: string; Ic: () => ReactNode }[] = [
  { id: 'inicio', nombre: 'Inicio', Ic: TabInicio },
  { id: 'entreno', nombre: 'Entreno', Ic: TabEntreno },
  { id: 'rangos', nombre: 'Rangos', Ic: TabRangos },
  { id: 'cuerpo', nombre: 'Cuerpo', Ic: TabCuerpo },
  { id: 'social', nombre: 'Social', Ic: TabSocial },
]

export function BarraPestanas() {
  const { pestana, cambiarPestana } = useNav()
  return (
    <nav style={{ margin: '0 12px calc(12px + env(safe-area-inset-bottom))', borderRadius: 24, background: T.tarjeta, display: 'flex', padding: 6, gap: 2, flex: 'none' }}>
      {TABS.map(({ id, nombre, Ic }) => {
        const on = id === pestana
        return (
          <button key={id} onClick={() => cambiarPestana(id)} style={{
            flex: 1, minHeight: 54, borderRadius: 18, background: on ? T.violeta : 'transparent',
            color: on ? '#fff' : T.flojo, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
            fontSize: 13, fontWeight: on ? 700 : 500,
          }}>
            <Ic />
            {nombre}
          </button>
        )
      })}
    </nav>
  )
}

export const Estrellas = () => (
  <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.5,
    backgroundImage: 'radial-gradient(1px 1px at 20px 30px,#fff3,transparent),radial-gradient(1px 1px at 140px 120px,#fff3,transparent),radial-gradient(1px 1px at 300px 60px,#fff3,transparent),radial-gradient(1px 1px at 250px 400px,#fff2,transparent),radial-gradient(1px 1px at 60px 600px,#fff2,transparent)',
    backgroundSize: '390px 700px' }} />
)

export const fmtNum = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)
