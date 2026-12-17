import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import rutinaEjemplo from '../datos/rutina-sh.json'
import { db, uid, type Carpeta, type Dia } from '../db'
import { empezar } from '../logica/activo'
import { ej, MUSCULOS, objetivoTexto } from '../logica/catalogo'
import { minutosDia, reparto } from '../logica/progreso'
import { diaSemana, entrenadosSemana, hechosSemana, hoyToca, LETRAS, NOMBRES_DIA, textoDuracion } from '../logica/semana'
import { useNav } from '../nav'
import { T } from '../tema'
import { BarraPestanas, Cabecera, Dibujo, Hoja, Opcion, Titulo, useActivo, useCarpetas, useSesiones } from '../ui/comun'
import { IcCheck, IcFlecha, IcFoto, IcLapiz, IcMas, IcPuntos } from '../ui/Iconos'
import { MapaCuerpo } from '../ui/Mapa'

export const PORTADAS = [
  { d: 'banca', c: '#0A3D82' },
  { d: 'sentadilla', c: '#40189A' },
  { d: 'curl', c: '#7C3BFF' },
  { d: 'inclinado', c: '#0F6BE0' },
  { d: 'militar', c: '#2B2170' },
  { d: 'dominadas', c: '#4A1FB8' },
  { d: 'flexiones', c: '#0F6BE0' },
]

