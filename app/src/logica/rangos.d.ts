export const RANGOS: string[]
export const KILOS: Record<string, { cortes: number[]; salto: number; porMano: boolean }>
export function rangoSerie(id: string, kg: number, repes: number, pesoCorporal: number): { rango: number; nivel: number } | null
export function cortes(id: string, pesoCorporal: number): number[]
export const LASTRE: Record<string, { repes: number[]; chad: number; trueAdam: number; repesLastre: number }>
export const REPES: Record<string, number[]>
