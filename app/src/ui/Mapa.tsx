import { useId } from 'react'
import mapa from '../../public/dibujos/mapa-cuerpo.json'
import { CARAS } from '../tema'

type Lado = 'frente' | 'espalda'
const M = mapa as unknown as Record<Lado, Record<string, string>> & { silueta: string }

/** Cuerpo con cada músculo pintado de un color. Solo hay media figura: se refleja. */
export function MapaCuerpo({ lado, colores, alto = 300, base = '#3A3770', piel = '#2B2864', rango }: {
  lado: Lado; colores: Record<string, string>; alto?: number; base?: string; piel?: string
  /** Rango general: pone su cara (de frente) y ensancha el muñeco según sube */
  rango?: number
}) {
  const clip = useId()
  const mitad = (
    <>
      <path d={M.silueta} fill={piel} />
      {Object.entries(M[lado]).map(([m, d]) =>
        d.split('|').map((t, i) => <path key={m + i} d={t} fill={colores[m] ?? base} stroke="#0D0C1D" strokeWidth={0.8} />))}
    </>
  )
  return (
    <svg viewBox="0 0 200 350" height={alto} style={{ display: 'block', flex: 'none' }}>
      <ellipse cx="100" cy="28" rx="15" ry="19" fill={piel} />
      {rango !== undefined && lado === 'frente' && (
        <>
          <clipPath id={clip}><ellipse cx="100" cy="28" rx="15" ry="19" /></clipPath>
          <image href={CARAS[rango]} x="78" y="6" width="44" height="44" clipPath={`url(#${clip})`} preserveAspectRatio="xMidYMin slice" />
        </>
      )}
      <g transform={rango ? `translate(100 0) scale(${1 + rango * 0.03} 1) translate(-100 0)` : undefined}>
        {mitad}
        <g transform="translate(200 0) scale(-1 1)">{mitad}</g>
      </g>
    </svg>
  )
}