export function Portada({ c, alto = 150 }: { c: Pick<Carpeta, 'foto' | 'dibujo' | 'color'>; alto?: number }) {
  return (
    <div style={{ height: alto, background: c.color ?? '#4A1FB8', position: 'relative', overflow: 'hidden' }}>
      {c.foto
        ? <img src={c.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <img src={`./dibujos/ejercicios/${c.dibujo ?? 'banca'}.svg`} alt="" style={{ position: 'absolute', right: 0, bottom: 0, height: '100%' }} />}
    </div>
  )
}

/** "Espalda y bíceps" */
export function musculosDia(d: Dia) {
  const r = reparto(d.ejercicios.map((e) => ({ id: e.id, series: e.series })))
  const n = r.slice(0, 2).map((x) => x.nombre.toLowerCase())
  if (!n.length) return 'Sin ejercicios'
  const t = n.join(' y ')
  return t[0].toUpperCase() + t.slice(1)
}

export function TarjetaHoyToca({ grande = false }: { grande?: boolean }) {
  const sesiones = useSesiones()
  const enUso = useLiveQuery(() => db.carpetas.filter((c) => c.enUso).first(), [])
  const activo = useActivo()
  const { ir, cambiarPestana } = useNav()
  const dia = hoyToca(enUso, sesiones)

  const empezarYa = async () => {
    if (!activo) await empezar(dia, enUso?.id)
    ir({ p: 'activo' })
  }

  let titulo = dia?.nombre ?? 'Descanso'
  let sub = dia ? `${dia.ejercicios.length} ejercicios, unos ${minutosDia(dia)} min` : 'Hoy no toca nada. Puedes hacer un entreno libre.'
  let boton = dia ? 'Empezar' : 'Entreno libre'
  if (activo) { titulo = activo.sesion.nombre; sub = 'Tienes un entreno a medias'; boton = 'Seguir' }
  if (!enUso && !activo) { titulo = 'Sin rutina'; sub = 'Crea una carpeta con tus días de entreno'; boton = 'Crear' }
  const dib = activo?.sesion.ejercicios[0]?.id ?? dia?.ejercicios[0]?.id ?? 'muerto'

  return (
    <section style={{ position: 'relative', borderRadius: 26, background: T.violeta, overflow: 'hidden', minHeight: grande ? 190 : 178 }}>
      <img src={`./dibujos/ejercicios/${dib}.svg`} alt="" style={{ position: 'absolute', right: -6, bottom: 0, height: '100%' }} />
      <div style={{ position: 'relative', padding: '18px 18px 16px', maxWidth: '68%' }}>
        <div style={{ fontSize: 15 }}>{activo ? 'En marcha' : 'Hoy toca'}</div>
        <div className="tit" style={{ fontSize: 34, lineHeight: '40px', fontWeight: 800 }}>{titulo}</div>
        <div style={{ fontSize: 15, marginTop: 2 }}>{dia || activo ? musculosOSub(dia, sub, grande) : sub}</div>
        <button className="boton blanco" style={{ marginTop: 14, display: 'inline-flex' }}
          onClick={() => (!enUso && !activo ? (cambiarPestana('entreno'), ir({ p: 'editarCarpeta' })) : empezarYa())}>
          {boton}
        </button>
      </div>
    </section>
  )
}
const musculosOSub = (d: Dia | null, sub: string, grande: boolean) =>
  !grande && d ? `${musculosDia(d)}, ${d.ejercicios.length} ejercicios` : sub

export function PantallaEntreno() {
  const sesiones = useSesiones()
  const carpetas = useCarpetas()
  const { ir } = useNav()
  const hechos = entrenadosSemana(sesiones)
  const hoy = diaSemana()
  const enUso = carpetas.find((c) => c.enUso)
  const planificados = new Set(enUso?.dias.map((d) => d.diaSemana))
  const [importar, setImportar] = useState(false)

  return (
    <div className="pantalla">
      <Titulo derecha={<button className="boton-cuadro" aria-label="Entreno libre" onClick={() => setImportar(true)}><IcMas /></button>}>Entreno</Titulo>
      <div className="scroll" style={{ padding: '0 12px 12px' }}>
        <div style={{ display: 'flex', gap: 8, margin: '12px 8px 14px' }}>
          {LETRAS.map((l, i) => (
            <div key={l} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: i === hoy ? T.texto : T.flojo, fontWeight: i === hoy ? 700 : 500 }}>{l}</div>
              <div style={{
                marginTop: 6, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: hechos.has(i) ? T.violeta : planificados.has(i) && i > hoy ? T.tarjeta2 : T.tarjeta,
                border: i === hoy && !hechos.has(i) ? `2px solid ${T.texto}` : 0,
              }}>{hechos.has(i) && <IcCheck t={18} />}</div>
            </div>
          ))}
        </div>
        <TarjetaHoyToca grande />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '22px 8px 10px' }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>Mis carpetas</h2>
          <button style={{ color: T.violetaClaro, fontWeight: 700, fontSize: 16 }} onClick={() => ir({ p: 'editarCarpeta' })}>Crear carpeta</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {carpetas.map((c) => (
            <button key={c.id} onClick={() => ir({ p: 'carpeta', id: c.id! })} style={{
              borderRadius: 20, overflow: 'hidden', background: T.tarjeta, textAlign: 'left',
              outline: c.enUso ? `2px solid ${T.violetaClaro}` : 'none', outlineOffset: -2,
            }}>
              <Portada c={c} alto={92} />
              <div style={{ padding: '10px 14px 14px' }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{c.nombre}</div>
                <div className="flojo" style={{ fontSize: 14 }}>{c.dias.length} días{c.enUso ? ', en uso' : ''}</div>
              </div>
            </button>
          ))}
          <button onClick={() => ir({ p: 'editarCarpeta' })} style={{
            minHeight: 156, borderRadius: 20, border: `2px dashed ${T.gris}`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 16, fontWeight: 600,
          }}><IcMas t={28} />Carpeta nueva</button>
        </div>
      </div>
      <BarraPestanas />
      {importar && (
        <Hoja onCerrar={() => setImportar(false)}>
          <div className="tit" style={{ fontSize: 22, fontWeight: 700, padding: '0 4px' }}>Empezar algo nuevo</div>
          <Opcion titulo="Entreno libre" sub="Vas añadiendo ejercicios sobre la marcha" onClick={async () => { await empezar(null); setImportar(false); ir({ p: 'activo' }) }} />
          <Opcion titulo="Rutina de ejemplo" sub="5 días: Upper, Lower, Push, Pull y Legs. Luego la cambias a tu gusto" onClick={async () => { await importarEjemplo(); setImportar(false) }} />
        </Hoja>
      )}
    </div>
  )
}

