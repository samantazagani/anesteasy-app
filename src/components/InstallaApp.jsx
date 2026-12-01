import { useSyncExternalStore } from 'react'
import { installazione } from '../lib/installazione.js'
import './InstallaApp.css'

export function InstallaApp() {
  const modo = useSyncExternalStore(installazione.sottoscrivi, installazione.modo)

  if (modo === 'pulsante') {
    return (
      <button type="button" className="installa-bottone" onClick={installazione.installa}>
        Installa sul telefono
      </button>
    )
  }
  if (modo === 'istruzioni-ios') {
    return (
      <p className="installa-istruzioni">
        Per installarla su iPhone o iPad: tocca Condividi (□↑) e poi "Aggiungi a Home".
      </p>
    )
  }
  return null
}
