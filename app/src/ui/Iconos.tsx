import type { ReactNode } from 'react'

const I = ({ children, t = 24, g = 2 }: { children: ReactNode; t?: number; g?: number }) => (
  <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={g} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)

export const IcAtras = () => <I><path d="M15 5l-7 7 7 7" /></I>
export const IcFlecha = ({ t = 20 }: { t?: number }) => <I t={t}><path d="M9 5l7 7-7 7" /></I>
export const IcMas = ({ t = 24 }: { t?: number }) => <I t={t}><path d="M12 5v14M5 12h14" /></I>
export const IcCheck = ({ t = 22 }: { t?: number }) => <I t={t} g={2.6}><path d="M5 12.5l4.5 4.5L19 7.5" /></I>
export const IcPuntos = () => <I><circle cx="5" cy="12" r="1.3" fill="currentColor" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /><circle cx="19" cy="12" r="1.3" fill="currentColor" /></I>
export const IcCambiar = () => <I><path d="M4 8h14l-4-4M20 16H6l4 4" /></I>
export const IcArrastrar = () => <I t={20}><circle cx="9" cy="6" r="1.2" fill="currentColor" /><circle cx="15" cy="6" r="1.2" fill="currentColor" /><circle cx="9" cy="12" r="1.2" fill="currentColor" /><circle cx="15" cy="12" r="1.2" fill="currentColor" /><circle cx="9" cy="18" r="1.2" fill="currentColor" /><circle cx="15" cy="18" r="1.2" fill="currentColor" /></I>
export const IcBorrar = () => <I t={20}><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" /></I>
export const IcFoto = () => <I t={28}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></I>
export const IcLapiz = () => <I><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></I>
export const IcCandado = () => <I><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></I>
export const IcAjustes = () => <I><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></I>
export const IcFuego = ({ color }: { color: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" /></svg>
)
export const IcBuscar = () => <I><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></I>
export const IcCodigo = () => <I><path d="M4 6v12M7 6v12M10 6v12M14 6v12M16 6v12M20 6v12" /></I>
export const IcReceta = () => <I><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6M9 18h3" /></I>
export const IcGirar = () => <I t={20}><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" /></I>
export const IcCuerda = () => <I t={20}><path d="M8 3v18M16 3v18M8 12h8" /></I>
export const IcEnlace = () => <I t={18}><path d="M10 14l4-4M8 16l-2 2a3 3 0 0 1-4-4l3-3M16 8l2-2a3 3 0 0 1 4 4l-3 3" /></I>

// Barra de pestañas
export const TabInicio = () => <I><path d="M4 11l8-7 8 7v9H4z" /></I>
export const TabEntreno = () => <I><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" /></I>
export const TabRangos = () => <I><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8" /></I>
export const TabCuerpo = () => <I><circle cx="12" cy="4.5" r="2" /><path d="M6 9h12M12 9v6M9 21l3-6 3 6" /></I>
export const TabSocial = () => <I><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6" /></I>
export const IcCampana = () => <I><path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 004 0" /></I>
export const IcAmigos = () => <I><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6M15.5 6.2a3 3 0 010 5.6M17 14.6c2 .5 3.2 2 3.6 4.4" /></I>
export const IcRespeto = ({ t = 20 }: { t?: number }) => <I t={t}><path d="M7 11v9H4v-9zM7 11l4-7c1.6 0 2.4 1 2 2.6L12.4 10H18a2 2 0 012 2.3l-1.2 6A2 2 0 0116.8 20H7" /></I>
export const IcComentario = ({ t = 20 }: { t?: number }) => <I t={t}><path d="M5 5h14v10H10l-4 4v-4H5z" /></I>
export const IcCompartir = ({ t = 20 }: { t?: number }) => <I t={t}><path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7" /></I>