export async function importarEjemplo() {
  const dias: Dia[] = rutinaEjemplo.dias.map((d) => ({
    uid: uid(), nombre: d.nombre, diaSemana: NOMBRES_DIA.indexOf(d.dia),
    ejercicios: d.ejercicios.map((e: { id: string; series?: number; repes?: number; minutos?: number; segundos?: number; descanso?: number }) => ({
      uid: uid(), id: e.id, series: e.series ?? 1, repes: e.repes, minutos: e.minutos, segundos: e.segundos,
      descanso: e.descanso ?? (ej(e.id).medida === 'cardio' ? 0 : 150),
    })),
  }))
  const hay = await db.carpetas.filter((c) => c.enUso).count()
  await db.carpetas.add({ nombre: 'Rutina de ejemplo', dias, enUso: !hay, creada: Date.now(), dibujo: 'dominadas', color: '#4A1FB8' })
}

// ---------- Carpeta abierta (B2) ----------
export function PantallaCarpeta({ id }: { id: number }) {
  const c = useLiveQuery(() => db.carpetas.get(id), [id])
  const sesiones = useSesiones()
  const activo = useActivo()
  const { ir, atras } = useNav()
  const [menu, setMenu] = useState(false)
  if (!c) return <div className="pantalla" />
  const hechos = hechosSemana(sesiones, c.id)
  const hoy = diaSemana()
  const total = c.dias.reduce((a, d) => a + minutosDia(d), 0)
  const toca = c.enUso ? hoyToca(c, sesiones) : c.dias[0] ?? null

  const usar = async () => {
    await db.carpetas.toCollection().modify({ enUso: false })
    await db.carpetas.update(c.id!, { enUso: true })
  }
  const anadirDia = async () => {
    const usados = new Set(c.dias.map((d) => d.diaSemana))
    const libre = [0, 1, 2, 3, 4, 5, 6].find((x) => !usados.has(x))
    const d: Dia = { uid: uid(), nombre: `Día ${c.dias.length + 1}`, diaSemana: libre, ejercicios: [] }
    await db.carpetas.update(c.id!, { dias: [...c.dias, d] })
    ir({ p: 'editarDia', carpeta: c.id!, dia: d.uid })
  }

  return (
    <div className="pantalla">
      <Cabecera titulo="Carpeta" derecha={<button className="boton-cuadro" aria-label="Opciones" onClick={() => setMenu(true)}><IcPuntos /></button>} />
      <div className="scroll" style={{ padding: '12px 12px 12px' }}>
        <section style={{ position: 'relative', borderRadius: 26, overflow: 'hidden' }}>
          <Portada c={c} alto={168} />
          <div style={{ position: 'absolute', left: 18, bottom: 16, maxWidth: '60%' }}>
            <div className="tit" style={{ fontSize: 40, lineHeight: '46px', fontWeight: 800 }}>{c.nombre}</div>
            <div style={{ fontSize: 15 }}>{c.dias.length} días, {textoDuracion(total)} por semana</div>
          </div>
        </section>
        <div className="tarjeta" style={{ marginTop: 10, padding: '2px 14px' }}>
          {c.dias.map((d) => {
            const hecho = hechos.has(d.uid)
            const esHoy = d.diaSemana === hoy
            return (
              <button key={d.uid} className="fila-sep" onClick={() => ir({ p: 'rutinaDia', carpeta: c.id!, dia: d.uid })}
                style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 72, width: '100%', textAlign: 'left' }}>
                <span className="tit" style={{ width: 20, fontSize: 20, fontWeight: 700, color: esHoy ? T.violetaClaro : T.flojo }}>{d.diaSemana !== undefined ? LETRAS[d.diaSemana] : '·'}</span>
                <Dibujo id={d.ejercicios[0]?.id ?? 'banca'} t={54} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{d.nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>{d.ejercicios.length} ejercicios, {minutosDia(d)} min{esHoy && !hecho ? ', hoy' : ''}</div>
                </div>
                <span style={{ color: hecho ? T.violetaClaro : T.gris }}>{hecho ? <IcCheck /> : <IcFlecha />}</span>
              </button>
            )
          })}
        </div>
        <button className="boton tarjeta" style={{ width: '100%', marginTop: 10, background: T.tarjeta }} onClick={anadirDia}><IcMas t={20} /> Añadir día</button>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        {c.enUso
          ? (activo
            ? <button className="boton violeta" style={{ width: '100%' }} onClick={() => ir({ p: 'activo' })}>Seguir entreno</button>
            : toca && <button className="boton violeta" style={{ width: '100%' }} onClick={async () => { await empezar(toca, c.id); ir({ p: 'activo' }) }}>Empezar {toca.nombre}</button>)
          : <button className="boton violeta" style={{ width: '100%' }} onClick={usar}>Usar esta carpeta</button>}
      </div>
      {menu && (
        <Hoja onCerrar={() => setMenu(false)}>
          <Opcion titulo="Editar nombre y portada" onClick={() => { setMenu(false); ir({ p: 'editarCarpeta', id: c.id }) }} />
          {!c.enUso && <Opcion titulo="Usar esta carpeta" onClick={async () => { await usar(); setMenu(false) }} />}
          <Opcion titulo="Borrar carpeta" sub="Tus entrenos ya hechos no se borran" peligro onClick={async () => {
            if (!confirm(`¿Borrar la carpeta ${c.nombre}?`)) return
            await db.carpetas.delete(c.id!)
            setMenu(false)
            atras()
          }} />
        </Hoja>
      )}
    </div>
  )
}

