import { create } from 'zustand'
import type { AlimentoGuardado, Momento } from './db'

export type Pestana = 'inicio' | 'entreno' | 'rangos' | 'cuerpo' | 'social'
export type Ruta =
  | { p: 'carpeta'; id: number }
  | { p: 'editarCarpeta'; id?: number }
  | { p: 'editarDia'; carpeta: number; dia: string }
  | { p: 'buscarEjercicio'; modo: 'dia' | 'activo' | 'sustituir'; carpeta?: number; dia?: string; indice?: number }
  | { p: 'fichaEjercicio'; id: string }
  | { p: 'activo' }
  | { p: 'finalizar' }
  | { p: 'resumen'; sesion: number }
  | { p: 'musculo'; grupo: string }
  | { p: 'todosRangos' }
  | { p: 'ajustes' }
  | { p: 'comidasHoy' }
  | { p: 'buscarComida'; momento: Momento; receta?: boolean; filtro?: number }
  | { p: 'fichaComida'; alimento: AlimentoGuardado; momento: Momento }
  | { p: 'escaner'; momento: Momento; receta?: boolean }
  | { p: 'receta'; momento: Momento }
  | { p: 'apuntarMedidas'; k?: string }
  | { p: 'medida'; k: string }
  | { p: 'fotos' }
  | { p: 'tuCuerpo' }
  | { p: 'muneco' }
  | { p: 'progreso'; id: string }
  | { p: 'quePide'; id?: string }
  | { p: 'rutinaDia'; carpeta: number; dia?: string }
  | { p: 'post'; id: string }
  | { p: 'reto'; id: string }
  | { p: 'crearReto'; a?: string }
  | { p: 'perfil'; id?: string }
  | { p: 'amigos' }
  | { p: 'avisos' }

interface Nav {
  pestana: Pestana
  pila: Ruta[]
  ir: (r: Ruta) => void
  atras: () => void
  cambiarPestana: (p: Pestana) => void
  reemplazar: (r: Ruta) => void
  limpiar: () => void
}

export const useNav = create<Nav>((set) => ({
  pestana: 'inicio',
  pila: [],
  ir: (r) => set((s) => ({ pila: [...s.pila, r] })),
  atras: () => set((s) => ({ pila: s.pila.slice(0, -1) })),
  reemplazar: (r) => set((s) => ({ pila: [...s.pila.slice(0, -1), r] })),
  cambiarPestana: (p) => set({ pestana: p, pila: [] }),
  limpiar: () => set({ pila: [] }),
}))
