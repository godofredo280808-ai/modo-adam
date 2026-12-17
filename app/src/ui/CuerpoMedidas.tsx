import { geometria, type Clave } from '../logica/medidas'

const PIEL = '#1E1C3C', MUSCULO = '#302E58', LINEA = '#8F8AD0', CINTA = '#E04DFF'

/** Cuerpo dibujado con tus medidas, con las cintas de medir. */
/** Caja que siempre cabe el cuerpo entero: si eres más alto que el de referencia, se aleja la cámara */
function cajaPara(e: number) {
  const k = Math.max(1.12, e)
  const w = 210 * k, h = 362 * k
  return `${(100 - w / 2).toFixed(1)} ${(354 - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`
}

/** Extremos de una cinta: [x izquierda, x derecha, y] */
const extremos = (d: string) => { const n = d.match(/-?[\d.]+/g)!.map(Number); return [n[0], n[7], n[1]] }

export function CuerpoMedidas({ medidas, resaltada, alto = 372, cintas = true, recorte, guias }: {
  medidas: Partial<Record<Clave, number>>; resaltada?: Clave; alto?: number; cintas?: boolean; recorte?: string
  /** Líneas de puntos hacia las etiquetas: izquierda brazo, cadera, gemelo; derecha pecho, cintura, muslo */
  guias?: boolean
}) {
  const g = geometria(medidas)
  const mitad = g.trazos.map((d, i) => (
    <path key={i} d={d} fill={i === 0 ? PIEL : MUSCULO} stroke={LINEA} strokeWidth={i === 0 ? 1.6 : 1.2} strokeLinejoin="round" />
  ))
  return (
    <svg viewBox={recorte ?? (guias ? '-5 -8 210 362' : cajaPara(g.escala))} height={alto} style={{ display: 'block', margin: '0 auto', maxWidth: '100%', overflow: guias ? 'visible' : 'hidden' }} role="img" aria-label="Tu cuerpo con tus medidas">
      <g transform={`translate(100 344) scale(${(guias || recorte ? 1 : g.escala).toFixed(3)}) translate(-100 -344)`}>
        {mitad}
        <g transform="translate(200 0) scale(-1 1)">{mitad}</g>
        <path d="M85 44L88 50L112 50L115 44L119 24Q117 8 100 8Q83 8 81 24Z" fill={PIEL} stroke={LINEA} strokeWidth={1.4} />
        {cintas && Object.entries(g.cintas).filter(([k]) => !recorte || k === resaltada).map(([k, d]) => (
          <path key={k} d={d} fill="none" stroke={CINTA} strokeWidth={resaltada === k ? 7 : 2.5} strokeLinecap="round"
            transform={guias && k === 'mu' ? 'translate(200 0) scale(-1 1)' : undefined} />
        ))}
        {guias && (['br', 'ca', 'ge', 'pc', 'ci', 'mu'] as const).map((k) => {
          const [a, b, y] = extremos(g.cintas[k])
          const izq = k === 'br' || k === 'ca' || k === 'ge'
          const x1 = izq ? 16 : k === 'mu' ? 200 - a : b
          const x2 = izq ? a : 184
          return <line key={'g' + k} x1={x1} x2={x2} y1={y} y2={y} stroke={CINTA} strokeWidth={1.2} strokeDasharray="1.5 3" opacity={0.8} />
        })}
      </g>
    </svg>
  )
}
