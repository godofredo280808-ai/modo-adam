import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'

// Busca versión nueva al abrir la app y cada vez que vuelves a ella; si la hay, se instala y recarga sola
registerSW({
  immediate: true,
  onRegisteredSW(_url, r) {
    if (!r) return
    const mirar = () => { if (navigator.onLine) r.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') mirar() })
    setInterval(mirar, 30 * 60 * 1000)
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