// ---------- Crear o editar carpeta (B3) ----------
export function PantallaEditarCarpeta({ id }: { id?: number }) {
  const vieja = useLiveQuery(() => (id ? db.carpetas.get(id) : undefined), [id])
  const { atras, reemplazar } = useNav()
  const [nombre, setNombre] = useState<string>()
  const [portada, setPortada] = useState<{ d?: string; c: string; foto?: string }>()
  const [dias, setDias] = useState<number[]>([0, 1, 3, 4])
  const fichero = useRef<HTMLInputElement>(null)
  if (id && !vieja) return <div className="pantalla" />

  const n = nombre ?? vieja?.nombre ?? ''
  const p = portada ?? (vieja ? { d: vieja.dibujo, c: vieja.color ?? '#4A1FB8', foto: vieja.foto } : { d: PORTADAS[0].d, c: PORTADAS[0].c })

  const elegirFoto = (f?: File) => {
    if (!f) return
    reducirFoto(f, 600).then((foto) => setPortada({ ...p, foto }))
  }

  const guardar = async () => {
    const datos = { nombre: n.trim() || 'Mi rutina', dibujo: p.d, color: p.c, foto: p.foto }
    if (vieja) { await db.carpetas.update(vieja.id!, datos); atras(); return }
    const hay = await db.carpetas.filter((c) => c.enUso).count()
    const nueva = await db.carpetas.add({
      ...datos, enUso: !hay, creada: Date.now(),
      dias: [...dias].sort().map((d) => ({ uid: uid(), nombre: NOMBRES_DIA[d], diaSemana: d, ejercicios: [] })),
    })
    reemplazar({ p: 'carpeta', id: nueva })
  }

  return (
    <div className="pantalla">
      <Cabecera titulo={vieja ? 'Editar carpeta' : 'Carpeta nueva'} />
      <div className="scroll" style={{ padding: '12px 12px' }}>
        <section style={{ position: 'relative', borderRadius: 26, overflow: 'hidden' }}>
          <Portada c={{ dibujo: p.d, color: p.c, foto: p.foto }} alto={170} />
          <div style={{ position: 'absolute', left: 18, bottom: 16, maxWidth: '55%' }}>
            <div className="tit" style={{ fontSize: 32, lineHeight: '38px', fontWeight: 800 }}>{n || 'Mi rutina'}</div>
            <div style={{ fontSize: 15 }}>{vieja ? vieja.dias.length : dias.length} días</div>
          </div>
        </section>
        <label className="tarjeta" style={{ display: 'block', marginTop: 10, padding: '12px 16px' }}>
          <div className="flojo" style={{ fontSize: 14 }}>Nombre</div>
          <input value={n} onChange={(e) => setNombre(e.target.value)} placeholder="Mi rutina" maxLength={24}
            style={{ width: '100%', background: 'none', border: 0, fontSize: 19, fontWeight: 700, padding: '4px 0' }} />
        </label>
        <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>Portada</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {PORTADAS.slice(0, 5).map((x) => (
            <button key={x.d} onClick={() => setPortada({ d: x.d, c: x.c })} style={{
              height: 96, borderRadius: 16, overflow: 'hidden', background: x.c,
              outline: !p.foto && p.d === x.d ? `3px solid ${T.texto}` : 'none', outlineOffset: -3,
            }}>
              <img src={`./dibujos/ejercicios/${x.d}.svg`} alt="" style={{ height: '100%' }} />
            </button>
          ))}
          <button onClick={() => fichero.current?.click()} style={{
            height: 96, borderRadius: 16, border: `2px dashed ${p.foto ? T.texto : T.gris}`, display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontWeight: 600, overflow: 'hidden',
          }}>{p.foto ? <img src={p.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <><IcFoto />Mi foto</>}</button>
          <input ref={fichero} type="file" accept="image/*" hidden onChange={(e) => elegirFoto(e.target.files?.[0])} />
        </div>
        {!vieja && (
          <>
            <h3 style={{ margin: '16px 8px 8px', fontSize: 17 }}>¿Qué días entrenas?</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {LETRAS.map((l, i) => {
                const on = dias.includes(i)
                return (
                  <button key={l} onClick={() => setDias(on ? dias.filter((x) => x !== i) : [...dias, i])} style={{
                    flex: 1, height: 46, borderRadius: 14, background: on ? T.violeta : T.tarjeta, fontWeight: 700, fontSize: 16,
                  }}>{l}</button>
                )
              })}
            </div>
            <p className="flojo" style={{ margin: '12px 8px', fontSize: 14 }}>Luego metes los ejercicios de cada día.</p>
          </>
        )}
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="boton violeta" style={{ width: '100%' }} onClick={guardar} disabled={!vieja && !dias.length}>
          {vieja ? 'Guardar' : 'Crear carpeta'}
        </button>
      </div>
    </div>
  )
}

/** Reduce una foto para que no ocupe mucho en el móvil */
export function reducirFoto(f: File, lado: number): Promise<string> {
  return new Promise((ok) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height))
      const cv = document.createElement('canvas')
      cv.width = img.width * k
      cv.height = img.height * k
      cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height)
      ok(cv.toDataURL('image/jpeg', 0.8))
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(f)
  })
}

