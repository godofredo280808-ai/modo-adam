import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { db, pedirPersistencia, type Ajustes } from './db'
import { useNav } from './nav'
import { rangoGeneral, rangosMusculos } from './logica/progreso'
import { useSesiones } from './ui/comun'
import { PantallaActivo } from './pantallas/Activo'
import { PantallaCarpeta, PantallaEditarCarpeta, PantallaEntreno, PantallaRutinaDia } from './pantallas/Entreno'
import { PantallaFinalizar, PantallaResumen } from './pantallas/Fin'
import { PantallaApuntarMedidas, PantallaCuerpo, PantallaFotos, PantallaMedida, PantallaTuCuerpo } from './pantallas/Cuerpo'
import type { Clave } from './logica/medidas'
import { PantallaMuneco, PantallaProgreso, PantallaQuePide } from './pantallas/Progreso'
import { PantallaBuscarComida, PantallaComidasHoy, PantallaEscaner, PantallaFichaComida, PantallaReceta } from './pantallas/Comida'
import { PantallaAjustes, PantallaBienvenida, PantallaInicio, PantallaProximamente } from './pantallas/Inicio'
import { PantallaFicha, PantallaMusculo, PantallaRangos, PantallaTodosRangos } from './pantallas/Rangos'
import { PantallaBuscarEjercicio, PantallaEditarDia } from './pantallas/Rutina'

export default function App() {
  const { pestana, pila, ir } = useNav()
  const ajustes = useLiveQuery(async () => ((await db.estado.get('ajustes')) as Ajustes | undefined) ?? null, [])

  useEffect(() => {
    pedirPersistencia()
    // Si se cerró la app a mitad de entreno, vuelve a él
    void db.estado.get('activo').then((a) => { if (a && useNav.getState().pila.length === 0) ir({ p: 'activo' }) })
  }, [ir])

  if (ajustes === undefined) return <div className="pantalla" />
  if (!ajustes?.listo) return <PantallaBienvenida />

  const r = pila[pila.length - 1]
  if (r) {
    switch (r.p) {
      case 'carpeta': return <PantallaCarpeta key={r.id} id={r.id} />
      case 'editarCarpeta': return <PantallaEditarCarpeta id={r.id} />
      case 'editarDia': return <PantallaEditarDia carpeta={r.carpeta} dia={r.dia} />
      case 'buscarEjercicio': return <PantallaBuscarEjercicio {...r} />
      case 'fichaEjercicio': return <PantallaFicha key={r.id} id={r.id} />
      case 'activo': return <PantallaActivo />
      case 'finalizar': return <PantallaFinalizar />
      case 'resumen': return <PantallaResumen sesion={r.sesion} />
      case 'musculo': return <PantallaMusculo grupo={r.grupo} />
      case 'todosRangos': return <PantallaTodosRangos />
      case 'ajustes': return <PantallaAjustes />
      case 'comidasHoy': return <PantallaComidasHoy />
      case 'buscarComida': return <PantallaBuscarComida key={`${r.momento}${r.receta}`} {...r} />
      case 'fichaComida': return <PantallaFichaComida key={r.alimento.id} {...r} />
      case 'escaner': return <PantallaEscaner {...r} />
      case 'receta': return <PantallaReceta momento={r.momento} />
      case 'apuntarMedidas': return <PantallaApuntarMedidas k={r.k} />
      case 'medida': return <PantallaMedida key={r.k} k={r.k as Clave} />
      case 'fotos': return <PantallaFotos />
      case 'tuCuerpo': return <PantallaTuCuerpo />
      case 'rutinaDia': return <PantallaRutinaDia key={r.carpeta} carpeta={r.carpeta} dia={r.dia} />
      case 'muneco': return <MunecoTuyo />
      case 'progreso': return <PantallaProgreso key={r.id} id={r.id} />
      case 'quePide': return <PantallaQuePide id={r.id} />
    }
  }
  switch (pestana) {
    case 'inicio': return <PantallaInicio />
    case 'entreno': return <PantallaEntreno />
    case 'rangos': return <PantallaRangos />
    case 'cuerpo': return <PantallaCuerpo />
    case 'social': return <PantallaProximamente titulo="Social" texto="Publicaciones, retos y amigos llegan más adelante." />
  }
}

function MunecoTuyo() {
  const g = rangoGeneral(rangosMusculos(useSesiones()))
  return <PantallaMuneco tuyo={g ? g.rango : null} />
}