// ---------- Tu rutina día a día (B13) ----------
const DE_ESPALDA = ['lat', 'tra', 'lum', 'delP', 'glu', 'ham', 'tri']

export function PantallaRutinaDia({ carpeta, dia }: { carpeta: number; dia?: string }) {
  const c = useLiveQuery(() => db.carpetas.get(carpeta), [carpeta])
  const sesiones = useSesiones()
  const activo = useActivo()
  const { ir } = useNav()
  const [sel, setSel] = useState(dia)
  if (!c) return <div className="pantalla" />
  const d = c.dias.find((x) => x.uid === sel) ?? (c.enUso ? hoyToca(c, sesiones) : null) ?? c.dias[0]
  if (!d) return <div className="pantalla"><Cabecera titulo={c.nombre} /></div>
  const r = reparto(d.ejercicios.map((e) => ({ id: e.id, series: e.series }))).slice(0, 6)
  const series = d.ejercicios.reduce((a, e) => a + (ej(e.id).medida === 'cardio' ? 0 : e.series), 0)
  return (
    <div className="pantalla">
      <Cabecera titulo={c.nombre} derecha={<button className="boton-cuadro" aria-label="Editar día" onClick={() => ir({ p: 'editarDia', carpeta, dia: d.uid })}><IcLapiz /></button>} />
      <div className="scroll" style={{ padding: '10px 12px 12px' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {c.dias.map((x, i) => {
            const on = x.uid === d.uid
            return (
              <button key={x.uid} onClick={() => setSel(x.uid)} style={{ flex: 1, minHeight: 46, borderRadius: 14, fontSize: 16, fontWeight: 700, background: on ? T.texto : T.tarjeta, color: on ? T.fondo : T.flojo }}>
                {x.diaSemana !== undefined ? LETRAS[x.diaSemana] : i + 1}
              </button>
            )
          })}
        </div>
        <h1 className="tit" style={{ margin: '12px 8px 0', fontSize: 40, lineHeight: '44px', fontWeight: 800 }}>{d.nombre}</h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 8px' }}>
          <span className="flojo" style={{ fontSize: 15 }}>{d.ejercicios.length} ejercicios, {series} series</span>
          <b className="tit" style={{ fontSize: 18 }}>⏱ {minutosDia(d)} min</b>
        </div>
        {r.length > 0 && (
          <section className="tarjeta" style={{ marginTop: 12, padding: '12px 14px' }}>
            <b style={{ fontSize: 17 }}>Cuánto trabaja cada músculo</b>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px', marginTop: 8 }}>
              {r.map((x) => (
                <div key={x.m} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden', background: T.tarjeta2, flex: 'none', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ marginTop: -6 }}><MapaCuerpo lado={DE_ESPALDA.includes(x.m) ? 'espalda' : 'frente'} colores={{ [x.m]: T.trabaja }} alto={130} /></div>
                  </div>
                  <div>
                    <div style={{ fontSize: 15 }}>{x.nombre}</div>
                    <div className="tit" style={{ fontSize: 20, fontWeight: 800 }}>{x.pct} %</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        <div className="tarjeta" style={{ marginTop: 8, padding: '2px 14px' }}>
          {d.ejercicios.map((x) => {
            const e = ej(x.id)
            return (
              <button key={x.uid} className="fila-sep" onClick={() => ir({ p: 'fichaEjercicio', id: x.id })} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 66, width: '100%', textAlign: 'left' }}>
                <Dibujo id={x.id} t={52} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{e.nombre}</div>
                  <div className="flojo" style={{ fontSize: 14 }}>{[...e.principal, ...e.ayuda].slice(0, 2).map((m) => MUSCULOS[m]).join(', ')}</div>
                </div>
                <b className="tit" style={{ fontSize: 18, whiteSpace: 'nowrap' }}>{objetivoTexto(e.medida, x)}</b>
              </button>
            )
          })}
          {!d.ejercicios.length && <div className="flojo" style={{ padding: '20px 0', textAlign: 'center' }}>Este día no tiene ejercicios. Toca el lápiz para añadir.</div>}
        </div>
      </div>
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))' }}>
        {activo
          ? <button className="boton violeta" style={{ width: '100%' }} onClick={() => ir({ p: 'activo' })}>Seguir entreno</button>
          : <button className="boton violeta" style={{ width: '100%' }} disabled={!d.ejercicios.length} onClick={async () => { await empezar(d, c.id); ir({ p: 'activo' }) }}>▷ Empezar entreno</button>}
      </div>
    </div>
  )
}
